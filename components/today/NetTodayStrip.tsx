import { StyleSheet, Text, View } from "react-native";

import { formatMoney, formatSignedMoney } from "../../lib/format";
import { colors, netHero, radius } from "../../lib/theme";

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
  const heroTheme =
    setupFocus
      ? netHero.balanced
      : net < 0
        ? netHero.negative
        : net > 0
          ? netHero.positive
          : netHero.balanced;

  const amountText = setupFocus
    ? formatMoney(expenseOut)
    : formatSignedMoney(net);

  const amountColor = setupFocus ? colors.expense : heroTheme.amount;

  return (
    <View
      style={[
        styles.strip,
        {
          backgroundColor: heroTheme.gradient[1],
          borderColor: heroTheme.border,
        },
      ]}
    >
      <View style={styles.left}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.amount, { color: amountColor }]}>{amountText}</Text>
      </View>
      <View style={[styles.badge, { borderColor: heroTheme.badgeBorder }]}>
        <Text style={[styles.badgeText, { color: heroTheme.badgeText }]}>
          {badgeText}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginBottom: 12,
  },
  left: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    flexShrink: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  amount: {
    fontSize: 16,
    fontWeight: "800",
  },
  badge: {
    flexShrink: 1,
    backgroundColor: colors.card,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "right",
  },
});