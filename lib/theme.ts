import { StyleSheet } from "react-native";

/** Design tokens from billing UI mock */
export const colors = {
  bg: "#f6f7f9",
  card: "#ffffff",
  primary: "#1b5e43",
  primaryDark: "#144a35",
  text: "#1a1a1a",
  textSecondary: "#6b7280",
  border: "#e5e7eb",
  borderLight: "#eceff3",
  income: "#1b5e43",
  incomeMuted: "#e8f0e4",
  expense: "#8b2332",
  expenseMuted: "#f3e4e7",
  expenseTint: "#fdf4f5",
  expenseBorder: "#d4a5ad",
  sale: "#1b5e43",
  badgeText: "#8b2332",
  badgeBg: "#ffffff",
  tabActiveBg: "#e8f0e4",
  link: "#1b5e43",
  tagNeutral: "#f3f4f6",
  tagNeutralText: "#4b5563",
};

export const categoryColors = ["#e8a04c", "#5b8def", "#6bbf6b", "#c77dff", "#f472b6"];

export const radius = {
  sm: 10,
  md: 16,
  lg: 20,
  hero: 24,
  pill: 24,
};

/** Home net hero card — full-width gradient by sign (mock: green / red) */
export const netHero = {
  negative: {
    gradient: ["#d95656", "#b8323f"] as const,
    badgeBg: "rgba(255,255,255,0.18)",
    badgeText: "#ffffff",
    amount: "#ffffff",
    label: "rgba(255,255,255,0.92)",
  },
  positive: {
    gradient: ["#5cb882", "#2f8f5b"] as const,
    badgeBg: "rgba(0,0,0,0.14)",
    badgeText: "#ffffff",
    amount: "#ffffff",
    label: "rgba(255,255,255,0.92)",
  },
  balanced: {
    gradient: ["#8b939e", "#6b7280"] as const,
    badgeBg: "rgba(255,255,255,0.2)",
    badgeText: "#ffffff",
    amount: "#ffffff",
    label: "rgba(255,255,255,0.92)",
  },
  setup: {
    gradient: ["#5cb882", "#2f8f5b"] as const,
    badgeBg: "rgba(0,0,0,0.14)",
    badgeText: "#ffffff",
    amount: "#ffffff",
    label: "rgba(255,255,255,0.92)",
  },
} as const;

export const dashboard = {
  salesCardBg: "#e8f5e9",
  expenseCardBg: "#fce8ec",
  salesAccent: "#2e7d57",
  expenseAccent: "#b8323f",
  cashCardBg: "#fdf0e4",
  bankCardBg: "#e8f0fd",
  cashAccent: "#e8a04c",
  bankAccent: "#5b8def",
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
    borderColor: colors.borderLight,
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
  primaryBtnText: { color: "#ffffff", fontSize: 16, fontWeight: "700" },
  btnDisabled: { opacity: 0.7 },
});