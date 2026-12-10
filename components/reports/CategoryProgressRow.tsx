import { useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { formatMoney } from "../../lib/format";
import { colors } from "../../lib/theme";

type Props = {
  name: string;
  amount: number;
  percent: number;
  color: string;
  fillFraction: number;
  index: number;
  animateKey: string | number;
  onPress?: () => void;
};

export function CategoryProgressRow({
  name,
  amount,
  percent,
  color,
  fillFraction,
  index,
  animateKey,
  onPress,
}: Props) {
  const reducedMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const progress = useSharedValue(reducedMotion ? fillFraction : 0);

  useEffect(() => {
    if (reducedMotion) {
      progress.value = fillFraction;
      return;
    }
    progress.value = 0;
    progress.value = withDelay(
      index * 60,
      withTiming(fillFraction, { duration: 520 })
    );
  }, [animateKey, fillFraction, index, reducedMotion, progress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: Math.max(0, trackWidth * progress.value),
  }));

  function onTrackLayout(e: LayoutChangeEvent) {
    setTrackWidth(e.nativeEvent.layout.width);
  }

  return (
    <Pressable style={styles.row} onPress={onPress} disabled={!onPress}>
      <View style={styles.top}>
        <View style={styles.left}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
        </View>
        <Text style={styles.amount}>
          {formatMoney(amount)}{" "}
          <Text style={styles.pct}>({percent}%)</Text>
        </Text>
      </View>
      <View style={styles.track} onLayout={onTrackLayout}>
        <Animated.View
          style={[styles.fill, { backgroundColor: color }, fillStyle]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { gap: 6, marginBottom: 12 },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  name: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
    flexShrink: 1,
  },
  amount: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  pct: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceMuted,
    overflow: "hidden",
  },
  fill: {
    height: 6,
    borderRadius: 3,
  },
});