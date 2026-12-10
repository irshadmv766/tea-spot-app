import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { getRangeForDayOffset } from "../../lib/dates";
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
import { colors } from "../../lib/theme";
import type {
  CashBankLedger,
  DayTransactionRow,
  EntryKind,
  ExpenseCategoryRow,
  ShopPhase,
} from "../../lib/types";
import { useFeedback } from "../feedback/FeedbackProvider";
import { CashBankCards } from "../today/CashBankCards";
import { DashboardTransactionCard } from "../today/DashboardTransactionCard";
import { ExpenseBreakdownSection } from "../today/ExpenseBreakdownSection";
import { NetTodayStrip } from "../today/NetTodayStrip";
import { TotalsRow } from "../today/TotalsRow";

const TX_PAGE_SIZE = 5;

type Props = {
  userId: string;
  refreshKey: number;
  onOpenReports: () => void;
  onOpenSettings: () => void;
  onEditEntry: (kind: EntryKind, id: string) => void;
  onEditSale: (id: string) => void;
  onDataChanged: () => void;
};

export function TodayScreen({
  userId,
  refreshKey,
  onOpenReports,
  onOpenSettings,
  onEditEntry,
  onEditSale,
  onDataChanged,
}: Props) {
  const feedback = useFeedback();
  const { top, scrollBottom } = useSafeLayout();
  const [dayOffset, setDayOffset] = useState(0);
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
  const [shopPhase, setShopPhase] = useState<ShopPhase>("pre_opening");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [txVisibleCount, setTxVisibleCount] = useState(TX_PAGE_SIZE);

  const range = useMemo(() => getRangeForDayOffset(dayOffset), [dayOffset]);
  const showDay =
    range.label === "Today"
      ? new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          day: "numeric",
          month: "short",
        }).format(new Date())
      : range.label;

  const load = useCallback(async () => {
    const r = getRangeForDayOffset(dayOffset);
    const [list, totals, categories, settings, cashBankLedger] =
      await Promise.all([
        getDayTransactions(r),
        getPeriodTotals(r),
        getExpenseByCategory(r),
        getShopSettings(),
        getCashBankLedger(r),
      ]);
    setRows(list);
    setBreakdown(categories);
    setLedger(cashBankLedger);
    const totalSales =
      cashBankLedger.dayCashIn + cashBankLedger.dayBankIn;
    setSalesTotal(totalSales);
    setExpenseOut(totals.expensesTotal);
    setNet(totalSales - totals.expensesTotal);
    setShopPhase(settings?.shop_phase === "open" ? "open" : "pre_opening");
  }, [dayOffset]);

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

  const preOpening = shopPhase === "pre_opening";
  const setupFocus = preOpening && salesTotal === 0;

  const badgeText = setupFocus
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
            onPress: () =>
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
              }),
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
          onPress: () =>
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
                        kind === "expense"
                          ? "Expense restored"
                          : "Income restored"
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
            }),
        },
      ],
    });
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: top + 8 }]}>
        <View style={styles.headerBrand}>
          <Image
            source={require("../../assets/header-icon.png")}
            style={styles.headerBrandIcon}
            accessibilityLabel="App logo"
          />
        </View>
        <View style={styles.headerCenter}>
          <Pressable
            onPress={() => setDayOffset((d) => d - 1)}
            hitSlop={8}
            style={styles.dateChevron}
          >
            <MaterialCommunityIcons
              name="chevron-left"
              size={22}
              color={colors.textSecondary}
            />
          </Pressable>
          <Text style={styles.dateText}>{showDay}</Text>
          <Pressable
            onPress={() => setDayOffset((d) => Math.min(0, d + 1))}
            hitSlop={8}
            style={styles.dateChevron}
            disabled={dayOffset >= 0}
          >
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={dayOffset >= 0 ? colors.border : colors.textSecondary}
            />
          </Pressable>
        </View>
        <Pressable style={styles.iconBtn} onPress={onOpenSettings} hitSlop={8}>
          <MaterialCommunityIcons name="cog-outline" size={22} color={colors.text} />
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 48 }} color={colors.primary} />
      ) : (
        <FlatList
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
          ListHeaderComponent={
            <>
              <NetTodayStrip
                label={netLabel}
                net={net}
                badgeText={badgeText}
                setupFocus={setupFocus}
                expenseOut={expenseOut}
              />

              <TotalsRow salesTotal={salesTotal} expenseTotal={expenseOut} />

              <CashBankCards ledger={ledger} />

              <ExpenseBreakdownSection
                breakdown={breakdown}
                onPressMore={onOpenReports}
              />

              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <MaterialCommunityIcons
                    name="format-list-bulleted"
                    size={22}
                    color={colors.primary}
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
                    color={colors.link}
                  />
                </Pressable>
              </View>
            </>
          }
          ListEmptyComponent={
            <Text style={styles.empty}>No transactions for this day.</Text>
          }
          ListFooterComponent={
            hasMoreTx ? (
              <ActivityIndicator
                style={styles.txLoader}
                color={colors.primary}
              />
            ) : undefined
          }
          renderItem={({ item }) => (
            <DashboardTransactionCard
              item={item}
              onLongPress={() => openTransactionActions(item)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  headerBrand: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerBrandIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  headerCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  dateChevron: { padding: 2 },
  dateText: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
    minWidth: 64,
    textAlign: "center",
  },
  scroll: { paddingHorizontal: 20 },
  scrollEmpty: { flexGrow: 1 },
  txLoader: { marginVertical: 16 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 4,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    flexShrink: 1,
  },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.link,
  },
  empty: {
    textAlign: "center",
    color: colors.textSecondary,
    marginVertical: 24,
    fontSize: 15,
  },
});