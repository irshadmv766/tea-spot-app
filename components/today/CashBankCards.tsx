import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

import { formatDashboardRupees } from "../../lib/format";
import { colors, dashboard, radius } from "../../lib/theme";
import type { CashBankLedger } from "../../lib/types";
import { AnimatedNumber } from "../animations/AnimatedNumber";
import { FadeInRows } from "../animations/FadeInRows";
import { FloatLoop } from "../animations/FloatLoop";
import { PressableScale } from "../animations/PressableScale";
import { PulseScale } from "../animations/PulseScale";

const NEGATIVE_BALANCE_BORDER = "#E9A08A";

type Props = {
  ledger: CashBankLedger;
};

export function CashBankCards({ ledger }: Props) {
  return (
    <View>
      <View style={styles.row}>
      <LedgerCard
        title="Cash in hand"
        watermark="cash-multiple"
        balance={ledger.cashBalance}
        opening={ledger.openingInitialized ? ledger.cashOpening : null}
        inAmount={ledger.dayCashIn}
        outAmount={ledger.dayCashOut}
        gradient={dashboard.cashGradient}
        borderColor={dashboard.cashBorder}
        chevBg={dashboard.cashChevBg}
        tintIcon={dashboard.cashAccent}
        balanceDelay={200}
        floatWatermark
      />
      <LedgerCard
        title="In bank"
        watermark="bank"
        balance={ledger.bankBalance}
        opening={ledger.openingInitialized ? ledger.bankOpening : null}
        inAmount={ledger.dayBankIn}
        outAmount={ledger.dayBankOut}
        gradient={dashboard.bankGradient}
        borderColor={dashboard.bankBorder}
        chevBg={dashboard.bankChevBg}
        tintIcon={dashboard.bankAccent}
        balanceDelay={200}
        pulseIcon
      />
      </View>
      {!ledger.openingInitialized ? (
        <Text style={styles.obHint}>
          Opening cash is set on the shop website. Until then, these cards
          show today's in and out only.
        </Text>
      ) : null}
    </View>
  );
}

function LedgerCard({
  title,
  watermark,
  balance,
  opening,
  inAmount,
  outAmount,
  gradient,
  borderColor,
  chevBg,
  tintIcon,
  balanceDelay,
  floatWatermark,
  pulseIcon,
}: {
  title: string;
  watermark: "cash-multiple" | "bank";
  balance: number;
  opening: number | null;
  inAmount: number;
  outAmount: number;
  gradient: readonly [string, string];
  borderColor: string;
  chevBg: string;
  tintIcon: string;
  balanceDelay: number;
  floatWatermark?: boolean;
  pulseIcon?: boolean;
}) {
  const negative = balance < 0;
  const resolvedBorder = negative ? NEGATIVE_BALANCE_BORDER : borderColor;
  const amountColor = negative ? colors.expense : colors.text;

  const WatermarkIcon = (
    <MaterialCommunityIcons
      name={watermark}
      size={52}
      color={`${tintIcon}40`}
    />
  );

  return (
    <PressableScale style={styles.cardOuter}>
      <LinearGradient
        colors={[...gradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={[styles.card, { borderColor: resolvedBorder }]}
      >
        <View style={styles.watermark} pointerEvents="none">
          {floatWatermark ? (
            <FloatLoop>{WatermarkIcon}</FloatLoop>
          ) : pulseIcon ? (
            <PulseScale>{WatermarkIcon}</PulseScale>
          ) : (
            WatermarkIcon
          )}
        </View>

        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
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
          value={balance}
          decimals={0}
          duration={800}
          delay={balanceDelay}
          style={[styles.balance, { color: amountColor }]}
        />

        <FadeInRows delayMs={550}>
          <Text style={styles.flowLine} numberOfLines={2}>
            {opening != null ? (
              <>
                <Text style={styles.flowOpen}>
                  OB {formatDashboardRupees(opening)}
                </Text>
                <Text style={styles.flowDot}> · </Text>
              </>
            ) : null}
            <Text style={styles.flowUp}>↑ {formatDashboardRupees(inAmount)}</Text>
            <Text style={styles.flowDot}> · </Text>
            <Text style={styles.flowDown}>↓ {formatDashboardRupees(outAmount)}</Text>
          </Text>
        </FadeInRows>
      </LinearGradient>
    </PressableScale>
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
    minHeight: 132,
  },
  watermark: {
    position: "absolute",
    right: 4,
    bottom: 6,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  chev: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  balance: {
    fontSize: 25,
    fontWeight: "700",
    letterSpacing: -0.4,
    marginTop: 14,
  },
  flowLine: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    lineHeight: 16,
    maxWidth: "88%",
  },
  obHint: {
    marginTop: -8,
    marginBottom: 16,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textSecondary,
  },
  flowOpen: {
    color: colors.textSecondary,
  },
  flowUp: {
    color: colors.income,
  },
  flowDot: {
    color: colors.textSecondary,
  },
  flowDown: {
    color: colors.expense,
  },
});