import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

import { cardShadow, colors, netStatusPill, radius } from "../../lib/theme";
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

function NetSwooshes() {
  return (
    <>
      <Svg
        width="100%"
        height={80}
        style={styles.swooshTl}
        viewBox="0 0 230 80"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="swTL" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#C8661E" />
            <Stop offset="1" stopColor="#E9A25A" stopOpacity={0.6} />
          </LinearGradient>
        </Defs>
        <Path
          d="M0 0 H230 C150 0 60 10 22 48 C10 60 4 70 0 80 Z"
          fill="url(#swTL)"
        />
      </Svg>
      <Svg
        width="55%"
        height={70}
        style={styles.swooshBr}
        viewBox="0 0 200 70"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="swBR" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#F7D6A6" stopOpacity={0.2} />
            <Stop offset="1" stopColor="#EBA94F" />
          </LinearGradient>
        </Defs>
        <Path d="M0 70 C80 66 160 50 200 0 V70 Z" fill="url(#swBR)" />
      </Svg>
    </>
  );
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
        <NetSwooshes />
        <View style={styles.mainRow}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons
              name="wallet-outline"
              size={28}
              color={colors.brownDeep}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.amountBlock}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.amountRow}>
              {!setupFocus && net < 0 ? (
                <Text style={[styles.amount, styles.amountSign, { color: amtColor }]}>
                  −
                </Text>
              ) : null}
              <AnimatedNumber
                value={!setupFocus && net < 0 ? Math.abs(net) : displayValue}
                showSign={!setupFocus && net > 0}
                decimals={0}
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
                  size={16}
                  color={pill.icon}
                />
              </StarTwinkle>
              <Text
                style={[styles.badgeText, { color: pill.text }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.78}
              >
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
    ...cardShadow,
  },
  strip: {
    borderRadius: radius.hero,
    paddingHorizontal: 20,
    paddingVertical: 22,
    overflow: "hidden",
    minHeight: 96,
    justifyContent: "center",
    backgroundColor: colors.card,
  },
  swooshTl: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "72%",
    height: 80,
  },
  swooshBr: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
  mainRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    width: 1.5,
    height: 42,
    backgroundColor: colors.brown,
    opacity: 0.85,
  },
  amountBlock: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 2,
  },
  amount: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  amountSign: {
    marginRight: 1,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radius.pill,
    maxWidth: 158,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: "600",
    flexShrink: 1,
  },
});