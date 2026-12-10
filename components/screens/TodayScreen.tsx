import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";

import {
  formatDashboardDayLabel,
  getRangeForDayOffset,
} from "../../lib/dates";
import {
  countSalesEntries,
  salesTotalFromLedger,
  salesVsYesterdayPercent,
} from "../../lib/dashboard-entries";
import { formatMoney } from "../../lib/format";
import {
  createManualEntry,
  deleteExpense,
  deleteManualIncome,
  deleteSale,
  getExpenseEntry,
  getManualIncomeEntry,
} from "../../lib/actions";
import {
  getCashBankLedger,
  getDayTransactions,
  getExpenseByCategory,
  getPeriodTotals,
  getShopSettings,
} from "../../lib/queries";
import { useSafeLayout } from "../../lib/safe-layout";
import { useSplashOptional } from "../../lib/splash/SplashContext";
import { colors } from "../../lib/theme";
import type {
  CashBankLedger,
  DayTransactionRow,
  EntryKind,
  ExpenseCategoryRow,
  ShopPhase,
} from "../../lib/types";
import { useFeedback } from "../feedback/FeedbackProvider";
import { AnimatedTransactionRow } from "../animations/AnimatedTransactionRow";
import { DashboardSkeleton } from "../animations/DashboardSkeleton";
import { DateSwitcher } from "../animations/DateSwitcher";
import { EmptyDayIllustration } from "../animations/EmptyDayIllustration";
import { RefreshSpinner } from "../animations/RefreshSpinner";
import { RotateOnPress } from "../animations/RotateOnPress";
import { StaggerIn } from "../animations/StaggerIn";
import {
  markDashboardEntrancePlayed,
  shouldPlayDashboardEntrance,
} from "../animations/dashboardEntrance";
import { CashBankCards } from "../today/CashBankCards";
import { ExpenseBreakdownSection } from "../today/ExpenseBreakdownSection";
import { NetTodayStrip } from "../today/NetTodayStrip";
import { TotalsRow } from "../today/TotalsRow";

const TX_PAGE_SIZE = 5;

type Props = {
  userId: string;
  refreshKey: number;
  dayOffset: number;
  onDayOffsetChange: (offset: number) => void;
  onAddEntry?: (kind: EntryKind) => void;
  onOpenReports: () => void;
  onOpenSettings: () => void;
  onEditEntry: (kind: EntryKind, id: string) => void;
  onEditSale: (id: string) => void;
  onDataChanged: () => void;
};

