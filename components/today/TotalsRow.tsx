import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { formatMoney } from "../../lib/format";
import { colors, radius } from "../../lib/theme";

type Props = {
  salesTotal: number;
  expenseTotal: number;
};

export function TotalsRow({ salesTotal, expenseTotal }: Props) {
  return (
    <View style={styles.row}>
      <TotalCard
        label="Total sales"
        amount={salesTotal}
        variant="sales"
        icon="arrow-top-right"
      />
      <TotalCard
        label="Total expense"
        amount={expenseTotal}
        variant="expense"
        icon="arrow-bottom-left"
      />
    </View>
  );
}

function TotalCard({
  label,
  amount,
  variant,
  icon,
}: {
  label: string;
  amount: number;
  variant: "sales" | "expense";
  icon: "arrow-top-right" | "arrow-bottom-left";
}) {
  const isSales = variant === "sales";
  const tint = isSales ? colors.incomeMuted : colors.expenseTint;
  const accent = isSales ? colors.income : colors.expense;

  return (
    <View style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: tint }]}>
        <MaterialCommunityIcons name={icon} size={16} color={accent} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.amount, { color: accent }]}>{formatMoney(amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 4,
  },
  amount: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
});