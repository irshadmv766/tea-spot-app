import { useColorScheme } from "react-native";

import { darkColors, lightColors } from "./colors";

export type ThemeColors = {
  background: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
};

export function useThemeColors(): ThemeColors {
  const scheme = useColorScheme();
  return scheme === "dark" ? darkColors : lightColors;
}