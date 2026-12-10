import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { categoryColors } from "../../lib/theme";
import type { ExpenseCategoryRow } from "../../lib/types";
import { CategoryProgressRow } from "./CategoryProgressRow";
import {
  ReportSegmentedToggle,
  type CategorySide,
} from "./ReportSegmentedToggle";

const CARD_BORDER = "#E4E6EA";
const TOP_N = 5;

type Props = {
  expenseRows: ExpenseCategoryRow[];
  incomeRows: ExpenseCategoryRow[];
  animateKey: string | number;
  onPressCategory: (side: CategorySide, name: string) => void;
};

export function CategoryBreakdownCard({
  expenseRows,
  incomeRows,
  animateKey,
  onPressCategory,
}: Props) {
  const [side, setSide] = useState<CategorySide>("expense");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setShowAll(false);
  }, [side]);

  const rows = side === "expense" ? expenseRows : incomeRows;
  const total = useMemo(
    () => rows.reduce((sum, row) => sum + row.total, 0),
    [rows]
  );
  const max = rows[0]?.total ?? 0;

  const visible = showAll ? rows : rows.slice(0, TOP_N);
  const hasMore = rows.length > TOP_N;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>By category</Text>
        <ReportSegmentedToggle value={side} onChange={setSide} />
      </View>

      {rows.length === 0 ? (
        <Text style={styles.empty}>
          No {side === "expense" ? "expenses" : "income"} in this period.
        </Text>
      ) : (
        <>
          {visible.map((row, index) => {
            const percent =
              total > 0 ? Math.round((row.total / total) * 100) : 0;
            const fillFraction = max > 0 ? row.total / max : 0;
            return (
              <CategoryProgressRow
                key={`${side}-${row.name}`}
                name={row.name}
                amount={row.total}
                percent={percent}
                color={categoryColors[index % categoryColors.length]}
                fillFraction={fillFraction}
                index={index}
                animateKey={`${animateKey}-${side}`}
                onPress={() => onPressCategory(side, row.name)}
              />
            );
          })}
          {hasMore ? (
            <Pressable onPress={() => setShowAll((v) => !v)} hitSlop={8}>
              <Text style={styles.showAll}>
                {showAll ? "Show less" : `Show all (${rows.length})`}
              </Text>
            </Pressable>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    borderWidth: 0.5,
    borderColor: CARD_BORDER,
    padding: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1a1a1a",
    flex: 1,
  },
  empty: {
    fontSize: 13,
    color: "#6B7078",
    marginTop: 4,
  },
  showAll: {
    fontSize: 13,
    fontWeight: "600",
    color: "#3B6D11",
    marginTop: 2,
  },
});