import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { LayoutChangeEvent, StyleSheet, Text, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { colors } from "../../lib/theme";
import type { EntryKind } from "../../lib/types";
import { ScaleChip } from "./ScaleChip";

type Props = {
  kind: EntryKind;
  onKindChange: (kind: EntryKind) => void;
  disabled?: boolean;
  incomeText: string;
  expenseText: string;
};

export function KindSegmentedControl({
  kind,
  onKindChange,
  disabled,
  incomeText,
  expenseText,
}: Props) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(kind === "income" ? 0 : 1);
  const [segmentWidth, setSegmentWidth] = useState(0);
  const indicatorX = useSharedValue(0);

  useEffect(() => {
    const target = kind === "income" ? 0 : 1;
    progress.value = withTiming(target, { duration: 250 });
    if (segmentWidth > 0) {
      indicatorX.value = reducedMotion
        ? target * segmentWidth
        : withSpring(target * segmentWidth, { damping: 18, stiffness: 220 });
    }
  }, [kind, progress, indicatorX, segmentWidth, reducedMotion]);

  const incomeLabelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [incomeText, colors.textSecondary]
    ),
  }));

  const expenseLabelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [colors.textSecondary, expenseText]
    ),
  }));

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  function onLayout(e: LayoutChangeEvent) {
    const w = (e.nativeEvent.layout.width - 8) / 2;
    setSegmentWidth(w);
    const idx = kind === "income" ? 0 : 1;
    indicatorX.value = idx * w;
  }

  return (
    <View style={styles.track} onLayout={onLayout}>
      {segmentWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            { width: segmentWidth },
            indicatorStyle,
          ]}
        />
      ) : null}
      <ScaleChip
        style={styles.segment}
        onPress={() => !disabled && onKindChange("income")}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ selected: kind === "income" }}
      >
        <MaterialCommunityIcons
          name="arrow-bottom-left"
          size={18}
          color={kind === "income" ? incomeText : colors.textSecondary}
        />
        <Animated.Text style={[styles.segmentText, incomeLabelStyle]}>
          Income
        </Animated.Text>
      </ScaleChip>
      <ScaleChip
        style={styles.segment}
        onPress={() => !disabled && onKindChange("expense")}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ selected: kind === "expense" }}
      >
        <MaterialCommunityIcons
          name="arrow-top-right"
          size={18}
          color={kind === "expense" ? expenseText : colors.textSecondary}
        />
        <Animated.Text style={[styles.segmentText, expenseLabelStyle]}>
          Expense
        </Animated.Text>
      </ScaleChip>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    marginHorizontal: 20,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 14,
    padding: 4,
    marginBottom: 12,
  },
  indicator: {
    position: "absolute",
    top: 4,
    left: 4,
    bottom: 4,
    borderRadius: 11,
    backgroundColor: colors.card,
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  segment: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    zIndex: 1,
  },
  segmentText: {
    fontSize: 16,
    fontWeight: "600",
  },
});