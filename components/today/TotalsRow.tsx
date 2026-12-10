import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { colors, dashboard, radius } from "../../lib/theme";
import { AnimatedNumber } from "../animations/AnimatedNumber";
import { GrowBars } from "../animations/GrowBars";
import { Nudge } from "../animations/Nudge";
import { PressableScale } from "../animations/PressableScale";
import { SlideIn } from "../animations/SlideIn";

type Props = {
  salesTotal: number;
  expenseTotal: number;
  onPressExpense?: () => void;
};

export function TotalsRow({
  salesTotal,
  expenseTotal,
  onPressExpense,
}: Props) {
  return (
    <View style={styles.row}>
      <TotalCard
        label="Total sales"
        amount={salesTotal}
        variant="sales"
        icon="arrow-top-right"
        watermark="chart"
        amountDelay={100}
      />
      <TotalCard
        label="Total expense"
        amount={expenseTotal}
        variant="expense"
        icon="arrow-bottom-left"
        watermark="cart"
        amountDelay={150}
        onPress={onPressExpense}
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
  amountDelay,
  onPress,
}: {
  label: string;
  amount: number;
  variant: "sales" | "expense";
  icon: "arrow-top-right" | "arrow-bottom-left";
  watermark: "chart" | "cart";
  amountDelay: number;
  onPress?: () => void;
}) {
  const isSales = variant === "sales";
  const bg = isSales ? dashboard.salesCardBg : dashboard.expenseCardBg;
  const accent = isSales ? dashboard.salesAccent : dashboard.expenseAccent;
  const iconTint = isSales ? colors.incomeMuted : colors.expenseMuted;

  return (
    <PressableScale
      style={[styles.card, { backgroundColor: bg }]}
      onPress={onPress}
    >
      {watermark === "chart" ? (
        <View style={styles.watermark}>
          <GrowBars color={`${accent}44`} />
        </View>
      ) : (
        <SlideIn style={styles.watermark}>
          <MaterialCommunityIcons
            name="cart-outline"
            size={72}
            color={`${accent}22`}
          />
        </SlideIn>
      )}
      <Nudge
        direction={isSales ? "up-right" : "down-left"}
        style={[styles.iconWrap, { backgroundColor: iconTint }]}
      >
        <MaterialCommunityIcons name={icon} size={15} color={accent} />
      </Nudge>
      <Text style={styles.label}>{label}</Text>
      <AnimatedNumber
        value={amount}
        duration={800}
        delay={amountDelay}
        style={[styles.amount, { color: accent }]}
      />
    </PressableScale>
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
    right: -2,
    bottom: -4,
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