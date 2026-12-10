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
  incomeMuted: c.incomeIconBg,
  expenseMuted: c.expenseIconBg,
  expenseTint: c.expenseLight,
  expenseBorder: c.expenseBorder,
  sale: c.income,
  badgeText: c.expenseText,
  badgeBg: c.surface,
  tabActiveBg: c.primaryLight,
  link: c.textPrimary,
  tagNeutral: c.surfaceMuted,
  tagNeutralText: c.textSecondary,
};

export const categoryColors = [...categoryPalette];
export { paymentColors, lightColors };

export const radius = {
  sm: 10,
  md: 16,
  lg: 26,
  hero: 30,
  tabBar: 28,
  pill: 22,
};

export const cardShadow = {
  shadowColor: c.shadowTint,
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.08,
  shadowRadius: 18,
  elevation: 6,
};

export const softShadow = {
  shadowColor: c.shadowTint,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.1,
  shadowRadius: 14,
  elevation: 5,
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
    backgroundColor: c.statusPillNeutral,
    text: c.statusPillNeutralText,
    icon: c.statusPillNeutralText,
  },
} as const;

export const dashboard = {
  salesCardBg: c.incomeLight,
  salesGradient: [c.incomeLight, c.incomeLight2] as const,
  salesBorder: c.incomeBorder,
  salesIconBg: c.incomeIconBg,
  salesChevBg: "#DCEBCB",
  expenseCardBg: c.expenseLight,
  expenseGradient: [c.expenseLight, c.expenseLight2] as const,
  expenseBorder: c.expenseBorder,
  expenseIconBg: c.expenseIconBg,
  expenseChevBg: "#F6D4CC",
  salesAccent: c.incomeText,
  expenseAccent: c.expenseText,
  cashCardBg: c.cashBg1,
  cashGradient: [c.cashBg1, c.cashBg2] as const,
  cashBorder: c.cashBorder,
  cashIconBg: c.cashIconBg,
  cashChevBg: "#F6E2CC",
  bankCardBg: c.bankBg1,
  bankGradient: [c.bankBg1, c.bankBg2] as const,
  bankBorder: c.bankBorder,
  bankIconBg: c.bankIconBg,
  bankChevBg: "#EAE6D3",
  cashAccent: c.orange,
  bankAccent: c.brown,
  netIconBg: c.surfaceMuted,
} as const;

export const shared = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "transparent" },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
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