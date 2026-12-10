import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { formatMoney } from "../../lib/format";
import { colors, radius } from "../../lib/theme";

export type CategorySegment = {
  name: string;
  total: number;
  pct: number;
  color: string;
};

type Props = {
  segments: CategorySegment[];
  fillKey: string | number;
};

export function CategoryBar({ segments, fillKey }: Props) {
  const reducedMotion = useReducedMotion();
  const [barWidth, setBarWidth] = useState(0);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const progress = useSharedValue(reducedMotion ? 1 : 0);

  const cumulative = useMemo(() => {
    let acc = 0;
    return segments.map((s) => {
      const start = acc;
      acc += s.pct / 100;
      return { ...s, start, fraction: s.pct / 100 };
    });
  }, [segments]);

  useEffect(() => {
    setHighlighted(null);
    if (reducedMotion) {
      progress.value = 1;
      return;
    }
    progress.value = 0;
    progress.value = withTiming(1, {
      duration: 900,
      easing: Easing.out(Easing.cubic),
    });
  }, [fillKey, progress, reducedMotion, segments]);

  const highlightedItem = cumulative.find((s) => s.name === highlighted);

  return (
    <View>
      <View
        style={styles.bar}
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
      >
        {cumulative.map((item) => (
          <AnimatedSegment
            key={item.name}
            item={item}
            barWidth={barWidth}
            progress={progress}
            dimmed={highlighted !== null && highlighted !== item.name}
            onPress={() =>
              setHighlighted((h) => (h === item.name ? null : item.name))
            }
          />
        ))}
      </View>

      <Animated.View
        entering={
          reducedMotion ? undefined : FadeIn.delay(630).duration(300)
        }
        style={styles.legendRow}
      >
        {segments.slice(0, 3).map((item) => (
          <Pressable
            key={item.name}
            style={styles.legendItem}
            onPress={() =>
              setHighlighted((h) => (h === item.name ? null : item.name))
            }
          >
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: item.color,
                  opacity:
                    highlighted && highlighted !== item.name ? 0.35 : 1,
                },
              ]}
            />
            <Text
              style={[
                styles.legendText,
                highlighted && highlighted !== item.name && styles.legendDim,
              ]}
              numberOfLines={1}
            >
              {item.name}{" "}
              <Text style={styles.legendPct}>{item.pct}%</Text>
            </Text>
          </Pressable>
        ))}
      </Animated.View>

      {highlightedItem ? (
        <Text style={styles.highlightLabel}>
          {highlightedItem.name} · {formatMoney(highlightedItem.total)}
        </Text>
      ) : null}
    </View>
  );
}

function AnimatedSegment({
  item,
  barWidth,
  progress,
  dimmed,
  onPress,
}: {
  item: CategorySegment & { start: number; fraction: number };
  barWidth: number;
  progress: SharedValue<number>;
  dimmed: boolean;
  onPress: () => void;
}) {
  const style = useAnimatedStyle(() => {
    const p = progress.value;
    const fill = Math.max(0, Math.min(p - item.start, item.fraction));
    const w = barWidth > 0 ? fill * barWidth : 0;
    return { width: w > 0 ? Math.max(w, 3) : 0 };
  });

  return (
    <Pressable onPress={onPress} hitSlop={4}>
      <Animated.View
        style={[
          styles.segment,
          { backgroundColor: item.color, opacity: dimmed ? 0.3 : 1 },
          style,
        ]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    height: 10,
    borderRadius: radius.sm,
    overflow: "hidden",
    marginBottom: 12,
    backgroundColor: colors.surfaceMuted,
  },
  segment: {
    height: 10,
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    maxWidth: "48%",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
    flexShrink: 1,
  },
  legendDim: {
    opacity: 0.45,
  },
  legendPct: {
    fontWeight: "800",
    color: colors.text,
  },
  highlightLabel: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
  },
});