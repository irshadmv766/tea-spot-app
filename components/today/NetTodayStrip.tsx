import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

import { formatMoney, formatSignedMoney } from "../../lib/format";
import { netHero, radius } from "../../lib/theme";

type Props = {
  label: string;
  net: number;
  badgeText: string;
  setupFocus: boolean;
  expenseOut: number;
};

export function NetTodayStrip({
  label,
  net,
  badgeText,
  setupFocus,
  expenseOut,
}: Props) {
  const heroTheme = setupFocus
    ? netHero.setup
    : net < 0
      ? netHero.negative
      : net > 0
        ? netHero.positive
        : netHero.balanced;

  const amountText = setupFocus
    ? formatMoney(expenseOut)
    : formatSignedMoney(net);

  return (
    <LinearGradient
      colors={[...heroTheme.gradient]}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={styles.strip}
    >
      <MaterialCommunityIcons
        name="leaf"
        size={56}
        color="rgba(255,255,255,0.12)"
        style={styles.decorLeaf}
      />

      <View style={styles.mainRow}>
        <View style={styles.left}>
          <MaterialCommunityIcons
            name="wallet-outline"
            size={28}
            color="#ffffff"
            style={styles.wallet}
          />
          <View style={styles.amountBlock}>
            <Text style={[styles.label, { color: heroTheme.label }]}>
              {label}
            </Text>
            <Text style={[styles.amount, { color: heroTheme.amount }]}>
              {amountText}
            </Text>
          </View>
        </View>

        <View style={[styles.badge, { backgroundColor: heroTheme.badgeBg }]}>
          <MaterialCommunityIcons
            name="star-four-points-outline"
            size={14}
            color={heroTheme.badgeText}
          />
          <Text style={[styles.badgeText, { color: heroTheme.badgeText }]}>
            {badgeText}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  strip: {
    borderRadius: radius.hero,
    paddingHorizontal: 18,
    paddingVertical: 18,
    marginBottom: 14,
    overflow: "hidden",
    minHeight: 88,
    justifyContent: "center",
  },
  decorLeaf: {
    position: "absolute",
    right: -6,
    bottom: -10,
    transform: [{ rotate: "-24deg" }],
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