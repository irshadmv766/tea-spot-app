import type { PaymentRow } from "./types";

/**
 * Classify a row as cash vs bank/UPI using payment mode and/or category name
 * (e.g. Cash, UPI, Bank transfer). Returns null when neither label matches.
 */
export function ledgerBucketFromLabels(
  categoryName: string | null,
  paymentName: string | null
): "cash" | "bank" | null {
  for (const label of [paymentName, categoryName]) {
    if (!label?.trim()) continue;
    const n = label.trim().toLowerCase();
    if (n.includes("cash")) return "cash";
    if (
      n.includes("upi") ||
      n.includes("bank") ||
      n.includes("transfer")
    ) {
      return "bank";
    }
  }
  return null;
}

export function pickDefaultCashPaymentId(payments: PaymentRow[]): string {
  const exact = payments.find((p) => p.name.trim().toLowerCase() === "cash");
  if (exact) return exact.id;
  const contains = payments.find((p) =>
    p.name.trim().toLowerCase().includes("cash")
  );
  return contains?.id ?? payments[0]?.id ?? "";
}