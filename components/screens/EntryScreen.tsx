import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import {
  amountRawFromNumber,
  formatAmountDisplay,
  parseAmountRaw,
  sanitizeAmountRaw,
} from "../../lib/entry-amount";
import {
  getLastPaymentId,
  getRecentCategoryIds,
  setLastPaymentId,
  touchRecentCategory,
} from "../../lib/entry-preferences";
import { accentForKind, categoryIconForName, entryAccent } from "../../lib/entry-ui";
import { AppScreenBackdrop } from "../ui/AppScreenBackdrop";
import {
  createManualEntry,
  deleteExpense,
  deleteManualIncome,
  getExpenseEntry,
  getManualIncomeEntry,
  loadEntryCatalog,
  updateManualEntry,
} from "../../lib/actions";
import {
  dateToShopYmd,
  formatDayShortFromYmd,
  shopTodayYmd,
  ymdToDate,
} from "../../lib/dates";
import {
  chipForPaymentId,
  PAYMENT_CHIPS,
  paymentIdForChip,
  type PaymentChipKey,
} from "../../lib/payment-chips";
import { pickDefaultCashPaymentId } from "../../lib/payment-bucket";
import { useSafeLayout } from "../../lib/safe-layout";
import { colors, shared } from "../../lib/theme";
import type { CategoryRow, EntryKind, PaymentRow } from "../../lib/types";
import { useFeedback } from "../feedback/FeedbackProvider";
import { EntryDatePickerSheet } from "../entry/EntryDatePickerSheet";
import { KindSegmentedControl } from "../entry/KindSegmentedControl";
import { NewCategorySheet } from "../entry/NewCategorySheet";
import { ScaleChip } from "../entry/ScaleChip";

const QUICK_ADD = [100, 500, 1000, 5000] as const;
const NOTE_EXPANDED_HEIGHT = 96;

type Props = {
  userId: string;
  initialKind?: EntryKind;
  editId?: string | null;
  dashboardDayOffset?: number;
  defaultDateYmd: string;
  onSaved: () => void;
  onClose?: () => void;
};

