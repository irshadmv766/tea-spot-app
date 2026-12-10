import type { ComponentProps } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { categoryAccent } from "./category-style";
import { colors } from "./theme";
import type { EntryKind } from "./types";

export const entryAccent = {
  income: {
    text: colors.incomeText,
    fill: colors.incomeLight,
    solid: colors.incomeSolid,
  },
  expense: {
    text: colors.expenseText,
    fill: colors.expenseLight,
    solid: colors.expenseSolid,
  },
} as const;

export function accentForKind(kind: EntryKind) {
  return entryAccent[kind];
}

export function categoryIconForName(
  name: string
): ComponentProps<typeof MaterialCommunityIcons>["name"] {
  const n = name.toLowerCase();
  if (n.includes("sale")) return "cart-outline";
  if (n.includes("upi")) return "qrcode";
  if (n.includes("credit")) return "cash-plus";
  if (n.includes("cash")) return "cash";
  if (n.includes("rent")) return "home-outline";
  if (n.includes("stock") || n.includes("inventory")) return "package-variant";
  if (n.includes("salary") || n.includes("wage")) return "account-cash-outline";
  return categoryAccent(name).icon;
}