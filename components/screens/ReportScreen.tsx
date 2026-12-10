import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

import { defaultCustomRangeYmd } from "../../lib/dates";
import type { ReportPreset } from "../../lib/dates";
import {
  aggregateIncomeByCategory,
  paymentMixForPeriod,
  periodHasEntries,
} from "../../lib/report-aggregates";
import { shareReportPdf } from "../../lib/report-pdf";
import {
  canAdvanceReportPeriod,
  comparisonCaption,
  navigatorLabel,
  previousEqualRange,
  resolveReportRange,
  shiftReportPeriod,
  type ReportPeriodNav,
} from "../../lib/report-period";
import {
  getExpenseByCategory,
  getExpenseList,
  getIncomeList,
  getPeriodTotals,
} from "../../lib/queries";
import type {
  ExpenseListRow,
  IncomeListRow,
  PeriodTotals,
} from "../../lib/types";
import { useSafeLayout } from "../../lib/safe-layout";
import { colors } from "../../lib/theme";
import { useFeedback } from "../feedback/FeedbackProvider";
import { DateSwitcher } from "../animations/DateSwitcher";
import {
  markReportsEntrancePlayed,
  shouldPlayReportsEntrance,
} from "../animations/reportsEntrance";
import { StaggerIn } from "../animations/StaggerIn";
import { CategoryBreakdownCard } from "../reports/CategoryBreakdownCard";
import { FilteredTransactionsSheet } from "../reports/FilteredTransactionsSheet";
import { PaymentMethodsCard } from "../reports/PaymentMethodsCard";
import { ReportCustomRangeSheet } from "../reports/ReportCustomRangeSheet";
import { ReportSummaryCard } from "../reports/ReportSummaryCard";
import { ReportsEmptyState } from "../reports/ReportsEmptyState";
import { ReportsSkeleton } from "../reports/ReportsSkeleton";
import type { CategorySide } from "../reports/ReportSegmentedToggle";

type Props = {
  refreshKey: number;
  onAddEntry?: () => void;
};

