import type { PaymentRow } from "./types";

export type PaymentChipKey = "cash" | "upi" | "bank";

const CHIP_MATCH: Record<PaymentChipKey, string[]> = {
  cash: ["cash"],
  upi: ["upi"],
  bank: ["bank", "transfer"],
};

export function paymentIdForChip(
  payments: PaymentRow[],
  chip: PaymentChipKey
): string {
  for (const term of CHIP_MATCH[chip]) {
    const hit = payments.find((p) =>
      p.name.trim().toLowerCase().includes(term)
    );
    if (hit) return hit.id;
  }
  return "";
}

export function chipForPaymentId(
  payments: PaymentRow[],
  paymentId: string
): PaymentChipKey | null {
  const row = payments.find((p) => p.id === paymentId);
  if (!row) return null;
  return paymentChipFromName(row.name);
}

/** Classify a payment method label into Cash / UPI / Bank. */
export function paymentChipFromName(
  paymentName: string | null | undefined
): PaymentChipKey | null {
  if (!paymentName?.trim()) return null;
  const n = paymentName.trim().toLowerCase();
  if (n.includes("cash")) return "cash";
  if (n.includes("upi")) return "upi";
  if (n.includes("bank") || n.includes("transfer")) return "bank";
  return null;
}

export const PAYMENT_CHIPS: {
  key: PaymentChipKey;
  label: string;
  icon: "cash" | "qrcode" | "bank";
}[] = [
  { key: "cash", label: "Cash", icon: "cash" },
  { key: "upi", label: "UPI", icon: "qrcode" },
  { key: "bank", label: "Bank", icon: "bank" },
];