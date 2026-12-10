import { useEffect, type ReactNode } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  amplitudeDeg?: number;
  durationMs?: number;
};

export function Sway({
  children,
  style,
  amplitudeDeg = 3,
  durationMs = 2200,
}: Props) {
  const reducedMotion = useReducedMotion();
  const rotation = useSharedValue(-amplitudeDeg);

  useEffect(() => {
    if (reducedMotion) {
      rotation.value = 0;
      return;
    }
    rotation.value = withRepeat(
      withTiming(amplitudeDeg, {
        duration: durationMs / 2,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true
    );
    return () => {
      cancelAnimation(rotation);
    };
  }, [amplitudeDeg, durationMs, reducedMotion, rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
  );
}