import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { colors, radius } from "../../lib/theme";

function ShimmerBlock({
  style,
  pulse,
}: {
  style: object;
  pulse: { value: number };
}) {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 0.45 + pulse.value * 0.35,
  }));
  return <Animated.View style={[styles.block, style, animatedStyle]} />;
}

export function DashboardSkeleton() {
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
      <ShimmerBlock pulse={pulse} style={styles.hero} />
      <View style={styles.pairRow}>
        <ShimmerBlock pulse={pulse} style={styles.halfCard} />
        <ShimmerBlock pulse={pulse} style={styles.halfCard} />
      </View>
      <View style={styles.pairRow}>
        <ShimmerBlock pulse={pulse} style={styles.tallCard} />
        <ShimmerBlock pulse={pulse} style={styles.tallCard} />
      </View>
      <ShimmerBlock pulse={pulse} style={styles.wideCard} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 8, gap: 12 },
  block: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
  },
  hero: { height: 96, borderRadius: radius.hero, marginBottom: 2 },
  pairRow: { flexDirection: "row", gap: 12 },
  halfCard: { flex: 1, height: 140 },
  tallCard: { flex: 1, height: 140 },
  wideCard: { height: 120, marginTop: 6 },
});