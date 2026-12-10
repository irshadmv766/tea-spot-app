import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import { lightColors } from "./colors";
import type { DateRange } from "./dates";
import { formatMoney } from "./format";
import type { ExpenseCategoryRow, PeriodTotals } from "./types";

const pdf = lightColors;

type PdfInput = {
  range: DateRange;
  totals: PeriodTotals;
  expenseCategories: ExpenseCategoryRow[];
  incomeCategories: ExpenseCategoryRow[];
};

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function categoryRows(rows: ExpenseCategoryRow[]): string {
  if (rows.length === 0) {
    return `<tr><td colspan="2">No categories</td></tr>`;
  }
  return rows
    .map(
      (row) =>
        `<tr><td>${escapeHtml(row.name)}</td><td align="right">${escapeHtml(formatMoney(row.total))}</td></tr>`
    )
    .join("");
}

function buildHtml({ range, totals, expenseCategories, incomeCategories }: PdfInput) {
  const totalIn = totals.salesTotal + totals.incomeTotal;
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, sans-serif; padding: 24px; color: ${pdf.textPrimary}; }
    h1 { font-size: 20px; margin: 0 0 4px; }
    .muted { color: ${pdf.textSecondary}; font-size: 13px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    td, th { padding: 8px 0; border-bottom: 1px solid ${pdf.border}; font-size: 14px; }
    th { text-align: left; color: ${pdf.textSecondary}; font-weight: 500; }
    .net { font-size: 22px; font-weight: 600; margin: 12px 0 20px; }
  </style>
</head>
<body>
  <h1>Reports</h1>
  <div class="muted">${escapeHtml(range.label)}</div>
  <div class="net">Net profit: ${escapeHtml(formatMoney(totals.netTotal))}</div>
  <table>
    <tr><th>Total in</th><th align="right">${escapeHtml(formatMoney(totalIn))}</th></tr>
    <tr><td>Product sales</td><td align="right">${escapeHtml(formatMoney(totals.salesTotal))}</td></tr>
    <tr><td>Manual income</td><td align="right">${escapeHtml(formatMoney(totals.incomeTotal))}</td></tr>
    <tr><th>Total out</th><th align="right">${escapeHtml(formatMoney(totals.expensesTotal))}</th></tr>
  </table>
  <h2 style="font-size:16px;">Expenses by category</h2>
  <table>${categoryRows(expenseCategories)}</table>
  <h2 style="font-size:16px;">Income by category</h2>
  <table>${categoryRows(incomeCategories)}</table>
</body>
</html>`;
}

export async function shareReportPdf(input: PdfInput): Promise<void> {
  const html = buildHtml(input);
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      dialogTitle: "Share report",
      UTI: "com.adobe.pdf",
    });
  } else {
    throw new Error("Sharing is not available on this device.");
  }
}