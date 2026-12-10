import type { ReactNode } from "react";
import { useReducedMotion } from "react-native-reanimated";
import Animated, { ZoomIn } from "react-native-reanimated";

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
    <Animated.View
      entering={ZoomIn.delay(delayMs).springify().damping(10)}
    >
      {children}
    </Animated.View>
  );
}