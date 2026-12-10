import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Floating pill tab bar height (excluding outer margins). */
export const FLOATING_TAB_BAR_HEIGHT = 64;
export const FLOATING_TAB_BAR_MARGIN = 16;

/** Space reserved above the bottom edge for the floating tab bar (excludes safe inset). */
export const FLOATING_TAB_CHROME_HEIGHT =
  FLOATING_TAB_BAR_HEIGHT + FLOATING_TAB_BAR_MARGIN * 2;

/** @deprecated Use FLOATING_TAB_CHROME_HEIGHT — kept for snackbar offset call sites. */
export const TAB_BAR_BASE_HEIGHT = FLOATING_TAB_CHROME_HEIGHT;

export function useSafeLayout() {
  const insets = useSafeAreaInsets();
  return {
    insets,
    top: insets.top,
    bottom: insets.bottom,
    /** Padding for scroll content above the floating tab bar. */
    scrollBottom: FLOATING_TAB_CHROME_HEIGHT + Math.max(insets.bottom, 8) + 8,
  };
}