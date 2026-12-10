import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import type { ComponentProps } from "react";

import { formatMoney } from "../../lib/format";
import { ledgerBucketFromLabels } from "../../lib/payment-bucket";
import { colors } from "../../lib/theme";
import type { DayTransactionRow } from "../../lib/types";
import { PressableScale } from "../animations/PressableScale";

const ROW_RADIUS = 18;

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
      tint: colors.expenseText,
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
      tint: colors.incomeText,
      bg: colors.incomeMuted,
    };
  }

  if (isSale) {
    return {
      icon: "cart-outline",
      tint: colors.incomeText,
      bg: colors.incomeMuted,
    };
  }

  return {
    icon: "cash-plus",
    tint: colors.incomeText,
    bg: colors.incomeMuted,
  };
}

function tagDuplicatesTitle(tag: string, title: string): boolean {
  return tag.trim().toLowerCase() === title.trim().toLowerCase();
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

  const paymentLabel = item.paymentName ?? null;
  const showKindTag = !tagDuplicatesTitle(kindLabel, item.title);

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
          {showKindTag ? (
            <View style={styles.tag}>
              <Text style={styles.tagText}>{kindLabel}</Text>
            </View>
          ) : null}
          {paymentLabel ? (
            <View style={styles.tag}>
              <Text style={styles.tagText}>{paymentLabel}</Text>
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

export const dashboardTransactionRowRadius = ROW_RADIUS;

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: ROW_RADIUS,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 0.5,
    borderColor: colors.border,
    gap: 12,
    shadowColor: colors.shadowTint,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1, justifyContent: "center" },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 22,
    backgroundColor: colors.tagNeutral,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.tagNeutralText,
  },
  amount: {
    fontSize: 15,
    fontWeight: "700",
  },
});