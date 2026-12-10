import { MaterialCommunityIcons } from "@expo/vector-icons";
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
        tintBg={dashboard.cashCardBg}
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
        tintBg={dashboard.bankCardBg}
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
  tintBg,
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
  tintBg: string;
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
    <PressableScale style={[styles.card, { backgroundColor: tintBg }]}>
      <View style={styles.watermark}>
        {floatWatermark ? (
          <FloatLoop>{WatermarkIcon}</FloatLoop>
        ) : pulseIcon ? (
          <PulseScale>{WatermarkIcon}</PulseScale>
        ) : (
          WatermarkIcon
        )}
      </View>
      <View style={styles.head}>
        <MaterialCommunityIcons name={icon} size={18} color={tintIcon} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <AnimatedNumber
        value={balance}
        decimals={0}
        duration={800}
        delay={balanceDelay}
        style={styles.balance}
      />
      <FadeInRows style={styles.flow} delayMs={550}>
        <View style={styles.flowRow}>
          <Nudge direction="up">
            <MaterialCommunityIcons
              name="arrow-up-bold"
              size={14}
              color={colors.income}
            />
          </Nudge>
          <View style={styles.flowTextRow}>
            <FlowAmount value={inAmount} color={colors.income} />
            <Text style={[styles.flowIn, { color: colors.income }]}> in</Text>
          </View>
        </View>
        <View style={styles.flowRow}>
          <Nudge direction="down">
            <MaterialCommunityIcons
              name="arrow-down-bold"
              size={14}
              color={colors.expense}
            />
          </Nudge>
          <View style={styles.flowTextRow}>
            <FlowAmount value={outAmount} color={colors.expense} />
            <Text style={[styles.flowOut, { color: colors.expense }]}> out</Text>
          </View>
        </View>
      </FadeInRows>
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
      style={[styles.flowAmount, { color }]}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  card: {
    flex: 1,
    borderRadius: radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: "hidden",
    minHeight: 140,
  },
  watermark: {
    position: "absolute",
    right: -6,
    bottom: -8,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  balance: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: -0.4,
    marginBottom: 10,
  },
  flow: { gap: 4 },
  flowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  flowTextRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  flowIn: {
    fontSize: 12,
    fontWeight: "700",
  },
  flowOut: {
    fontSize: 12,
    fontWeight: "700",
  },
  flowAmount: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
  },
});