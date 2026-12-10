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
  amplitude?: number;
};

export function FloatLoop({ children, style, amplitude = 4 }: Props) {
  const reducedMotion = useReducedMotion();
  const ty = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    ty.value = withRepeat(
      withTiming(-amplitude, {
        duration: 2200,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true
    );
    return () => cancelAnimation(ty);
  }, [amplitude, reducedMotion, ty]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: ty.value }],
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
  );
}