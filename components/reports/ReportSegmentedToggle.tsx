import { useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { entryAccent } from "../../lib/entry-ui";
import { colors } from "../../lib/theme";

export type CategorySide = "expense" | "income";

type Props = {
  value: CategorySide;
  onChange: (value: CategorySide) => void;
};

export function ReportSegmentedToggle({ value, onChange }: Props) {
  const reducedMotion = useReducedMotion();
  const [segmentWidth, setSegmentWidth] = useState(0);
  const indicatorX = useSharedValue(value === "expense" ? 0 : 1);

  useEffect(() => {
    const target = value === "expense" ? 0 : 1;
    if (segmentWidth > 0) {
      indicatorX.value = reducedMotion
        ? target * segmentWidth
        : withSpring(target * segmentWidth, { damping: 20, stiffness: 240 });
    }
  }, [value, indicatorX, segmentWidth, reducedMotion]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  function onLayout(e: LayoutChangeEvent) {
    const w = (e.nativeEvent.layout.width - 4) / 2;
    setSegmentWidth(w);
    indicatorX.value = (value === "expense" ? 0 : 1) * w;
  }

  return (
    <View style={styles.track} onLayout={onLayout}>
      {segmentWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.indicator, { width: segmentWidth }, indicatorStyle]}
        />
      ) : null}
      <Pressable
        style={styles.segment}
        onPress={() => onChange("expense")}
        accessibilityRole="button"
        accessibilityState={{ selected: value === "expense" }}
      >
        <Text
          style={[
            styles.label,
            value === "expense" && { color: entryAccent.expense.text },
          ]}
        >
          Expense
        </Text>
      </Pressable>
      <Pressable
        style={styles.segment}
        onPress={() => onChange("income")}
        accessibilityRole="button"
        accessibilityState={{ selected: value === "income" }}
      >
        <Text
          style={[
            styles.label,
            value === "income" && { color: entryAccent.income.text },
          ]}
        >
          Income
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    backgroundColor: colors.surfaceMuted,
    borderRadius: 10,
    padding: 2,
    minWidth: 148,
  },
  indicator: {
    position: "absolute",
    top: 2,
    left: 2,
    bottom: 2,
    borderRadius: 8,
    backgroundColor: colors.card,
  },
  segment: {
    flex: 1,
    paddingVertical: 6,
    alignItems: "center",
    zIndex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
});