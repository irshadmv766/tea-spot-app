import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

import { colors, dashboard, radius } from "../../lib/theme";
import type { CashBankLedger } from "../../lib/types";
import { AnimatedNumber } from "../animations/AnimatedNumber";
import { FadeInRows } from "../animations/FadeInRows";
import { FloatLoop } from "../animations/FloatLoop";
import { Nudge } from "../animations/Nudge";
import { PressableScale } from "../animations/PressableScale";
import { PulseScale } from "../animations/PulseScale";

type Props = {
  ledger: CashBankLedger;
};

export function CashBankCards({ ledger }: Props) {
  return (
    <View style={styles.row}>
      <LedgerCard
        title="Cash in hand"
        icon="wallet-outline"
        watermark="cash-multiple"
        balance={ledger.cashBalance}
        inAmount={ledger.dayCashIn}
        outAmount={ledger.dayCashOut}
        gradient={dashboard.cashGradient}
        borderColor={dashboard.cashBorder}
        iconBg={dashboard.cashIconBg}
        chevBg={dashboard.cashChevBg}
        tintIcon={dashboard.cashAccent}
        balanceDelay={200}
        floatWatermark
      />
      <LedgerCard
        title="In bank"
        icon="bank-outline"
        watermark="bank"
        balance={ledger.bankBalance}
        inAmount={ledger.dayBankIn}
        outAmount={ledger.dayBankOut}
        gradient={dashboard.bankGradient}
        borderColor={dashboard.bankBorder}
        iconBg={dashboard.bankIconBg}
        chevBg={dashboard.bankChevBg}
        tintIcon={dashboard.bankAccent}
        balanceDelay={200}
        pulseIcon
      />
    </View>
  );
}

function LedgerCard({
  title,
  icon,
  watermark,
  balance,
  inAmount,
  outAmount,
  gradient,
  borderColor,
  iconBg,
  chevBg,
  tintIcon,
  balanceDelay,
  floatWatermark,
  pulseIcon,
}: {
  title: string;
  icon: "wallet-outline" | "bank-outline";
  watermark: "cash-multiple" | "bank";
  balance: number;
  inAmount: number;
  outAmount: number;
  gradient: readonly [string, string];
  borderColor: string;
  iconBg: string;
  chevBg: string;
  tintIcon: string;
  balanceDelay: number;
  floatWatermark?: boolean;
  pulseIcon?: boolean;
}) {
  const WatermarkIcon = (
    <MaterialCommunityIcons
      name={watermark}
      size={64}
      color={`${tintIcon}28`}
    />
  );

  return (
    <PressableScale style={styles.cardOuter}>
      <LinearGradient
        colors={[...gradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={[styles.card, { borderColor }]}
      >
        <View style={styles.watermark}>
          {floatWatermark ? (
            <FloatLoop>{WatermarkIcon}</FloatLoop>
          ) : pulseIcon ? (
            <PulseScale>{WatermarkIcon}</PulseScale>
          ) : (
            WatermarkIcon
          )}
        </View>
        <View style={[styles.chev, { backgroundColor: chevBg }]}>
          <MaterialCommunityIcons
            name="chevron-right"
            size={14}
            color={colors.text}
          />
        </View>
        <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
          <MaterialCommunityIcons name={icon} size={22} color={tintIcon} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <AnimatedNumber
          value={balance}
          decimals={0}
          duration={800}
          delay={balanceDelay}
          style={styles.balance}
        />
        <FadeInRows style={styles.flow} delayMs={550}>
          <View style={styles.flowInline}>
            <View style={styles.flowSegment}>
              <Nudge direction="up">
                <MaterialCommunityIcons
                  name="arrow-up-bold"
                  size={12}
                  color={colors.income}
                />
              </Nudge>
              <FlowAmount value={inAmount} color={colors.income} />
            </View>
            <View style={styles.flowSep} />
            <View style={styles.flowSegment}>
              <Nudge direction="down">
                <MaterialCommunityIcons
                  name="arrow-down-bold"
                  size={12}
                  color={colors.expense}
                />
              </Nudge>
              <FlowAmount value={outAmount} color={colors.expense} />
            </View>
          </View>
        </FadeInRows>
      </LinearGradient>
    </PressableScale>
  );
}

function FlowAmount({ value, color }: { value: number; color: string }) {
  return (
    <AnimatedNumber
      value={value}
      decimals={0}
      duration={700}
      delay={600}
      inline
      style={[styles.flowAmount, { color }]}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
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
    padding: 14,
    borderWidth: 1,
    overflow: "hidden",
    minHeight: 140,
  },
  watermark: {
    position: "absolute",
    right: -6,
    bottom: -8,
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
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.text,
  },
  balance: {
    fontSize: 27,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: -0.4,
    marginTop: 2,
    marginBottom: 8,
  },
  flow: { marginTop: 4 },
  flowInline: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "nowrap",
    columnGap: 6,
  },
  flowSegment: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minWidth: 0,
  },
  flowSep: {
    width: 1,
    height: 18,
    backgroundColor: colors.text,
    opacity: 0.5,
    flexShrink: 0,
  },
  flowAmount: {
    fontSize: 13,
    fontWeight: "600",
  },
});