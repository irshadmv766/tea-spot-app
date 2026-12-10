import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { categoryColors, colors, radius } from "../../lib/theme";
import type { ExpenseCategoryRow } from "../../lib/types";
import { CategoryBar } from "../animations/CategoryBar";
import { PressableScale } from "../animations/PressableScale";

type Props = {
  breakdown: ExpenseCategoryRow[];
  onPressMore?: () => void;
  fillKey: string | number;
};

export function ExpenseBreakdownSection({
  breakdown,
  onPressMore,
  fillKey,
}: Props) {
  if (breakdown.length === 0) return null;

  const expenseTotal = breakdown.reduce((a, b) => a + b.total, 0);

  const legend = breakdown.map((item, i) => {
    const pct =
      expenseTotal > 0 ? Math.round((item.total / expenseTotal) * 100) : 0;
    return { ...item, pct, color: categoryColors[i % categoryColors.length] };
  });

  const hasMore = legend.length > 3;

  return (
    <View style={styles.section}>
      <PressableScale
        style={styles.header}
        onPress={onPressMore}
        disabled={!onPressMore}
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
      </PressableScale>

      <CategoryBar segments={legend} fillKey={fillKey} />

      {hasMore ? (
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.border }]} />
          <Text style={styles.legendText}>more</Text>
        </View>
      ) : null}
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
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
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
  },
});