export function EntryScreen({
  userId,
  initialKind = "income",
  editId = null,
  dashboardDayOffset = 0,
  defaultDateYmd,
  onSaved,
  onClose,
}: Props) {
  const feedback = useFeedback();
  const { top, bottom: bottomInset } = useSafeLayout();
  const reducedMotion = useReducedMotion();

  const [kind, setKind] = useState<EntryKind>(initialKind);
  const [title, setTitle] = useState("");
  const [amountRaw, setAmountRaw] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [note, setNote] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [recentCategoryIds, setRecentCategoryIds] = useState<string[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [entryDateYmd, setEntryDateYmd] = useState(defaultDateYmd);
  const [entryDateIso, setEntryDateIso] = useState<string | null>(null);
  const [amountHint, setAmountHint] = useState<string | null>(null);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);

  const kindProgress = useSharedValue(initialKind === "income" ? 0 : 1);
  const amountScale = useSharedValue(1);
  const amountShakeX = useSharedValue(0);
  const noteHeight = useSharedValue(0);

  const isEdit = Boolean(editId);
  const accent = accentForKind(kind);
  const parsedAmount = parseAmountRaw(amountRaw);
  const amountLabel = formatAmountDisplay(amountRaw);

  const dateChipLabel = useMemo(() => {
    const short = formatDayShortFromYmd(entryDateYmd);
    if (entryDateYmd === shopTodayYmd()) {
      return `Today, ${short}`;
    }
    return short;
  }, [entryDateYmd]);

  const applyEntryDateYmd = useCallback((ymd: string) => {
    setEntryDateYmd(ymd);
    setEntryDateIso(ymdToDate(ymd).toISOString());
  }, []);

  const openDatePicker = useCallback(() => {
    setDatePickerOpen(true);
  }, []);

  const sortedCategories = useMemo(() => {
    const byId = new Map(categories.map((c) => [c.id, c]));
    const ordered: CategoryRow[] = [];
    for (const id of recentCategoryIds) {
      const row = byId.get(id);
      if (row) ordered.push(row);
    }
    for (const c of categories) {
      if (!recentCategoryIds.includes(c.id)) ordered.push(c);
    }
    return ordered;
  }, [categories, recentCategoryIds]);

  useEffect(() => {
    kindProgress.value = withTiming(kind === "income" ? 0 : 1, { duration: 250 });
  }, [kind, kindProgress]);

  useEffect(() => {
    noteHeight.value = withTiming(noteOpen ? NOTE_EXPANDED_HEIGHT : 0, {
      duration: 220,
    });
  }, [noteOpen, noteHeight]);

  useEffect(() => {
    if (!editId) {
      applyEntryDateYmd(defaultDateYmd);
    }
  }, [defaultDateYmd, editId, applyEntryDateYmd]);

  const resolveDefaultPayment = useCallback(
    async (k: EntryKind, list: PaymentRow[]) => {
      const remembered = await getLastPaymentId(k);
      if (remembered && list.some((p) => p.id === remembered)) {
        return remembered;
      }
      if (k === "expense") {
        return pickDefaultCashPaymentId(list);
      }
      const cashId = paymentIdForChip(list, "cash");
      return cashId || list[0]?.id || "";
    },
    []
  );

  const refreshCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const data = await loadEntryCatalog(kind);
      const recent = await getRecentCategoryIds(kind);
      setCategories(data.categories);
      setPayments(data.payments);
      setRecentCategoryIds(recent);
      if (!isEdit) {
        setCategoryId("");
        setPaymentId(await resolveDefaultPayment(kind, data.payments));
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : "Could not load options.";
      feedback.error("Couldn't load", message);
    } finally {
      setLoadingCatalog(false);
    }
  }, [kind, isEdit, resolveDefaultPayment, feedback]);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    if (!editId) {
      setEntryDateIso(null);
      return;
    }

    let cancelled = false;
    (async () => {
      setLoadingCatalog(true);
      try {
        const record =
          kind === "expense"
            ? await getExpenseEntry(editId)
            : await getManualIncomeEntry(editId);
        if (cancelled) return;
        setTitle(record.title);
        setAmountRaw(amountRawFromNumber(record.amount));
        setCategoryId(record.category_id ?? "");
        const catalog = await loadEntryCatalog(kind);
        setPaymentId(
          record.payment_method_id ??
            (await resolveDefaultPayment(kind, catalog.payments))
        );
        setNote(record.description ?? "");
        setNoteOpen(Boolean(record.description?.trim()));
        const ymd = dateToShopYmd(new Date(record.entry_date));
        applyEntryDateYmd(ymd);
        setEntryDateIso(record.entry_date);
      } catch (e) {
        if (!cancelled) {
          feedback.error(
            "Couldn't load",
            e instanceof Error ? e.message : "Could not load entry."
          );
        }
      } finally {
        if (!cancelled) setLoadingCatalog(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [editId, kind, resolveDefaultPayment, feedback, applyEntryDateYmd]);

  const amountColorStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      kindProgress.value,
      [0, 1],
      [entryAccent.income.text, entryAccent.expense.text]
    ),
  }));

  const saveBtnBgStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      kindProgress.value,
      [0, 1],
      [entryAccent.income.solid, entryAccent.expense.solid]
    ),
  }));

  const amountAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: amountScale.value },
      { translateX: amountShakeX.value },
    ],
  }));

  const noteWrapStyle = useAnimatedStyle(() => ({
    height: noteHeight.value,
    opacity: noteHeight.value > 4 ? 1 : 0,
  }));

  function pulseAmount() {
    if (reducedMotion) return;
    amountScale.value = 1;
    amountScale.value = withSequence(
      withSpring(1.06, { damping: 10, stiffness: 380 }),
      withSpring(1, { damping: 12, stiffness: 320 })
    );
  }

  function shakeAmount() {
    if (reducedMotion) {
      setAmountHint("Enter an amount");
      return;
    }
    amountShakeX.value = 0;
    amountShakeX.value = withSequence(
      withTiming(-8, { duration: 50 }),
      withTiming(8, { duration: 50 }),
      withTiming(-6, { duration: 50 }),
      withTiming(6, { duration: 50 }),
      withTiming(0, { duration: 50 })
    );
    setAmountHint("Enter an amount");
  }

  function onAmountChange(text: string) {
    setAmountHint(null);
    setAmountRaw(sanitizeAmountRaw(text));
  }

  function addQuickAmount(delta: number) {
    const next = parseAmountRaw(amountRaw) + delta;
    setAmountRaw(amountRawFromNumber(next));
    setAmountHint(null);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    pulseAmount();
  }

  function toggleCategory(id: string) {
    setCategoryId((prev) => (prev === id ? "" : id));
  }

  function selectPaymentChip(chip: PaymentChipKey) {
    const id = paymentIdForChip(payments, chip);
    if (id) setPaymentId(id);
  }

  function resetForm() {
    setTitle("");
    setAmountRaw("");
    setNote("");
    setNoteOpen(false);
    setCategoryId("");
    setAmountHint(null);
    void resolveDefaultPayment(kind, payments).then(setPaymentId);
  }

  async function onCategoryCreated(name: string) {
    try {
      const data = await loadEntryCatalog(kind);
      setCategories(data.categories);
      setPayments(data.payments);
      const fresh = data.categories.find(
        (c) => c.name.toLowerCase() === name.toLowerCase()
      );
      if (fresh) setCategoryId(fresh.id);
    } catch {
      await refreshCatalog();
    }
  }

  async function save() {
    const parsed = parseAmountRaw(amountRaw);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      shakeAmount();
      return;
    }

    const categoryName =
      categories.find((c) => c.id === categoryId)?.name?.trim() ?? "";
    const resolvedTitle = title.trim() || categoryName;
    if (!resolvedTitle) {
      feedback.error("Title required", "Add a title or pick a category.");
      return;
    }
    if (kind === "expense" && !paymentId) {
      feedback.error("Payment required", "Select Cash, UPI, or Bank transfer.");
      return;
    }

    setSaving(true);
    try {
      if (editId) {
        const entryDate =
          entryDateIso ?? ymdToDate(entryDateYmd).toISOString();
        await updateManualEntry(kind, editId, {
          title: resolvedTitle,
          amount: parsed,
          categoryId: categoryId || null,
          paymentMethodId: paymentId || null,
          note: note || null,
          entryDate,
        });
      } else {
        const entryDate =
          entryDateIso ?? ymdToDate(entryDateYmd).toISOString();
        await createManualEntry(kind, userId, {
          title: resolvedTitle,
          amount: parsed,
          categoryId: categoryId || null,
          paymentMethodId: paymentId || null,
          note: note || null,
          entryDate,
        });
        resetForm();
      }

      if (categoryId) await touchRecentCategory(kind, categoryId);
      if (paymentId) await setLastPaymentId(kind, paymentId);

      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setSaving(false);
        onSaved();
      }, 520);
      return;
    } catch (e) {
      const message = e instanceof Error ? e.message : "Could not save.";
      feedback.error("Couldn't save right now", message, {
        onRetry: () => save(),
      });
      setSaving(false);
    }
  }

  function confirmDelete() {
    if (!editId) return;
    feedback.confirmDelete({
      title: kind === "expense" ? "Delete this expense?" : "Delete this income?",
      message: title
        ? `'${title}' will be removed permanently.`
        : "This cannot be undone.",
      onConfirm: async () => {
        setSaving(true);
        try {
          if (kind === "expense") {
            await deleteExpense(editId);
          } else {
            await deleteManualIncome(editId);
          }
          feedback.success(
            kind === "expense" ? "Expense deleted" : "Income deleted"
          );
          onSaved();
        } catch (e) {
          feedback.error(
            "Couldn't delete",
            e instanceof Error ? e.message : "Could not delete."
          );
        } finally {
          setSaving(false);
        }
      },
    });
  }

  const saveLabel = useMemo(() => {
    const money = formatAmountDisplay(amountRaw);
    if (isEdit) return `Update · ${money}`;
    const verb = kind === "income" ? "income" : "expense";
    return `Save ${verb} · ${money}`;
  }, [amountRaw, isEdit, kind]);

  const selectedPaymentChip = chipForPaymentId(payments, paymentId);

  return (
    <View style={styles.root}>
      <AppScreenBackdrop />
      <KeyboardAvoidingView
        style={[shared.screen, styles.kav, { paddingTop: top }]}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
      >
      <View style={styles.sheet}>
      <View style={styles.header}>
        <Pressable
          onPress={onClose}
          style={styles.headerBtn}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Ionicons name="close" size={26} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>
          {isEdit ? "Edit entry" : "New entry"}
        </Text>
        <View style={styles.headerRight}>
          {isEdit ? (
            <Pressable onPress={confirmDelete} hitSlop={8} disabled={saving}>
              <Text style={styles.deleteLink}>Delete</Text>
            </Pressable>
          ) : (
            <Pressable
              style={styles.dateChip}
              onPress={openDatePicker}
              accessibilityRole="button"
              accessibilityLabel="Change entry date"
            >
              <Ionicons
                name="calendar-outline"
                size={16}
                color={colors.textSecondary}
              />
              <Text style={styles.dateChipText} numberOfLines={1}>
                {dateChipLabel}
              </Text>
              <Ionicons
                name="chevron-down"
                size={14}
                color={colors.textSecondary}
              />
            </Pressable>
          )}
        </View>
      </View>

      {isEdit ? (
        <View style={styles.editDateRow}>
          <Pressable
            style={styles.dateChip}
            onPress={openDatePicker}
            accessibilityRole="button"
          >
            <Ionicons
              name="calendar-outline"
              size={16}
              color={colors.textSecondary}
            />
            <Text style={styles.dateChipText}>{dateChipLabel}</Text>
            <Ionicons
              name="chevron-down"
              size={14}
              color={colors.textSecondary}
            />
          </Pressable>
        </View>
      ) : null}

      <KindSegmentedControl
        kind={kind}
        onKindChange={setKind}
        disabled={isEdit}
        incomeText={entryAccent.income.text}
        expenseText={entryAccent.expense.text}
      />

      {loadingCatalog ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={accent.solid} />
        </View>
      ) : (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={[
              styles.scroll,
              { paddingBottom: Math.max(bottomInset, 20) + 16 },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.amountBlock}>
              <Text style={styles.amountLabel}>Amount</Text>
              <Animated.View style={amountAnimStyle}>
                <Animated.Text style={[styles.amountDisplay, amountColorStyle]}>
                  {amountLabel}
                </Animated.Text>
                <TextInput
                  value={amountRaw}
                  onChangeText={onAmountChange}
                  keyboardType="decimal-pad"
                  style={styles.amountInput}
                  autoFocus={!isEdit}
                  caretHidden
                  selectionColor={accent.solid}
                  accessibilityLabel="Amount"
                />
              </Animated.View>
              {amountHint ? (
                <Text style={styles.amountHint}>{amountHint}</Text>
              ) : null}
              <View style={styles.quickRow}>
                {QUICK_ADD.map((n) => (
                  <ScaleChip
                    key={n}
                    style={styles.quickChip}
                    onPress={() => addQuickAmount(n)}
                  >
                    <Text style={styles.quickChipText}>
                      +{new Intl.NumberFormat("en-IN").format(n)}
                    </Text>
                  </ScaleChip>
                ))}
              </View>
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Title</Text>
              <TextInput
                style={styles.titleInput}
                value={title}
                onChangeText={setTitle}
                placeholder={
                  kind === "income"
                    ? "Cash sale"
                    : "What did you spend on?"
                }
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Category</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {sortedCategories.map((c) => {
                  const selected = categoryId === c.id;
                  return (
                    <ScaleChip
                      key={c.id}
                      style={[
                        styles.choiceChip,
                        selected && {
                          borderColor: accent.solid,
                          backgroundColor: accent.fill,
                        },
                      ]}
                      onPress={() => toggleCategory(c.id)}
                      accessibilityState={{ selected }}
                    >
                      <MaterialCommunityIcons
                        name={categoryIconForName(c.name)}
                        size={16}
                        color={selected ? accent.text : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.choiceChipText,
                          selected && {
                            color: accent.text,
                            fontWeight: "500",
                          },
                        ]}
                      >
                        {c.name}
                      </Text>
                    </ScaleChip>
                  );
                })}
                <ScaleChip
                  style={styles.choiceChip}
                  onPress={() => setCategorySheetOpen(true)}
                >
                  <MaterialCommunityIcons
                    name="plus"
                    size={16}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.choiceChipText}>New</Text>
                </ScaleChip>
              </ScrollView>
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Paid via</Text>
              <View style={styles.payRow}>
                {PAYMENT_CHIPS.map((chip) => {
                  const selected = selectedPaymentChip === chip.key;
                  const iconName =
                    chip.icon === "cash"
                      ? "cash"
                      : chip.icon === "qrcode"
                        ? "qrcode"
                        : "bank-outline";
                  return (
                    <ScaleChip
                      key={chip.key}
                      style={[
                        styles.payChip,
                        selected && {
                          borderColor: accent.solid,
                          backgroundColor: accent.fill,
                        },
                      ]}
                      onPress={() => selectPaymentChip(chip.key)}
                      accessibilityState={{ selected }}
                    >
                      <MaterialCommunityIcons
                        name={iconName}
                        size={18}
                        color={selected ? accent.text : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.payChipText,
                          selected && {
                            color: accent.text,
                            fontWeight: "500",
                          },
                        ]}
                      >
                        {chip.label}
                      </Text>
                    </ScaleChip>
                  );
                })}
              </View>
            </View>

            {noteOpen ? null : (
              <Pressable
                style={styles.noteLink}
                onPress={() => setNoteOpen(true)}
              >
                <MaterialCommunityIcons
                  name="note-text-outline"
                  size={18}
                  color={colors.textSecondary}
                />
                <Text style={styles.noteLinkText}>Add a note</Text>
              </Pressable>
            )}

            <Animated.View style={[styles.noteWrap, noteWrapStyle]}>
              <TextInput
                style={styles.noteInput}
                value={note}
                onChangeText={setNote}
                multiline
                placeholder="Note (optional)"
                placeholderTextColor={colors.textSecondary}
                textAlignVertical="top"
              />
            </Animated.View>

            <ScaleChip
              style={[styles.saveBtn, saving && styles.btnDisabled]}
              onPress={save}
              disabled={saving || saveSuccess}
              accessibilityRole="button"
            >
              <Animated.View style={[styles.saveBtnInner, saveBtnBgStyle]}>
                {saving && !saveSuccess ? (
                  <ActivityIndicator color={colors.onPrimary} />
                ) : saveSuccess ? (
                  <MaterialCommunityIcons
                    name="check"
                    size={26}
                    color={colors.onPrimary}
                  />
                ) : (
                  <Text style={styles.saveBtnText} numberOfLines={1}>
                    {saveLabel}
                  </Text>
                )}
              </Animated.View>
            </ScaleChip>
          </ScrollView>
      )}

      </View>

      <EntryDatePickerSheet
        visible={datePickerOpen}
        valueYmd={entryDateYmd}
        onClose={() => setDatePickerOpen(false)}
        onChangeYmd={applyEntryDateYmd}
      />

      <NewCategorySheet
        visible={categorySheetOpen}
        kind={kind}
        onClose={() => setCategorySheetOpen(false)}
        onCreated={onCategoryCreated}
      />
    </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#EFE6DA" },
  kav: { flex: 1 },
  sheet: {
    flex: 1,
    backgroundColor: "transparent",
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
    minHeight: 52,
  },
  headerBtn: {
    width: 44,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.2,
    color: colors.text,
  },
  headerRight: {
    maxWidth: "42%",
    alignItems: "flex-end",
    justifyContent: "center",
  },
  deleteLink: {
    color: colors.expense,
    fontSize: 16,
    fontWeight: "600",
  },
  dateChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.card,
    maxWidth: "100%",
  },
  dateChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 200,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  amountBlock: { alignItems: "center", marginBottom: 28 },
  amountLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 6,
  },
  amountDisplay: {
    fontSize: 44,
    fontWeight: "500",
    letterSpacing: -0.5,
    textAlign: "center",
  },
  amountInput: {
    position: "absolute",
    opacity: 0,
    width: "100%",
    height: 52,
    fontSize: 44,
  },
  amountHint: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "600",
    color: colors.expense,
  },
  quickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
  },
  quickChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.card,
  },
  quickChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  fieldBlock: { marginBottom: 20 },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 8,
  },
  titleInput: {
    fontSize: 20,
    fontWeight: "500",
    color: colors.text,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  chipRow: { gap: 8, paddingRight: 8 },
  choiceChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 22,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.card,
  },
  choiceChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  payRow: { flexDirection: "row", gap: 8 },
  payChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    paddingVertical: 12,
    backgroundColor: colors.card,
  },
  payChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  noteLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  noteLinkText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  noteWrap: { overflow: "hidden" },
  noteInput: {
    minHeight: NOTE_EXPANDED_HEIGHT,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.card,
  },
  editDateRow: {
    alignItems: "flex-end",
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  saveBtn: {
    borderRadius: 18,
    overflow: "hidden",
    width: "100%",
    marginTop: 28,
  },
  saveBtnInner: {
    borderRadius: 18,
    paddingVertical: 17,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  btnDisabled: { opacity: 0.7 },
  saveBtnText: {
    color: colors.onPrimary,
    fontSize: 17,
    fontWeight: "700",
  },
});