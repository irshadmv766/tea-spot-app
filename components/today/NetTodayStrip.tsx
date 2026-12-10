import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { netHero, radius } from "../../lib/theme";
import { AnimatedNumber } from "../animations/AnimatedNumber";
import { PopIn } from "../animations/PopIn";
import { PressableScale } from "../animations/PressableScale";
import { StarTwinkle } from "../animations/StarTwinkle";
import { Sway } from "../animations/Sway";

const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);

type Props = {
  label: string;
  net: number;
  badgeText: string;
  setupFocus: boolean;
  expenseOut: number;
  playEntrance?: boolean;
  numberDelay?: number;
};

export function NetTodayStrip({
  label,
  net,
  badgeText,
  setupFocus,
  expenseOut,
  playEntrance = true,
  numberDelay = 0,
}: Props) {
  const heroTheme = setupFocus
    ? netHero.setup
    : net < 0
      ? netHero.negative
      : net > 0
        ? netHero.positive
        : netHero.balanced;

  const baseGradient = setupFocus
    ? netHero.setup.gradient
    : net > 0
      ? netHero.positive.gradient
      : net === 0
        ? netHero.balanced.gradient
        : netHero.positive.gradient;

  const negBlend = useSharedValue(net < 0 && !setupFocus ? 1 : 0);

  useEffect(() => {
    negBlend.value = withTiming(net < 0 && !setupFocus ? 1 : 0, {
      duration: 400,
    });
  }, [net, setupFocus, negBlend]);

  const baseOpacity = useAnimatedStyle(() => ({
    opacity: setupFocus ? 1 : 1 - negBlend.value,
  }));
  const negOpacity = useAnimatedStyle(() => ({
    opacity: negBlend.value,
  }));

  const displayValue = setupFocus ? expenseOut : net;

  return (
    <PressableScale style={styles.stripPress}>
      <View style={styles.strip}>
        <AnimatedGradient
          colors={[...baseGradient]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[StyleSheet.absoluteFill, baseOpacity]}
        />
        {!setupFocus && net < 0 ? (
          <AnimatedGradient
            colors={[...netHero.negative.gradient]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={[StyleSheet.absoluteFill, negOpacity]}
          />
        ) : null}

        <View style={styles.decorLeaf}>
          <Sway>
            <MaterialCommunityIcons
              name="leaf"
              size={56}
              color="rgba(255,255,255,0.12)"
            />
          </Sway>
        </View>

        <View style={styles.mainRow}>
          <View style={styles.left}>
            <MaterialCommunityIcons
              name="wallet-outline"
              size={28}
              color="#ffffff"
              style={styles.wallet}
            />
            <View style={styles.amountBlock}>
              <Text style={[styles.label, { color: heroTheme.label }]}>
                {label}
              </Text>
              <AnimatedNumber
                value={displayValue}
                showSign={!setupFocus}
                duration={800}
                delay={numberDelay}
                style={[styles.amount, { color: heroTheme.amount }]}
              />
            </View>
          </View>

          <PopIn delayMs={playEntrance ? 900 : 0} enabled={playEntrance}>
            <View style={[styles.badge, { backgroundColor: heroTheme.badgeBg }]}>
              <StarTwinkle delayMs={playEntrance ? 900 : 0}>
                <MaterialCommunityIcons
                  name="star-four-points-outline"
                  size={14}
                  color={heroTheme.badgeText}
                />
              </StarTwinkle>
              <Text style={[styles.badgeText, { color: heroTheme.badgeText }]}>
                {badgeText}
              </Text>
            </View>
          </PopIn>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  stripPress: {
    borderRadius: radius.hero,
    marginBottom: 14,
    overflow: "hidden",
  },
  strip: {
    borderRadius: radius.hero,
    paddingHorizontal: 18,
    paddingVertical: 18,
    overflow: "hidden",
    minHeight: 88,
    justifyContent: "center",
  },
  decorLeaf: {
    position: "absolute",
    right: -6,
    bottom: -10,
    transform: [{ rotate: "-24deg" }],
  },
  mainRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    flexShrink: 1,
  },
  wallet: {
    opacity: 0.95,
  },
  amountBlock: {
    flexShrink: 1,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  amount: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    maxWidth: "42%",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    flexShrink: 1,
  },
});