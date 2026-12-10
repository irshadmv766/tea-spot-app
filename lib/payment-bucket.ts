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

/** Resolve cash vs bank for ledger rows, including payment_method_id fallback. */
export function ledgerBucketForRow(
  categoryName: string | null,
  paymentName: string | null,
  paymentMethodId: string | null,
  paymentNamesById: ReadonlyMap<string, string>,
  options?: { defaultExpenseToCash?: boolean }
): "cash" | "bank" | null {
  const fromId = paymentMethodId
    ? (paymentNamesById.get(paymentMethodId) ?? null)
    : null;
  const payment =
    paymentName?.trim() || fromId?.trim() || null;
  const bucket = ledgerBucketFromLabels(categoryName, payment);
  if (bucket) return bucket;
  if (options?.defaultExpenseToCash) return "cash";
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