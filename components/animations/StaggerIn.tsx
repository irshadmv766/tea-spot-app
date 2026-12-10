import type { ReactNode } from "react";
import Animated, { FadeInDown } from "react-native-reanimated";

type Props = {
  index: number;
  animate?: boolean;
  children: ReactNode;
};

export function StaggerIn({ index, animate = true, children }: Props) {
  if (!animate) {
    return <>{children}</>;
  }
  return (
    <Animated.View
      entering={FadeInDown.delay(index * 70).springify().damping(18)}
    >
      {children}
    </Animated.View>
  );
}