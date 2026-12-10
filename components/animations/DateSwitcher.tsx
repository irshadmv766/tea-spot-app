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
  /** `header` = share row with logo/settings; `block` = full-width centered row */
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

  return (
    <View style={[styles.row, layout === "block" && styles.rowBlock]}>
      <Pressable onPress={onPrev} hitSlop={8} style={styles.chevron}>
        <MaterialCommunityIcons
          name="chevron-left"
          size={22}
          color={colors.textSecondary}
        />
      </Pressable>
      <View style={styles.labelSlot}>
        <Animated.Text
          key={label}
          entering={entering}
          exiting={exiting}
          style={styles.dateText}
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
          color={canGoNext ? colors.textSecondary : colors.border}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  chevron: { padding: 2 },
  rowBlock: {
    flex: undefined,
    width: "100%",
    alignSelf: "center",
  },
  labelSlot: {
    flex: 1,
    minWidth: 120,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  dateText: {
    position: "absolute",
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
  },
});