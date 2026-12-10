export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatSignedMoney(net: number): string {
  if (net < 0) return `-${formatMoney(Math.abs(net))}`;
  if (net > 0) return `+${formatMoney(net)}`;
  return formatMoney(0);
}

/** Whole rupees — used for large balance figures on dashboard cards. */
export function formatBalance(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatSignedBalance(amount: number): string {
  if (amount < 0) return `-${formatBalance(Math.abs(amount))}`;
  if (amount > 0) return `+${formatBalance(amount)}`;
  return formatBalance(0);
}