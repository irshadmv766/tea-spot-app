import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { PAYMENT_CHIPS } from "../../lib/payment-chips";
import type { PaymentMix } from "../../lib/report-aggregates";
import { cardShadow, colors, paymentColors, radius } from "../../lib/theme";

type Props = {
  mix: PaymentMix;
};

export function PaymentMethodsCard({ mix }: Props) {
  const segments = PAYMENT_CHIPS.map((chip) => ({
    ...chip,
    amount: mix[chip.key],
    pct:
      mix.total > 0
        ? Math.round((mix[chip.key] / mix.total) * 100)
        : 0,
  }));

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Payment methods</Text>
      <View style={styles.bar}>
        {segments.map((seg) =>
          seg.pct > 0 ? (
            <View
              key={seg.key}
              style={[
                styles.barSegment,
                {
                  flex: seg.amount,
                  backgroundColor: paymentColors[seg.key],
                },
              ]}
            />
          ) : null
        )}
        {mix.total === 0 ? <View style={styles.barEmpty} /> : null}
      </View>
      <View style={styles.legend}>
        {segments.map((seg) => (
          <View key={seg.key} style={styles.legendItem}>
            <MaterialCommunityIcons
              name={seg.icon}
              size={16}
              color={paymentColors[seg.key]}
            />
            <Text style={styles.legendText}>
              {seg.label} {seg.pct}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    ...cardShadow,
  },
  title: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
    marginBottom: 12,
  },
  bar: {
    flexDirection: "row",
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    backgroundColor: colors.surfaceMuted,
    marginBottom: 12,
  },
  barSegment: {
    height: 10,
  },
  barEmpty: {
    flex: 1,
    height: 10,
    backgroundColor: colors.surfaceMuted,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  legendText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textSecondary,
  },
});