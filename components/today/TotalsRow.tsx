import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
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
  const gradient = isSales ? dashboard.salesGradient : dashboard.expenseGradient;
  const borderColor = isSales ? dashboard.salesBorder : dashboard.expenseBorder;
  const iconBg = isSales ? dashboard.salesIconBg : dashboard.expenseIconBg;
  const chevBg = isSales ? dashboard.salesChevBg : dashboard.expenseChevBg;
  const accent = isSales ? dashboard.salesAccent : dashboard.expenseAccent;
  const labelColor = isSales ? accent : colors.text;

  return (
    <PressableScale style={styles.cardOuter} onPress={onPress}>
      <LinearGradient
        colors={[...gradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={[styles.card, { borderColor }]}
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
              color={`${colors.expense}22`}
            />
          </SlideIn>
        )}
        <View style={[styles.chev, { backgroundColor: chevBg }]}>
          <MaterialCommunityIcons
            name="chevron-right"
            size={14}
            color={colors.text}
          />
        </View>
        <Nudge
          direction={isSales ? "up-right" : "down-left"}
          style={[styles.iconWrap, { backgroundColor: iconBg }]}
        >
          <MaterialCommunityIcons name={icon} size={18} color={accent} />
        </Nudge>
        <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
        <AnimatedNumber
          value={amount}
          duration={800}
          delay={amountDelay}
          style={[styles.amount, { color: accent }]}
        />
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
    minHeight: 140,
  },
  watermark: {
    position: "absolute",
    right: -2,
    bottom: -4,
  },
  chev: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  label: {
    fontSize: 15,
    fontWeight: "500",
    marginTop: 0,
  },
  amount: {
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginTop: 2,
  },
});