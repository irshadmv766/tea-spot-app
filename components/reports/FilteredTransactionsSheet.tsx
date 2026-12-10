import { FlatList, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { formatDayLocal, formatTimeLocal } from "../../lib/dates";
import { entryAccent } from "../../lib/entry-ui";
import { formatMoney } from "../../lib/format";
import { colors } from "../../lib/theme";
import type { ExpenseListRow, IncomeListRow } from "../../lib/types";
import type { CategorySide } from "./ReportSegmentedToggle";

type Props = {
  visible: boolean;
  title: string;
  side: CategorySide;
  incomeRows: IncomeListRow[];
  expenseRows: ExpenseListRow[];
  onClose: () => void;
};

export function FilteredTransactionsSheet({
  visible,
  title,
  side,
  incomeRows,
  expenseRows,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const accent =
    side === "expense" ? entryAccent.expense : entryAccent.income;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Pressable onPress={onClose} hitSlop={8}>
          <Text style={styles.done}>Done</Text>
        </Pressable>
      </View>

      <FlatList
        data={side === "expense" ? expenseRows : incomeRows}
        keyExtractor={(item) =>
          side === "expense" ? item.id : `${(item as IncomeListRow).kind}-${item.id}`
        }
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 20,
          backgroundColor: colors.bg,
        }}
        style={{ backgroundColor: colors.bg }}
        ListEmptyComponent={
          <Text style={styles.empty}>No transactions in this category.</Text>
        }
        renderItem={({ item }) => {
          const isExpense = side === "expense";
          const row = isExpense ? (item as ExpenseListRow) : (item as IncomeListRow);
          const signed = isExpense
            ? `−${formatMoney(row.amount)}`
            : `+${formatMoney(row.amount)}`;
          return (
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={styles.left}>
                  <Text style={styles.itemTitle}>{row.title}</Text>
                  <Text style={styles.meta}>
                    {formatDayLocal(row.at)} {formatTimeLocal(row.at)}
                    {!isExpense && (row as IncomeListRow).kind === "sale"
                      ? " · Sale"
                      : row.paymentName
                        ? ` · ${row.paymentName}`
                        : ""}
                  </Text>
                </View>
                <Text style={[styles.amount, { color: accent.text }]}>
                  {signed}
                </Text>
              </View>
            </View>
          );
        }}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.bg,
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
    paddingRight: 12,
  },
  done: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 0.5,
    borderColor: colors.border,
    padding: 14,
    marginTop: 10,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  left: { flex: 1 },
  itemTitle: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.text,
  },
  meta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  amount: {
    fontSize: 15,
    fontWeight: "500",
  },
  empty: {
    textAlign: "center",
    color: colors.textSecondary,
    marginTop: 32,
  },
});