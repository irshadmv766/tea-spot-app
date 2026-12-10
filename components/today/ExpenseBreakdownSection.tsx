import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { categoryColors, colors, radius } from "../../lib/theme";
import type { ExpenseCategoryRow } from "../../lib/types";

type Props = {
  breakdown: ExpenseCategoryRow[];
  onPressMore?: () => void;
};

export function ExpenseBreakdownSection({ breakdown, onPressMore }: Props) {
  if (breakdown.length === 0) return null;

  const expenseTotal = breakdown.reduce((a, b) => a + b.total, 0);

  const legend = breakdown.map((item, i) => {
    const pct =
      expenseTotal > 0 ? Math.round((item.total / expenseTotal) * 100) : 0;
    return { ...item, pct, color: categoryColors[i % categoryColors.length] };
  });

  const top = legend.slice(0, 3);
  const hasMore = legend.length > 3;

  return (
    <View style={styles.section}>
      <Pressable
        style={styles.header}
        onPress={onPressMore}
        disabled={!onPressMore}
        accessibilityRole={onPressMore ? "button" : undefined}
      >
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons
            name="chart-pie"
            size={22}
            color={colors.primary}
          />
          <Text style={styles.title}>Where it went</Text>
        </View>
        {onPressMore ? (
          <MaterialCommunityIcons
            name="chevron-right"
            size={22}
            color={colors.textSecondary}
          />
        ) : null}
      </Pressable>

      <View style={styles.bar}>
        {legend.map((item) => (
          <View
            key={item.name}
            style={[
              styles.segment,
              {
                flex: item.pct || 0.001,
                backgroundColor: item.color,
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.legendRow}>
        {top.map((item) => (
          <View key={item.name} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: item.color }]} />
            <Text style={styles.legendText} numberOfLines={1}>
              {item.name}{" "}
              <Text style={styles.legendPct}>{item.pct}%</Text>
            </Text>
          </View>
        ))}
        {hasMore ? (
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: colors.border }]} />
            <Text style={styles.legendText}>more</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 18,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  bar: {
    flexDirection: "row",
    height: 10,
    borderRadius: radius.sm,
    overflow: "hidden",
    marginBottom: 12,
  },
  segment: { minWidth: 3 },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    maxWidth: "48%",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
    flexShrink: 1,
  },
  legendPct: {
    fontWeight: "800",
    color: colors.text,
  },
});