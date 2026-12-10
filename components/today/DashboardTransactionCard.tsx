import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import type { ComponentProps } from "react";

import { formatMoney } from "../../lib/format";
import { ledgerBucketFromLabels } from "../../lib/payment-bucket";
import { categoryColors, colors, radius } from "../../lib/theme";
import type { DayTransactionRow } from "../../lib/types";
import { PressableScale } from "../animations/PressableScale";

type Props = {
  item: DayTransactionRow;
  onLongPress: () => void;
};

function transactionVisual(item: DayTransactionRow): {
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  tint: string;
  bg: string;
} {
  const isExpense = item.kind === "expense";
  const saleLikeIncome =
    item.kind === "income" &&
    ledgerBucketFromLabels(item.categoryName, item.paymentName) !== null;
  const isSale = item.kind === "sale" || saleLikeIncome;

  if (isExpense) {
    return {
      icon: "shopping-outline",
      tint: colors.expense,
      bg: colors.expenseMuted,
    };
  }

  const bucket = ledgerBucketFromLabels(
    item.categoryName,
    item.paymentName
  );
  if (bucket === "cash") {
    return {
      icon: "cash",
      tint: colors.income,
      bg: colors.incomeMuted,
    };
  }

  if (isSale) {
    return {
      icon: "cart-outline",
      tint: colors.income,
      bg: colors.incomeMuted,
    };
  }

  return {
    icon: "cash-plus",
    tint: categoryColors[1],
    bg: `${categoryColors[1]}22`,
  };
}

export function DashboardTransactionCard({ item, onLongPress }: Props) {
  const isExpense = item.kind === "expense";
  const saleLikeIncome =
    item.kind === "income" &&
    ledgerBucketFromLabels(item.categoryName, item.paymentName) !== null;
  const kindLabel =
    item.kind === "sale" || saleLikeIncome
      ? "Sales"
      : item.kind === "expense"
        ? "Expense"
        : "Income";

  const kindColor =
    item.kind === "sale" || saleLikeIncome
      ? colors.income
      : item.kind === "expense"
        ? colors.expense
        : colors.income;

  const paymentLabel = item.paymentName ?? null;
  const paymentColor = categoryColors[0];

  const visual = transactionVisual(item);

  return (
    <PressableScale
      style={styles.card}
      onLongPress={onLongPress}
      delayLongPress={400}
    >
      <View style={[styles.iconCircle, { backgroundColor: visual.bg }]}>
        <MaterialCommunityIcons
          name={visual.icon}
          size={22}
          color={visual.tint}
        />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{item.title}</Text>
        <View style={styles.tagRow}>
          <View style={[styles.tag, { backgroundColor: `${kindColor}1a` }]}>
            <Text style={[styles.tagText, { color: kindColor }]}>{kindLabel}</Text>
          </View>
          {paymentLabel ? (
            <View
              style={[styles.tag, { backgroundColor: `${paymentColor}1a` }]}
            >
              <Text style={[styles.tagText, { color: paymentColor }]}>
                {paymentLabel}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
      <Text
        style={[
          styles.amount,
          { color: isExpense ? colors.expense : colors.income },
        ]}
      >
        {isExpense ? "−" : "+"}
        {formatMoney(item.amount)}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1 },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 6,
  },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  tagText: { fontSize: 12, fontWeight: "600" },
  amount: {
    fontSize: 15,
    fontWeight: "700",
  },
});