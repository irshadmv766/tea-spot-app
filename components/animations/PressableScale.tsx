import type { ReactNode } from "react";
import { Pressable, type StyleProp, type ViewStyle } from "react-native";

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  onLongPress?: () => void;
  delayLongPress?: number;
  disabled?: boolean;
  accessibilityRole?: "button";
};

/** Pressable wrapper (scale bounce removed — use static layout). */
export function PressableScale({
  children,
  style,
  onPress,
  onLongPress,
  delayLongPress,
  disabled,
  accessibilityRole,
}: Props) {
  return (
    <Pressable
      style={style}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={delayLongPress}
      disabled={disabled}
      accessibilityRole={accessibilityRole}
    >
      {children}
    </Pressable>
  );
}