/** Worklet-safe Indian number formatting (no regex / Intl). */
export function formatIndianWorklet(
  value: number,
  prefix: string,
  decimals: number,
  showSign: boolean
): string {
  "worklet";
  const negative = value < 0;
  let abs = Math.abs(value);
  const mult = Math.pow(10, decimals);
  abs = Math.round(abs * mult) / mult;

  const intPart = Math.floor(abs);
  const fracRounded =
    decimals > 0 ? Math.round((abs - intPart) * mult) : 0;

  const intStr = `${intPart}`;
  const len = intStr.length;
  let grouped: string;
  if (len <= 3) {
    grouped = intStr;
  } else {
    grouped = intStr.slice(len - 3);
    let pos = len - 3;
    while (pos > 0) {
      const take = pos >= 2 ? 2 : pos;
      pos -= take;
      grouped = `${intStr.slice(pos, pos + take)},${grouped}`;
    }
  }

  let sign = "";
  if (negative) {
    sign = "\u2212";
  } else if (showSign && value > 0) {
    sign = "+";
  }

  let out = `${sign}${prefix}${grouped}`;
  if (decimals > 0) {
    let fracStr = `${fracRounded}`;
    while (fracStr.length < decimals) fracStr = `0${fracStr}`;
    out += `.${fracStr}`;
  }
  return out;
}