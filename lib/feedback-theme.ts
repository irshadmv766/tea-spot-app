import { colors } from "./theme";

/** Alert / snackbar tokens aligned with tea shop palette */
export const feedbackColors = {
  successBg: colors.incomeSolid,
  successAction: colors.incomeLight,
  undoBg: colors.textPrimary,
  undoAction: colors.expenseLight,
  delete: colors.expenseSolid,
  deleteIconBg: colors.expenseLight,
  warningIconBg: colors.accentLight,
  warningIcon: colors.accentText,
  scrim: "rgba(43, 26, 16, 0.45)",
  sheet: colors.surface,
  muted: colors.textSecondary,
  cancelBg: colors.surfaceMuted,
  cancelText: colors.textPrimary,
  primaryBtn: colors.primary,
};

export const feedbackRadius = {
  snack: 28,
  sheet: 24,
  btn: 14,
};