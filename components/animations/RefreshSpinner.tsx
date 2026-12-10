import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

type Props = {
  refreshing: boolean;
};

export function RefreshSpinner({ refreshing }: Props) {
  const spin = useSharedValue(0);

  useEffect(() => {
    if (!refreshing) {
      cancelAnimation(spin);
      spin.value = 0;
      return;
    }
    spin.value = withRepeat(
      withTiming(360, { duration: 900, easing: Easing.linear }),
      -1,
      false
    );
    return () => cancelAnimation(spin);
  }, [refreshing, spin]);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }));

  if (!refreshing) return null;

  return (
    <View style={styles.wrap}>
      <Animated.View style={style}>
        <Image
          source={require("../../assets/header-icon.png")}
          style={styles.icon}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    paddingVertical: 12,
  },
  icon: {
    width: 28,
    height: 28,
    borderRadius: 8,
  },
});