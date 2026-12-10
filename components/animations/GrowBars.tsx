import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { radius } from "../../lib/theme";

const BAR_HEIGHTS = [14, 22, 18, 26, 16];
const BAR_WIDTH = 5;
const GAP = 3;

export function GrowBars({ color }: { color: string }) {
  return (
    <View style={styles.wrap}>
      {BAR_HEIGHTS.map((h, i) => (
        <Bar key={i} index={i} fullHeight={h} color={color} />
      ))}
    </View>
  );
}

function Bar({
  index,
  fullHeight,
  color,
}: {
  index: number;
  fullHeight: number;
  color: string;
}) {
  const reducedMotion = useReducedMotion();
  const height = useSharedValue(reducedMotion ? fullHeight : 0);

  useEffect(() => {
    if (reducedMotion) {
      height.value = fullHeight;
      return;
    }
    height.value = 0;
    height.value = withDelay(
      index * 90,
      withTiming(fullHeight, {
        duration: 320,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [fullHeight, height, index, reducedMotion]);

  const style = useAnimatedStyle(() => ({
    height: height.value,
  }));

  return (
    <Animated.View
      style={[
        styles.bar,
        { backgroundColor: color, marginRight: GAP },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 26,
  },
  bar: {
    width: BAR_WIDTH,
    borderRadius: radius.sm / 2,
  },
});