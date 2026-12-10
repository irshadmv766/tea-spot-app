import { Pressable, StyleSheet, Text, View } from "react-native";

import { formatMoney } from "../../lib/format";
import { ledgerBucketFromLabels } from "../../lib/payment-bucket";
import { categoryColors, colors, radius } from "../../lib/theme";
import type { DayTransactionRow } from "../../lib/types";

type Props = {
  item: DayTransactionRow;
  onLongPress: () => void;
};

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
      ? categoryColors[1]
      : item.kind === "expense"
        ? colors.expense
        : colors.income;

  const paymentLabel = item.paymentName ?? null;
  const paymentColor =
    paymentLabel && paymentLabel.toLowerCase().includes("cash")
      ? categoryColors[0]
      : categoryColors[1];

  return (
    <Pressable
      style={styles.card}
      onLongPress={onLongPress}
      delayLongPress={400}
      android_ripple={{ color: `${colors.border}44` }}
    >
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 12,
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