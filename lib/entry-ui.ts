import type { ComponentProps } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { categoryAccent } from "./category-style";
import type { EntryKind } from "./types";

export const entryAccent = {
  income: {
    text: "#27500A",
    fill: "#EAF3DE",
    solid: "#3B6D11",
  },
  expense: {
    text: "#791F1F",
    fill: "#FCEBEB",
    solid: "#A32D2D",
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