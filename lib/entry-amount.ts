/** Strip to a decimal string the user is editing (no grouping). */
export function sanitizeAmountRaw(text: string): string {
  let raw = text.replace(/[₹,\s]/g, "").replace(/[^\d.]/g, "");
  const dot = raw.indexOf(".");
  if (dot >= 0) {
    raw = raw.slice(0, dot + 1) + raw.slice(dot + 1).replace(/\./g, "");
  }
  return raw;
}

export function parseAmountRaw(raw: string): number {
  const cleaned = sanitizeAmountRaw(raw);
  if (!cleaned || cleaned === ".") return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

/** Display string with ₹ and en-IN grouping while typing. */
export function formatAmountDisplay(raw: string): string {
  const cleaned = sanitizeAmountRaw(raw);
  if (!cleaned || cleaned === ".") return "₹0";
  const [whole, frac] = cleaned.split(".");
  const wholeNum = Number(whole || "0");
  const grouped = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(wholeNum);
  if (frac !== undefined) {
    return `₹${grouped}.${frac}`;
  }
  return `₹${grouped}`;
}

export function amountRawFromNumber(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  const s = String(amount);
  return s.includes(".") ? s.replace(/\.?0+$/, "") : s;
}