import { useEffect, type ReactNode } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";

type Direction = "up-right" | "down-left" | "up" | "down";

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  direction: Direction;
  distance?: number;
  delayMs?: number;
};

export function Nudge({
  children,
  style,
  direction,
  distance = 3,
  delayMs = 400,
}: Props) {
  const reducedMotion = useReducedMotion();
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    const d = distance;
    if (direction === "up-right") {
      tx.value = withDelay(delayMs, withSpring(d, { damping: 8 }));
      ty.value = withDelay(delayMs, withSpring(-d, { damping: 8 }));
    } else if (direction === "down-left") {
      tx.value = withDelay(delayMs, withSpring(-d, { damping: 8 }));
      ty.value = withDelay(delayMs, withSpring(d, { damping: 8 }));
    } else if (direction === "up") {
      ty.value = withDelay(delayMs, withSpring(-d, { damping: 8 }));
    } else {
      ty.value = withDelay(delayMs, withSpring(d, { damping: 8 }));
    }
    const settle = delayMs + 280;
    const t = setTimeout(() => {
      tx.value = withSpring(0, { damping: 10 });
      ty.value = withSpring(0, { damping: 10 });
    }, settle);
    return () => clearTimeout(t);
  }, [direction, distance, delayMs, reducedMotion, tx, ty]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }],
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
  );
}