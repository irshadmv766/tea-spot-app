import { paymentChipFromName, type PaymentChipKey } from "./payment-chips";
import type { ExpenseCategoryRow, ExpenseListRow, IncomeListRow } from "./types";

export function aggregateIncomeByCategory(
  income: IncomeListRow[]
): ExpenseCategoryRow[] {
  const map = new Map<string, number>();
  for (const row of income) {
    const name =
      row.kind === "sale"
        ? "Product sales"
        : (row.categoryName?.trim() || "Uncategorized");
    map.set(name, (map.get(name) ?? 0) + row.amount);
  }
  return [...map.entries()]
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total);
}

export type PaymentMix = Record<PaymentChipKey, number> & { total: number };

/**
 * Payment method share uses all money movement in the period (sales, manual income,
 * and expenses) so Cash / UPI / Bank reflects how the shop actually paid and was paid.
 */
export function paymentMixForPeriod(
  income: IncomeListRow[],
  expenses: ExpenseListRow[]
): PaymentMix {
  const mix: PaymentMix = { cash: 0, upi: 0, bank: 0, total: 0 };

  const rows = [
    ...income.map((r) => ({ amount: r.amount, paymentName: r.paymentName })),
    ...expenses.map((r) => ({ amount: r.amount, paymentName: r.paymentName })),
  ];

  for (const row of rows) {
    const chip = paymentChipFromName(row.paymentName);
    if (!chip) continue;
    mix[chip] += row.amount;
    mix.total += row.amount;
  }

  return mix;
}

export function periodHasEntries(
  totals: {
    salesCount: number;
    incomeCount: number;
    expensesCount: number;
  } | null
): boolean {
  if (!totals) return false;
  return (
    totals.salesCount + totals.incomeCount + totals.expensesCount > 0
  );
}