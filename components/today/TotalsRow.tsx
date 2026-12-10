import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { formatMoney } from "../../lib/format";
import { colors, dashboard, radius } from "../../lib/theme";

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
        watermark="chart-bar"
      />
      <TotalCard
        label="Total expense"
        amount={expenseTotal}
        variant="expense"
        icon="arrow-bottom-left"
        watermark="cart-outline"
      />
    </View>
  );
}

function TotalCard({
  label,
  amount,
  variant,
  icon,
  watermark,
}: {
  label: string;
  amount: number;
  variant: "sales" | "expense";
  icon: "arrow-top-right" | "arrow-bottom-left";
  watermark: "chart-bar" | "cart-outline";
}) {
  const isSales = variant === "sales";
  const bg = isSales ? dashboard.salesCardBg : dashboard.expenseCardBg;
  const accent = isSales ? dashboard.salesAccent : dashboard.expenseAccent;
  const iconTint = isSales ? colors.incomeMuted : colors.expenseMuted;

  return (
    <View style={[styles.card, { backgroundColor: bg }]}>
      <MaterialCommunityIcons
        name={watermark}
        size={72}
        color={`${accent}22`}
        style={styles.watermark}
      />
      <View style={[styles.iconWrap, { backgroundColor: iconTint }]}>
        <MaterialCommunityIcons name={icon} size={15} color={accent} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.amount}>{formatMoney(amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  card: {
    flex: 1,
    borderRadius: radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: "hidden",
    minHeight: 108,
  },
  watermark: {
    position: "absolute",
    right: -8,
    bottom: -12,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 4,
  },
  amount: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: -0.3,
  },
});