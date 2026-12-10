import type { ReactNode } from "react";
import { Pressable, type StyleProp, type ViewStyle } from "react-native";

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityRole?: "button";
  accessibilityState?: { selected?: boolean };
};

export function ScaleChip({
  children,
  style,
  onPress,
  disabled,
  accessibilityRole,
  accessibilityState,
}: Props) {
  return (
    <Pressable
      style={style}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityState={accessibilityState}
    >
      {children}
    </Pressable>
  );
}