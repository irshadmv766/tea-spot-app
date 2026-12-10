import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

import { colors, dashboard, radius } from "../../lib/theme";
import { AnimatedNumber } from "../animations/AnimatedNumber";
import { GrowBars } from "../animations/GrowBars";
import { PressableScale } from "../animations/PressableScale";
import { SlideIn } from "../animations/SlideIn";

const NEGATIVE_BALANCE_BORDER = "#E9A08A";

type Props = {
  salesTotal: number;
  expenseTotal: number;
  salesEntryCount: number;
  salesVsYesterdayPct: number | null;
  expenseEntryCount: number;
  topExpenseCategory: string | null;
  onPressExpense?: () => void;
};

export function TotalsRow({
  salesTotal,
  expenseTotal,
  salesEntryCount,
  salesVsYesterdayPct,
  expenseEntryCount,
  topExpenseCategory,
  onPressExpense,
}: Props) {
  return (
    <View style={styles.row}>
      <TotalCard
        label="Total sales"
        amount={salesTotal}
        variant="sales"
        watermark="chart"
        amountDelay={100}
        context={salesContextLine(salesEntryCount, salesVsYesterdayPct)}
        contextColor={colors.income}
      />
      <TotalCard
        label="Total expense"
        amount={expenseTotal}
        variant="expense"
        watermark="cart"
        amountDelay={150}
        onPress={onPressExpense}
        context={expenseContextLine(
          expenseTotal,
          expenseEntryCount,
          topExpenseCategory
        )}
        contextColor={colors.expense}
      />
    </View>
  );
}

function salesContextLine(count: number, pct: number | null): string {
  const entries = `${count} ${count === 1 ? "entry" : "entries"}`;
  if (pct === null) return entries;
  const sign = pct > 0 ? "+" : "";
  return `${entries} · ${sign}${pct}% vs yesterday`;
}

function expenseContextLine(
  total: number,
  count: number,
  topCategory: string | null
): string {
  if (total <= 0) return "No expenses yet";
  const entries = `${count} ${count === 1 ? "entry" : "entries"}`;
  if (topCategory) return `${entries} · top: ${topCategory}`;
  return entries;
}

function TotalCard({
  label,
  amount,
  variant,
  watermark,
  amountDelay,
  context,
  contextColor,
  onPress,
}: {
  label: string;
  amount: number;
  variant: "sales" | "expense";
  watermark: "chart" | "cart";
  amountDelay: number;
  context: string;
  contextColor: string;
  onPress?: () => void;
}) {
  const isSales = variant === "sales";
  const gradient = isSales ? dashboard.salesGradient : dashboard.expenseGradient;
  const borderColor = isSales ? dashboard.salesBorder : dashboard.expenseBorder;
  const chevBg = isSales ? dashboard.salesChevBg : dashboard.expenseChevBg;
  const accent = isSales ? dashboard.salesAccent : dashboard.expenseAccent;
  const negative = amount < 0;
  const resolvedBorder = negative ? NEGATIVE_BALANCE_BORDER : borderColor;
  const amountColor = negative ? colors.expense : accent;

  return (
    <PressableScale style={styles.cardOuter} onPress={onPress}>
      <LinearGradient
        colors={[...gradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={[styles.card, { borderColor: resolvedBorder }]}
      >
        {watermark === "chart" ? (
          <View style={styles.watermark} pointerEvents="none">
            <GrowBars color={`${accent}40`} />
          </View>
        ) : (
          <SlideIn style={styles.watermark}>
            <MaterialCommunityIcons
              name="cart-outline"
              size={52}
              color={`${colors.expense}40`}
            />
          </SlideIn>
        )}

        <View style={styles.topRow}>
          <Text style={styles.label} numberOfLines={1}>
            {label}
          </Text>
          <View style={[styles.chev, { backgroundColor: chevBg }]}>
            <MaterialCommunityIcons
              name="chevron-right"
              size={14}
              color={colors.text}
            />
          </View>
        </View>

        <AnimatedNumber
          value={amount}
          decimals={0}
          duration={800}
          delay={amountDelay}
          style={[styles.amount, { color: amountColor }]}
        />

        <Text style={[styles.context, { color: contextColor }]} numberOfLines={2}>
          {context}
        </Text>
      </LinearGradient>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  cardOuter: {
    flex: 1,
    borderRadius: radius.lg,
    shadowColor: colors.shadowTint,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  card: {
    flex: 1,
    borderRadius: radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    overflow: "hidden",
    minHeight: 132,
  },
  watermark: {
    position: "absolute",
    right: 2,
    bottom: 4,
    opacity: 0.9,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingRight: 0,
  },
  chev: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  label: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  amount: {
    fontSize: 25,
    fontWeight: "700",
    letterSpacing: -0.4,
    marginTop: 14,
  },
  context: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    lineHeight: 16,
    maxWidth: "88%",
  },
});