export function TodayScreen({
  userId,
  refreshKey,
  dayOffset,
  onDayOffsetChange,
  onAddEntry,
  onOpenReports,
  onOpenSettings,
  onEditEntry,
  onEditSale,
  onDataChanged,
}: Props) {
  const feedback = useFeedback();
  const splash = useSplashOptional();
  const { top, scrollBottom } = useSafeLayout();
  const [dateDirection, setDateDirection] = useState<
    "forward" | "back" | "none"
  >("none");
  const [rows, setRows] = useState<DayTransactionRow[]>([]);
  const [breakdown, setBreakdown] = useState<ExpenseCategoryRow[]>([]);
  const [ledger, setLedger] = useState<CashBankLedger>({
    cashBalance: 0,
    bankBalance: 0,
    dayCashIn: 0,
    dayCashOut: 0,
    dayBankIn: 0,
    dayBankOut: 0,
  });
  const [net, setNet] = useState(0);
  const [expenseOut, setExpenseOut] = useState(0);
  const [salesTotal, setSalesTotal] = useState(0);
  const [salesEntryCount, setSalesEntryCount] = useState(0);
  const [salesVsYesterdayPct, setSalesVsYesterdayPct] = useState<number | null>(
    null
  );
  const [expenseEntryCount, setExpenseEntryCount] = useState(0);
  const [topExpenseCategory, setTopExpenseCategory] = useState<string | null>(
    null
  );
  const [shopPhase, setShopPhase] = useState<ShopPhase>("pre_opening");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [txVisibleCount, setTxVisibleCount] = useState(TX_PAGE_SIZE);
  const [wantsEntrance] = useState(() => shouldPlayDashboardEntrance());
  const playEntrance =
    wantsEntrance && (splash?.allowDashboardEntrance ?? true);
  const knownTxKeys = useRef(new Set<string>());
  const [newTxKeys, setNewTxKeys] = useState<Set<string>>(new Set());

  const range = useMemo(() => getRangeForDayOffset(dayOffset), [dayOffset]);
  const showDay = useMemo(
    () => formatDashboardDayLabel(dayOffset),
    [dayOffset]
  );

  useEffect(() => {
    if (!loading) splash?.notifyInitialDataReady();
  }, [loading, splash]);

  useEffect(() => {
    if (!playEntrance) return;
    const t = setTimeout(() => markDashboardEntrancePlayed(), 1600);
    return () => clearTimeout(t);
  }, [playEntrance]);

  const load = useCallback(async () => {
    const r = getRangeForDayOffset(dayOffset);
    const prevRange = getRangeForDayOffset(dayOffset - 1);
    const [list, totals, categories, settings, cashBankLedger, prevLedger] =
      await Promise.all([
        getDayTransactions(r),
        getPeriodTotals(r),
        getExpenseByCategory(r),
        getShopSettings(),
        getCashBankLedger(r),
        getCashBankLedger(prevRange),
      ]);
    setRows(list);
    setBreakdown(categories);
    setLedger(cashBankLedger);
    const totalSales = salesTotalFromLedger(
      cashBankLedger.dayCashIn,
      cashBankLedger.dayBankIn
    );
    setSalesTotal(totalSales);
    setSalesEntryCount(countSalesEntries(list));
    setSalesVsYesterdayPct(
      salesVsYesterdayPercent(
        totalSales,
        salesTotalFromLedger(prevLedger.dayCashIn, prevLedger.dayBankIn)
      )
    );
    setExpenseOut(totals.expensesTotal);
    setExpenseEntryCount(totals.expensesCount);
    setTopExpenseCategory(categories[0]?.name ?? null);
    setNet(totalSales - totals.expensesTotal);
    setShopPhase(settings?.shop_phase === "open" ? "open" : "pre_opening");
  }, [dayOffset]);

  useEffect(() => {
    const added = new Set<string>();
    const next = new Set<string>();
    for (const row of rows) {
      const key = `${row.kind}-${row.id}`;
      if (!knownTxKeys.current.has(key) && knownTxKeys.current.size > 0) {
        added.add(key);
      }
      next.add(key);
    }
    knownTxKeys.current = next;
    if (added.size > 0) setNewTxKeys(added);
  }, [rows]);

  useEffect(() => {
    setLoading(true);
    setTxVisibleCount(TX_PAGE_SIZE);
    load()
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [load, refreshKey]);

  const visibleRows = useMemo(
    () => rows.slice(0, txVisibleCount),
    [rows, txVisibleCount]
  );
  const hasMoreTx = txVisibleCount < rows.length;

  const loadMoreTransactions = useCallback(() => {
    if (!hasMoreTx) return;
    setTxVisibleCount((count) =>
      Math.min(count + TX_PAGE_SIZE, rows.length)
    );
  }, [hasMoreTx, rows.length]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  const changeDay = useCallback(
    (delta: number) => {
      const next = Math.min(0, dayOffset + delta);
      if (next === dayOffset) return;
      setDateDirection(delta > 0 ? "forward" : "back");
      onDayOffsetChange(next);
    },
    [dayOffset, onDayOffsetChange]
  );

  const panGesture = Gesture.Pan()
    .activeOffsetX([-28, 28])
    .failOffsetY([-18, 18])
    .onEnd((e) => {
      if (e.translationX < -48) changeDay(1);
      else if (e.translationX > 48) changeDay(-1);
    });

  const preOpening = shopPhase === "pre_opening";
  const setupFocus = preOpening && salesTotal === 0;

  const noEntries = rows.length === 0 && !loading;

  const badgeText = noEntries
    ? "No entries yet"
    : setupFocus
      ? "Shop opening soon"
      : net < 0
        ? "Spent more than earned"
        : net > 0
          ? "Earned more than spent"
          : "Balanced";

  const netLabel =
    setupFocus && dayOffset === 0
      ? "Spend today"
      : setupFocus
        ? "Spend"
        : "Net";

  function entryDeleteCopy(item: DayTransactionRow) {
    const signed =
      item.kind === "expense"
        ? `(-${formatMoney(item.amount)})`
        : `(+${formatMoney(item.amount)})`;
    return `'${item.title}' ${signed} will be removed from today's total.`;
  }

  function editTransaction(item: DayTransactionRow) {
    if (item.kind === "sale") {
      onEditSale(item.id);
      return;
    }
    const kind: EntryKind = item.kind === "expense" ? "expense" : "income";
    onEditEntry(kind, item.id);
  }

  function deleteTransaction(item: DayTransactionRow) {
    if (item.kind === "sale") {
      feedback.confirmDelete({
        title: "Delete this sale?",
        message: `${formatMoney(item.amount)} will be removed from today's total.`,
        onConfirm: async () => {
          try {
            await deleteSale(item.id);
            await load();
            onDataChanged();
            feedback.success("Sale deleted");
          } catch (e) {
            feedback.error(
              "Couldn't delete",
              e instanceof Error ? e.message : "Could not delete."
            );
          }
        },
      });
      return;
    }

    const kind: EntryKind = item.kind === "expense" ? "expense" : "income";
    feedback.confirmDelete({
      title:
        kind === "expense"
          ? "Delete this expense?"
          : "Delete this income?",
      message: entryDeleteCopy(item),
      onConfirm: async () => {
        try {
          const record =
            kind === "expense"
              ? await getExpenseEntry(item.id)
              : await getManualIncomeEntry(item.id);
          if (kind === "expense") {
            await deleteExpense(item.id);
          } else {
            await deleteManualIncome(item.id);
          }
          await load();
          onDataChanged();
          feedback.undo(
            kind === "expense" ? "Expense deleted" : "Income deleted",
            async () => {
              await createManualEntry(kind, userId, {
                title: record.title,
                amount: record.amount,
                categoryId: record.category_id,
                paymentMethodId: record.payment_method_id,
                note: record.description,
              });
              await load();
              onDataChanged();
              feedback.success(
                kind === "expense" ? "Expense restored" : "Income restored"
              );
            }
          );
        } catch (e) {
          feedback.error(
            "Couldn't delete",
            e instanceof Error ? e.message : "Could not delete."
          );
        }
      },
    });
  }

  function openTransactionActions(item: DayTransactionRow) {
    if (item.kind === "sale") {
      feedback.choose({
        title: item.title,
        subtitle: formatMoney(item.amount),
        actions: [
          { label: "Edit", onPress: () => onEditSale(item.id) },
          {
            label: "Delete",
            destructive: true,
            onPress: () => deleteTransaction(item),
          },
        ],
      });
      return;
    }

    const kind: EntryKind = item.kind === "expense" ? "expense" : "income";
    feedback.choose({
      title: item.title,
      subtitle: formatMoney(item.amount),
      actions: [
        { label: "Edit", onPress: () => onEditEntry(kind, item.id) },
        {
          label: "Delete",
          destructive: true,
          onPress: () => deleteTransaction(item),
        },
      ],
    });
  }

  const listHeader = (
    <>
      <RefreshSpinner refreshing={refreshing} />
      <StaggerIn index={0} animate={playEntrance}>
        <NetTodayStrip
          label={netLabel}
          net={net}
          badgeText={badgeText}
          setupFocus={setupFocus}
          expenseOut={expenseOut}
          playEntrance={playEntrance}
          numberDelay={0}
          noEntries={noEntries}
        />
      </StaggerIn>

      <StaggerIn index={1} animate={playEntrance}>
        <TotalsRow
          salesTotal={salesTotal}
          expenseTotal={expenseOut}
          salesEntryCount={salesEntryCount}
          salesVsYesterdayPct={salesVsYesterdayPct}
          expenseEntryCount={expenseEntryCount}
          topExpenseCategory={topExpenseCategory}
          onPressExpense={
            onAddEntry ? () => onAddEntry("expense") : undefined
          }
        />
      </StaggerIn>

      <StaggerIn index={2} animate={playEntrance}>
        <CashBankCards ledger={ledger} />
      </StaggerIn>

      <StaggerIn index={3} animate={playEntrance}>
        <ExpenseBreakdownSection
          breakdown={breakdown}
          onPressMore={onOpenReports}
          fillKey={`${dayOffset}-${breakdown.map((b) => b.name).join(",")}`}
        />
      </StaggerIn>

      <StaggerIn index={4} animate={playEntrance}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <MaterialCommunityIcons
              name="format-list-bulleted"
              size={30}
              color={colors.text}
            />
            <Text style={styles.sectionTitle}>
              Transactions ({rows.length})
            </Text>
          </View>
          <Pressable
            style={styles.seeAllBtn}
            onPress={onOpenReports}
            hitSlop={8}
          >
            <Text style={styles.seeAll}>See all</Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={18}
              color={colors.text}
            />
          </Pressable>
        </View>
      </StaggerIn>
    </>
  );

  return (
    <GestureDetector gesture={panGesture}>
      <View style={styles.screen}>
        <View style={[styles.header, { paddingTop: top + 8 }]}>
          <View
            ref={(node) => splash?.registerHeaderLogoNode(node)}
            style={[
              styles.headerBrand,
              splash?.headerLogoHidden ? styles.headerBrandHidden : null,
            ]}
          >
            <Image
              source={require("../../assets/header-icon.png")}
              style={styles.headerBrandIcon}
              contentFit="cover"
              accessibilityLabel="ചായപ്പുര പോട്ടൂർ"
            />
          </View>
          <DateSwitcher
            label={showDay}
            direction={dateDirection}
            onPrev={() => changeDay(-1)}
            onNext={() => changeDay(1)}
            canGoNext={dayOffset < 0}
          />
          <RotateOnPress
            style={styles.iconBtn}
            onPress={onOpenSettings}
            hitSlop={8}
          >
            <MaterialCommunityIcons
              name="cog-outline"
              size={26}
              color={colors.text}
            />
          </RotateOnPress>
        </View>

        {loading ? (
          <DashboardSkeleton />
        ) : (
          <Animated.FlatList
            data={visibleRows}
            keyExtractor={(item) => `${item.kind}-${item.id}`}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={refresh} />
            }
            contentContainerStyle={[
              styles.scroll,
              { paddingBottom: scrollBottom },
              rows.length === 0 && styles.scrollEmpty,
            ]}
            onEndReached={loadMoreTransactions}
            onEndReachedThreshold={0.35}
            ListHeaderComponent={listHeader}
            ListEmptyComponent={<EmptyDayIllustration />}
            ListFooterComponent={
              hasMoreTx ? (
                <ActivityIndicator
                  style={styles.txLoader}
                  color={colors.primary}
                />
              ) : undefined
            }
            renderItem={({ item, index }) => {
              const key = `${item.kind}-${item.id}`;
              return (
                <AnimatedTransactionRow
                  item={item}
                  index={index}
                  isNew={newTxKeys.has(key)}
                  onEdit={() => editTransaction(item)}
                  onDelete={() => deleteTransaction(item)}
                  onLongPress={() => openTransactionActions(item)}
                />
              );
            }}
          />
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "transparent" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 8,
    minHeight: 64,
    zIndex: 2,
  },
  headerBrand: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: colors.brown,
    shadowColor: colors.brown,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
    overflow: "hidden",
  },
  headerBrandHidden: {
    opacity: 0,
  },
  headerBrandIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  iconBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    shadowColor: colors.shadowTint,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 5,
  },
  scroll: { paddingHorizontal: 16 },
  scrollEmpty: { flexGrow: 1 },
  txLoader: { marginVertical: 16 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 28,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flexShrink: 1,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "600",
    letterSpacing: -0.2,
    color: colors.text,
    flexShrink: 1,
  },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeAll: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
});