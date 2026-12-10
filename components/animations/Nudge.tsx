import { useEffect, type ReactNode } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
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
    const ease = Easing.out(Easing.cubic);
    if (direction === "up-right") {
      tx.value = withDelay(delayMs, withTiming(d, { duration: 180, easing: ease }));
      ty.value = withDelay(
        delayMs,
        withTiming(-d, { duration: 180, easing: ease })
      );
    } else if (direction === "down-left") {
      tx.value = withDelay(
        delayMs,
        withTiming(-d, { duration: 180, easing: ease })
      );
      ty.value = withDelay(delayMs, withTiming(d, { duration: 180, easing: ease }));
    } else if (direction === "up") {
      ty.value = withDelay(
        delayMs,
        withTiming(-d, { duration: 180, easing: ease })
      );
    } else {
      ty.value = withDelay(delayMs, withTiming(d, { duration: 180, easing: ease }));
    }
    const settle = delayMs + 220;
    const t = setTimeout(() => {
      tx.value = withTiming(0, { duration: 160, easing: ease });
      ty.value = withTiming(0, { duration: 160, easing: ease });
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