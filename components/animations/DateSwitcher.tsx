import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  FadeInLeft,
  FadeInRight,
  FadeOutLeft,
  FadeOutRight,
} from "react-native-reanimated";

import { colors } from "../../lib/theme";

type Props = {
  label: string;
  direction: "forward" | "back" | "none";
  onPrev: () => void;
  onNext: () => void;
  canGoNext: boolean;
  /** `header` = tight cluster centered in row; `block` = full-width centered row */
  layout?: "header" | "block";
};

export function DateSwitcher({
  label,
  direction,
  onPrev,
  onNext,
  canGoNext,
  layout = "header",
}: Props) {
  const entering =
    direction === "forward"
      ? FadeInRight.duration(280).springify()
      : direction === "back"
        ? FadeInLeft.duration(280).springify()
        : undefined;
  const exiting =
    direction === "forward"
      ? FadeOutLeft.duration(220)
      : direction === "back"
        ? FadeOutRight.duration(220)
        : undefined;

  const cluster = (
    <View style={styles.cluster}>
      <Pressable onPress={onPrev} hitSlop={8} style={styles.chevron}>
        <MaterialCommunityIcons
          name="chevron-left"
          size={22}
          color={colors.text}
        />
      </Pressable>
      <View style={styles.labelSlot}>
        <Animated.Text
          key={label}
          entering={entering}
          exiting={exiting}
          style={styles.dateText}
          numberOfLines={1}
        >
          {label}
        </Animated.Text>
      </View>
      <Pressable
        onPress={onNext}
        hitSlop={8}
        style={styles.chevron}
        disabled={!canGoNext}
      >
        <MaterialCommunityIcons
          name="chevron-right"
          size={22}
          color={canGoNext ? colors.text : colors.textMuted}
        />
      </Pressable>
    </View>
  );

  return (
    <View style={[styles.row, layout === "block" && styles.rowBlock]}>
      {cluster}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  rowBlock: {
    flex: undefined,
    width: "100%",
    alignSelf: "center",
  },
  cluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    maxWidth: "100%",
  },
  chevron: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  labelSlot: {
    flexShrink: 1,
    minWidth: 0,
    height: 28,
    justifyContent: "center",
    overflow: "hidden",
  },
  dateText: {
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.2,
    color: colors.text,
    textAlign: "center",
  },
});