import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { colors, netStatusPill, radius } from "../../lib/theme";
import { AnimatedNumber } from "../animations/AnimatedNumber";
import { PopIn } from "../animations/PopIn";
import { PressableScale } from "../animations/PressableScale";
import { StarTwinkle } from "../animations/StarTwinkle";

type Props = {
  label: string;
  net: number;
  badgeText: string;
  setupFocus: boolean;
  expenseOut: number;
  playEntrance?: boolean;
  numberDelay?: number;
  noEntries?: boolean;
};

function pillForState(
  setupFocus: boolean,
  net: number,
  noEntries: boolean
): (typeof netStatusPill)[keyof typeof netStatusPill] {
  if (noEntries) return netStatusPill.neutral;
  if (setupFocus || net > 0) return netStatusPill.income;
  if (net < 0) return netStatusPill.expense;
  return netStatusPill.neutral;
}

function amountColor(
  setupFocus: boolean,
  net: number,
  displayValue: number
): string {
  if (setupFocus) return colors.expense;
  if (displayValue > 0) return colors.income;
  if (displayValue < 0) return colors.expense;
  return colors.textPrimary;
}

export function NetTodayStrip({
  label,
  net,
  badgeText,
  setupFocus,
  expenseOut,
  playEntrance = true,
  numberDelay = 0,
  noEntries = false,
}: Props) {
  const displayValue = setupFocus ? expenseOut : net;
  const pill = pillForState(setupFocus, net, noEntries);
  const amtColor = amountColor(setupFocus, net, displayValue);

  return (
    <PressableScale style={styles.stripPress}>
      <View style={styles.strip}>
        <View style={styles.accentStrip} />
        <View style={styles.mainRow}>
          <View style={styles.left}>
            <MaterialCommunityIcons
              name="wallet-outline"
              size={28}
              color={colors.primary}
              style={styles.wallet}
            />
            <View style={styles.amountBlock}>
              <Text style={styles.label}>{label}</Text>
              <AnimatedNumber
                value={displayValue}
                showSign={!setupFocus}
                duration={800}
                delay={numberDelay}
                style={[styles.amount, { color: amtColor }]}
              />
            </View>
          </View>

          <PopIn delayMs={playEntrance ? 900 : 0} enabled={playEntrance}>
            <View style={[styles.badge, { backgroundColor: pill.backgroundColor }]}>
              <StarTwinkle delayMs={playEntrance ? 900 : 0}>
                <MaterialCommunityIcons
                  name="star-four-points-outline"
                  size={14}
                  color={pill.icon}
                />
              </StarTwinkle>
              <Text style={[styles.badgeText, { color: pill.text }]}>
                {badgeText}
              </Text>
            </View>
          </PopIn>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  stripPress: {
    borderRadius: radius.hero,
    marginBottom: 14,
    overflow: "hidden",
  },
  strip: {
    borderRadius: radius.hero,
    paddingHorizontal: 18,
    paddingVertical: 18,
    overflow: "hidden",
    minHeight: 88,
    justifyContent: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  accentStrip: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: colors.accent,
  },
  mainRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    flexShrink: 1,
  },
  wallet: {
    opacity: 0.95,
  },
  amountBlock: {
    flexShrink: 1,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
    color: colors.textSecondary,
  },
  amount: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    maxWidth: "42%",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    flexShrink: 1,
  },
});