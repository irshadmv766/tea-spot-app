import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { colors } from "../../lib/theme";

function ShimmerBlock({
  style,
  pulse,
}: {
  style: object;
  pulse: { value: number };
}) {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 0.4 + pulse.value * 0.35,
  }));
  return (
    <Animated.View
      style={[
        {
          backgroundColor: colors.surfaceMuted,
          borderRadius: 18,
        },
        style,
        animatedStyle,
      ]}
    />
  );
}

export function ReportsSkeleton() {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
  }, [pulse]);

  return (
    <View style={styles.wrap}>
      <ShimmerBlock pulse={pulse} style={styles.summary} />
      <ShimmerBlock pulse={pulse} style={styles.category} />
      <ShimmerBlock pulse={pulse} style={styles.payment} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  summary: { height: 168 },
  category: { height: 220 },
  payment: { height: 120 },
});