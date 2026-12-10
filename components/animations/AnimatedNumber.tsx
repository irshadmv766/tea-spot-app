import { useEffect, useRef } from "react";
import { StyleSheet, TextInput, type StyleProp, type TextStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { formatIndianWorklet } from "./formatIndianWorklet";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

type Props = {
  value: number;
  prefix?: string;
  decimals?: number;
  showSign?: boolean;
  duration?: number;
  delay?: number;
  /** Prevents TextInput from stretching to full row width (e.g. cash flow chips). */
  inline?: boolean;
  style?: StyleProp<TextStyle>;
};

export function AnimatedNumber({
  value,
  prefix = "₹",
  decimals = 2,
  showSign = false,
  duration = 750,
  delay = 0,
  inline = false,
  style,
}: Props) {
  const reducedMotion = useReducedMotion();
  const animatedValue = useSharedValue(reducedMotion ? value : 0);
  const mounted = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      animatedValue.value = value;
      return;
    }
    const from = mounted.current ? animatedValue.value : 0;
    mounted.current = true;
    animatedValue.value = from;
    animatedValue.value = withDelay(
      delay,
      withTiming(value, {
        duration,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [value, delay, duration, reducedMotion, animatedValue]);

  const animatedProps = useAnimatedProps(() => {
    const text = formatIndianWorklet(
      animatedValue.value,
      prefix,
      decimals,
      showSign
    );
    return { text, defaultValue: text } as { text: string; defaultValue: string };
  });

  return (
    <AnimatedTextInput
      editable={false}
      underlineColorAndroid="transparent"
      animatedProps={animatedProps}
      style={[styles.input, inline && styles.inputInline, style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    padding: 0,
    margin: 0,
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  inputInline: {
    flexGrow: 0,
    flexShrink: 0,
    alignSelf: "center",
    minWidth: 0,
  },
});