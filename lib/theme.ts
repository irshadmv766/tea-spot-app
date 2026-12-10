import { StyleSheet } from "react-native";

import {
  categoryPalette,
  lightColors,
  paymentColors,
} from "./colors";

const c = lightColors;

/** App color tokens + legacy aliases used across screens */
export const colors = {
  ...c,
  bg: c.background,
  card: c.surface,
  text: c.textPrimary,
  borderLight: c.border,
  primaryDark: c.primaryPressed,
  incomeMuted: c.incomeLight,
  expenseMuted: c.expenseLight,
  expenseTint: c.expenseLight,
  expenseBorder: "#D9A99A",
  sale: c.income,
  badgeText: c.expenseText,
  badgeBg: c.surface,
  tabActiveBg: c.primaryLight,
  link: c.primary,
  tagNeutral: c.surfaceMuted,
  tagNeutralText: c.textSecondary,
};

export const categoryColors = [...categoryPalette];
export { paymentColors, lightColors };

export const radius = {
  sm: 10,
  md: 16,
  lg: 20,
  hero: 24,
  pill: 24,
};

/** Summary card status pill styles (NetTodayStrip) */
export const netStatusPill = {
  income: {
    backgroundColor: c.incomeLight,
    text: c.incomeText,
    icon: c.incomeText,
  },
  expense: {
    backgroundColor: c.expenseLight,
    text: c.expenseText,
    icon: c.expenseText,
  },
  neutral: {
    backgroundColor: c.surfaceMuted,
    text: c.textSecondary,
    icon: c.textSecondary,
  },
} as const;

export const dashboard = {
  salesCardBg: c.incomeLight,
  expenseCardBg: c.expenseLight,
  salesAccent: c.incomeText,
  expenseAccent: c.expenseText,
  cashCardBg: c.surface,
  bankCardBg: c.surface,
  cashAccent: c.primary,
  bankAccent: c.primary,
} as const;

export const shared = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  muted: { fontSize: 13, color: colors.textSecondary },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: colors.onPrimary, fontSize: 16, fontWeight: "700" },
  btnDisabled: { opacity: 0.7 },
});