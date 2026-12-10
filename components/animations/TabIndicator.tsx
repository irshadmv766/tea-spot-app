import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { colors, radius } from "../../lib/theme";

type Props = {
  activeIndex: number;
  tabWidth: number;
};

export function TabIndicator({ activeIndex, tabWidth }: Props) {
  const x = useSharedValue(0);

  useEffect(() => {
    if (activeIndex < 0 || tabWidth <= 0) return;
    x.value = withSpring(activeIndex * tabWidth, {
      damping: 18,
      stiffness: 200,
    });
  }, [activeIndex, tabWidth, x]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));

  if (activeIndex < 0 || tabWidth <= 0) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.highlight,
        { width: tabWidth - 8, marginLeft: 4 },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  highlight: {
    position: "absolute",
    top: 6,
    bottom: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.tabActiveBg,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
});