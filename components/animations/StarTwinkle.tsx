import { useEffect, type ReactNode } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  delayMs?: number;
};

export function StarTwinkle({ children, style, delayMs = 900 }: Props) {
  const reducedMotion = useReducedMotion();
  const rot = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    rot.value = withDelay(
      delayMs,
      withSequence(
        withTiming(18, { duration: 160 }),
        withTiming(0, { duration: 200 })
      )
    );
  }, [delayMs, reducedMotion, rot]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rot.value}deg` }],
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
  );
}