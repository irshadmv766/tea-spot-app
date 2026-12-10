import { useEffect, type ReactNode } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  fromX?: number;
  delayMs?: number;
};

/** Horizontal slide-in settle (expense cart watermark). */
export function SlideIn({
  children,
  style,
  fromX = -8,
  delayMs = 350,
}: Props) {
  const reducedMotion = useReducedMotion();
  const tx = useSharedValue(reducedMotion ? 0 : fromX);

  useEffect(() => {
    if (reducedMotion) return;
    const t = setTimeout(() => {
      tx.value = withSpring(0, { damping: 14, stiffness: 160 });
    }, delayMs);
    return () => clearTimeout(t);
  }, [delayMs, fromX, reducedMotion, tx]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }],
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
  );
}