export function ReportScreen({ refreshKey, onAddEntry }: Props) {
  const feedback = useFeedback();
  const { top, scrollBottom } = useSafeLayout();
  const defaultCustom = useMemo(() => defaultCustomRangeYmd(), []);

  const [preset, setPreset] = useState<ReportPreset>("week");
  const [periodOffset, setPeriodOffset] = useState(0);
  const [customFromYmd, setCustomFromYmd] = useState(defaultCustom.fromYmd);
  const [customToYmd, setCustomToYmd] = useState(defaultCustom.toYmd);
  const [customSheetOpen, setCustomSheetOpen] = useState(false);

  const [totals, setTotals] = useState<PeriodTotals | null>(null);
  const [prevTotals, setPrevTotals] = useState<PeriodTotals | null>(null);
  const [expenseBreakdown, setExpenseBreakdown] = useState<
    { name: string; total: number }[]
  >([]);
  const [income, setIncome] = useState<IncomeListRow[]>([]);
  const [expenses, setExpenses] = useState<ExpenseListRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [totalInExpanded, setTotalInExpanded] = useState(false);
  const [dateDirection, setDateDirection] = useState<
    "forward" | "back" | "none"
  >("none");
  const [sharing, setSharing] = useState(false);
  const [filterSheet, setFilterSheet] = useState<{
    side: CategorySide;
    name: string;
  } | null>(null);

  const [playEntrance] = useState(() => shouldPlayReportsEntrance());

  const periodNav: ReportPeriodNav = useMemo(
    () => ({
      preset,
      periodOffset,
      customFromYmd,
      customToYmd,
    }),
    [preset, periodOffset, customFromYmd, customToYmd]
  );

  const range = useMemo(() => resolveReportRange(periodNav), [periodNav]);
  const rangeNavLabel = useMemo(
    () => navigatorLabel(periodNav),
    [periodNav]
  );
  const canGoNext = canAdvanceReportPeriod(periodNav);

  const incomeBreakdown = useMemo(
    () => aggregateIncomeByCategory(income),
    [income]
  );
  const paymentMix = useMemo(
    () => paymentMixForPeriod(income, expenses),
    [income, expenses]
  );

  const hasEntries = periodHasEntries(totals);
  const animateKey = `${range.from}-${range.to}`;

  const comparisonPercent = useMemo(() => {
    if (!totals || !prevTotals) return null;
    const prevHas =
      prevTotals.salesCount +
        prevTotals.incomeCount +
        prevTotals.expensesCount >
      0;
    if (!prevHas) return null;
    const prevNet = prevTotals.netTotal;
    if (prevNet === 0) {
      return totals.netTotal === 0 ? 0 : totals.netTotal > 0 ? 100 : -100;
    }
    return Math.round(
      ((totals.netTotal - prevNet) / Math.abs(prevNet)) * 100
    );
  }, [totals, prevTotals]);

  const load = useCallback(async () => {
    const prevRange = previousEqualRange(range);
    const [t, prev, b, inc, exp] = await Promise.all([
      getPeriodTotals(range),
      getPeriodTotals(prevRange),
      getExpenseByCategory(range),
      getIncomeList(range),
      getExpenseList(range),
    ]);
    setTotals(t);
    setPrevTotals(prev);
    setExpenseBreakdown(b);
    setIncome(inc);
    setExpenses(exp);
  }, [range]);

  useEffect(() => {
    if (!playEntrance) return;
    const t = setTimeout(() => markReportsEntrancePlayed(), 1600);
    return () => clearTimeout(t);
  }, [playEntrance]);

  useEffect(() => {
    setLoading(true);
    setTotalInExpanded(false);
    load()
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [load, refreshKey]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  const shiftPeriod = useCallback(
    (delta: number) => {
      if (delta < 0 && !canGoNext) return;
      setDateDirection(delta > 0 ? "back" : "forward");
      const next = shiftReportPeriod(periodNav, delta);
      setPreset(next.preset);
      setPeriodOffset(next.periodOffset);
      setCustomFromYmd(next.customFromYmd);
      setCustomToYmd(next.customToYmd);
    },
    [canGoNext, periodNav]
  );

  const panGesture = Gesture.Pan()
    .activeOffsetX([-28, 28])
    .failOffsetY([-18, 18])
    .onEnd((e) => {
      if (e.translationX < -48) shiftPeriod(-1);
      else if (e.translationX > 48) shiftPeriod(1);
    });

  function selectPreset(next: ReportPreset) {
    setPreset(next);
    setPeriodOffset(0);
    setDateDirection("none");
    if (next === "custom") {
      setCustomSheetOpen(true);
    }
  }

  function filteredIncome(name: string): IncomeListRow[] {
    if (name === "Product sales") {
      return income.filter((row) => row.kind === "sale");
    }
    return income.filter(
      (row) =>
        row.kind === "manual" &&
        (row.categoryName?.trim() || "Uncategorized") === name
    );
  }

  function filteredExpense(name: string): ExpenseListRow[] {
    return expenses.filter(
      (row) => (row.categoryName?.trim() || "Uncategorized") === name
    );
  }

  async function onSharePdf() {
    if (!totals || sharing) return;
    setSharing(true);
    try {
      await shareReportPdf({
        range,
        totals,
        expenseCategories: expenseBreakdown,
        incomeCategories: incomeBreakdown,
      });
    } catch (e) {
      feedback.error(
        "Couldn't share",
        e instanceof Error ? e.message : "Export failed."
      );
    } finally {
      setSharing(false);
    }
  }

  const filterTitle =
    filterSheet != null
      ? `${filterSheet.name} · ${rangeNavLabel}`
      : "";

  return (
    <View style={[styles.screen, { paddingTop: top + 8 }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Reports</Text>
        <Pressable
          style={styles.shareBtn}
          onPress={onSharePdf}
          disabled={!totals || sharing}
          hitSlop={8}
        >
          <MaterialCommunityIcons
            name="share-variant-outline"
            size={18}
            color={colors.primary}
          />
          <Text style={styles.shareText}>
            {sharing ? "Preparing…" : "Share PDF"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.periodBlock}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}
        >
          {(
            [
              ["today", "Today"],
              ["week", "7 days"],
              ["month", "Month"],
            ] as const
          ).map(([key, label]) => {
            const selected = preset === key;
            return (
              <Pressable
                key={key}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => selectPreset(key)}
              >
                <Text
                  style={[
                    styles.chipText,
                    selected && styles.chipTextSelected,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            style={[
              styles.chip,
              styles.chipIcon,
              preset === "custom" && styles.chipSelected,
            ]}
            onPress={() => selectPreset("custom")}
            accessibilityLabel="Custom date range"
          >
            <MaterialCommunityIcons
              name="calendar-outline"
              size={18}
              color={
                preset === "custom" ? colors.onPrimary : colors.textSecondary
              }
            />
          </Pressable>
        </ScrollView>

        <View style={styles.rangeRow}>
          <DateSwitcher
            layout="block"
            label={rangeNavLabel}
            direction={dateDirection}
            onPrev={() => shiftPeriod(1)}
            onNext={() => shiftPeriod(-1)}
            canGoNext={canGoNext}
          />
        </View>
      </View>

      <GestureDetector gesture={panGesture}>
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} />
          }
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: scrollBottom },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {loading && !totals ? (
            <ReportsSkeleton />
          ) : !totals ? null : !hasEntries ? (
            <ReportsEmptyState
              onAddEntry={onAddEntry ?? (() => {})}
            />
          ) : (
            <View style={styles.cards}>
              <StaggerIn index={0} animate={playEntrance}>
                <ReportSummaryCard
                  totals={totals}
                  comparisonPercent={comparisonPercent}
                  comparisonCaption={comparisonCaption(preset)}
                  expanded={totalInExpanded}
                  onToggleTotalIn={() => setTotalInExpanded((v) => !v)}
                />
              </StaggerIn>

              <StaggerIn index={1} animate={playEntrance}>
                <CategoryBreakdownCard
                  expenseRows={expenseBreakdown}
                  incomeRows={incomeBreakdown}
                  animateKey={animateKey}
                  onPressCategory={(side, name) =>
                    setFilterSheet({ side, name })
                  }
                />
              </StaggerIn>

              <StaggerIn index={2} animate={playEntrance}>
                <PaymentMethodsCard mix={paymentMix} />
              </StaggerIn>
            </View>
          )}
        </ScrollView>
      </GestureDetector>

      <ReportCustomRangeSheet
        visible={customSheetOpen}
        fromYmd={customFromYmd}
        toYmd={customToYmd}
        onClose={() => setCustomSheetOpen(false)}
        onApply={(from, to) => {
          setCustomFromYmd(from);
          setCustomToYmd(to);
          setPreset("custom");
          setPeriodOffset(0);
        }}
      />

      {filterSheet ? (
        <FilteredTransactionsSheet
          visible
          title={filterTitle}
          side={filterSheet.side}
          incomeRows={filteredIncome(filterSheet.name)}
          expenseRows={filteredExpense(filterSheet.name)}
          onClose={() => setFilterSheet(null)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "transparent",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    minHeight: 64,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.2,
    color: colors.text,
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  shareText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  periodBlock: {
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 10,
  },
  chipScroll: {
    flexGrow: 0,
  },
  chipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
  },
  chipIcon: {
    width: 38,
    height: 36,
    paddingHorizontal: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  chipTextSelected: {
    color: colors.onPrimary,
  },
  rangeRow: {
    width: "100%",
  },
  scroll: {
    paddingHorizontal: 16,
    flexGrow: 1,
  },
  cards: {
    gap: 10,
  },
});