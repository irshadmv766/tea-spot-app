import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { colors } from "../../lib/theme";

export function EmptyDayIllustration() {
  const reducedMotion = useReducedMotion();
  const ty = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    ty.value = withRepeat(
      withTiming(-6, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    return () => cancelAnimation(ty);
  }, [reducedMotion, ty]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: ty.value }],
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={floatStyle}>
        <MaterialCommunityIcons
          name="receipt-text-outline"
          size={56}
          color={colors.border}
        />
      </Animated.View>
      <Text style={styles.text}>No transactions yet</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    marginVertical: 24,
    gap: 12,
  },
  text: {
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: 15,
  },
});