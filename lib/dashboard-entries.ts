import { ledgerBucketFromLabels } from "./payment-bucket";
import type { DayTransactionRow } from "./types";

export function countSalesEntries(rows: DayTransactionRow[]): number {
  return rows.filter((row) => {
    if (row.kind === "sale") return true;
    if (row.kind === "income") {
      return (
        ledgerBucketFromLabels(row.categoryName, row.paymentName) !== null
      );
    }
    return false;
  }).length;
}

export function salesTotalFromLedger(dayCashIn: number, dayBankIn: number): number {
  return dayCashIn + dayBankIn;
}

/** Percent change vs yesterday; null when yesterday had no sales to compare. */
export function salesVsYesterdayPercent(
  todaySales: number,
  yesterdaySales: number
): number | null {
  if (yesterdaySales <= 0) return null;
  return Math.round(((todaySales - yesterdaySales) / yesterdaySales) * 100);
}