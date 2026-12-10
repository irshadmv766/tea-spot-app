import type { ReactNode } from "react";
import { useReducedMotion } from "react-native-reanimated";
import Animated, { FadeIn } from "react-native-reanimated";

type Props = {
  children: ReactNode;
  delayMs?: number;
  enabled?: boolean;
};

export function PopIn({ children, delayMs = 0, enabled = true }: Props) {
  const reducedMotion = useReducedMotion();
  if (!enabled || reducedMotion) {
    return <>{children}</>;
  }
  return (
    <Animated.View entering={FadeIn.delay(delayMs).duration(300)}>
      {children}
    </Animated.View>
  );
}