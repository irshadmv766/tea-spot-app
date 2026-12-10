import { type ReactNode } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  FadeIn,
  useReducedMotion,
} from "react-native-reanimated";

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  delayMs?: number;
};

export function FadeInRows({ children, style, delayMs = 500 }: Props) {
  const reducedMotion = useReducedMotion();
  if (reducedMotion) {
    return <Animated.View style={style}>{children}</Animated.View>;
  }
  return (
    <Animated.View
      entering={FadeIn.delay(delayMs).duration(350)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}