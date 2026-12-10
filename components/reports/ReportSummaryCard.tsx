import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { entryAccent } from "../../lib/entry-ui";
import { formatMoney } from "../../lib/format";
import type { PeriodTotals } from "../../lib/types";
import { cardShadow, colors, radius } from "../../lib/theme";
import { AnimatedNumber } from "../animations/AnimatedNumber";

type Props = {
  totals: PeriodTotals;
  comparisonPercent: number | null;
  comparisonCaption: string;
  expanded: boolean;
  onToggleTotalIn: () => void;
};

export function ReportSummaryCard({
  totals,
  comparisonPercent,
  comparisonCaption,
  expanded,
  onToggleTotalIn,
}: Props) {
  const totalIn = totals.salesTotal + totals.incomeTotal;
  const netPositive = totals.netTotal >= 0;
  const netAccent = netPositive ? entryAccent.income : entryAccent.expense;

  const reducedMotion = useReducedMotion();
  const breakdownHeight = useSharedValue(expanded ? 1 : 0);

  useEffect(() => {
    breakdownHeight.value = reducedMotion
      ? expanded
        ? 1
        : 0
      : withTiming(expanded ? 1 : 0, { duration: 260 });
  }, [expanded, breakdownHeight, reducedMotion]);

  const breakdownStyle = useAnimatedStyle(() => ({
    opacity: breakdownHeight.value,
    maxHeight: breakdownHeight.value * 72,
    marginTop: breakdownHeight.value * 8,
  }));

  return (
    <View style={styles.card}>
      <View style={styles.netRow}>
        <View style={styles.netLeft}>
          <Text style={styles.netLabel}>Net profit</Text>
          <AnimatedNumber
            value={totals.netTotal}
            showSign
            prefix="₹"
            style={[styles.netAmount, { color: netAccent.text }]}
          />
        </View>
        {comparisonPercent != null ? (
          <View
            style={[
              styles.pill,
              {
                backgroundColor:
                  comparisonPercent >= 0
                    ? entryAccent.income.fill
                    : entryAccent.expense.fill,
              },
            ]}
          >
            <Text
              style={[
                styles.pillText,
                {
                  color:
                    comparisonPercent >= 0
                      ? entryAccent.income.text
                      : entryAccent.expense.text,
                },
              ]}
            >
              {comparisonPercent > 0 ? "+" : ""}
              {comparisonPercent}% {comparisonCaption}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.columns}>
        <Pressable style={styles.col} onPress={onToggleTotalIn}>
          <View style={styles.colHeader}>
            <MaterialCommunityIcons
              name="arrow-bottom-left"
              size={14}
              color={entryAccent.income.solid}
            />
            <Text style={[styles.colLabel, { color: entryAccent.income.text }]}>
              Total in
            </Text>
            <MaterialCommunityIcons
              name={expanded ? "chevron-up" : "chevron-down"}
              size={16}
              color={colors.textSecondary}
            />
          </View>
          <AnimatedNumber
            value={totalIn}
            style={[styles.colAmount, { color: entryAccent.income.text }]}
          />
        </Pressable>

        <View style={styles.divider} />

        <View style={styles.col}>
          <View style={styles.colHeader}>
            <MaterialCommunityIcons
              name="arrow-top-right"
              size={14}
              color={entryAccent.expense.solid}
            />
            <Text style={[styles.colLabel, { color: entryAccent.expense.text }]}>
              Total out
            </Text>
          </View>
          <AnimatedNumber
            value={totals.expensesTotal}
            style={[styles.colAmount, { color: entryAccent.expense.text }]}
          />
        </View>
      </View>

      <Animated.View style={[styles.breakdown, breakdownStyle]}>
        <BreakdownLine
          label="Product sales"
          amount={totals.salesTotal}
          color={entryAccent.income.text}
        />
        <BreakdownLine
          label="Manual income"
          amount={totals.incomeTotal}
          color={entryAccent.income.text}
        />
      </Animated.View>
    </View>
  );
}

function BreakdownLine({
  label,
  amount,
  color,
}: {
  label: string;
  amount: number;
  color: string;
}) {
  return (
    <View style={styles.breakdownRow}>
      <Text style={styles.breakdownLabel}>{label}</Text>
      <Text style={[styles.breakdownAmount, { color }]}>
        {formatMoney(amount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    ...cardShadow,
  },
  netRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 14,
  },
  netLeft: { flex: 1 },
  netLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  netAmount: {
    fontSize: 30,
    fontWeight: "500",
    letterSpacing: -0.5,
  },
  pill: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    maxWidth: "46%",
  },
  pillText: {
    fontSize: 11,
    fontWeight: "600",
    textAlign: "right",
  },
  columns: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  col: { flex: 1, gap: 4 },
  colHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  colLabel: {
    fontSize: 12,
    fontWeight: "500",
    flex: 1,
  },
  colAmount: {
    fontSize: 17,
    fontWeight: "500",
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginHorizontal: 12,
  },
  breakdown: {
    overflow: "hidden",
    gap: 6,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  breakdownLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  breakdownAmount: {
    fontSize: 13,
    fontWeight: "500",
  },
});