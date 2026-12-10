import { StyleSheet, Text, View } from "react-native";

import { categoryColors, colors, radius } from "../../lib/theme";
import type { ExpenseCategoryRow } from "../../lib/types";

type Props = {
  breakdown: ExpenseCategoryRow[];
};

export function ExpenseBreakdownSection({ breakdown }: Props) {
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
      <Text style={styles.title}>Where it went</Text>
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
      <Text style={styles.legendLine} numberOfLines={2}>
        {top.map((item, i) => (
          <Text key={item.name}>
            {i > 0 ? " · " : ""}
            <Text style={styles.legendName}>{item.name}</Text>
            <Text style={styles.legendPct}> {item.pct}%</Text>
          </Text>
        ))}
        {hasMore ? (
          <Text style={styles.legendName}>
            {top.length > 0 ? " · " : ""}
            more
          </Text>
        ) : null}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 18 },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  bar: {
    flexDirection: "row",
    height: 8,
    borderRadius: radius.sm,
    overflow: "hidden",
    marginBottom: 8,
  },
  segment: { minWidth: 3 },
  legendLine: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  legendName: {
    fontWeight: "600",
    color: colors.textSecondary,
  },
  legendPct: {
    fontWeight: "700",
    color: colors.text,
  },
});