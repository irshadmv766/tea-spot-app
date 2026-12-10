import { Image } from "expo-image";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect, useRef, useState } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";

import { useSplash } from "../lib/splash/SplashContext";
import { useThemeColors } from "../lib/useThemeColors";

const SPLASH_BG = "#FBF6EE";
const LOGO_SIZE = 160;
const HEADER_LOGO_SIZE = 40;
const RING_RADIUS = 92;
const RING_VIEW_SIZE = LOGO_SIZE + 40;
const RING_STROKE = 3;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const MIN_HOLD_MS = 1400;
const MAX_HOLD_MS = 3000;
const EXIT_MS = 500;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

const STEAM_PATHS = [
  "M-6 0 q-4 -6 0 -11 q4 -5 0 -10",
  "M0 0 q-4 -6 0 -11 q4 -5 0 -10",
  "M6 0 q-4 -6 0 -11 q4 -5 0 -10",
] as const;

type Props = {
  onUnmount: () => void;
};

function SteamPath({
  d,
  opacity,
  translateY,
}: {
  d: string;
  opacity: SharedValue<number>;
  translateY: SharedValue<number>;
}) {
  const animatedProps = useAnimatedProps(() => ({
    opacity: opacity.value * 0.6,
    translateY: translateY.value,
  }));

  return (
    <Svg width={16} height={26} viewBox="-8 -22 16 26">
      <AnimatedPath
        d={d}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2}
        strokeLinecap="round"
        animatedProps={animatedProps}
      />
    </Svg>
  );
}

export function AnimatedSplash({ onUnmount }: Props) {
  const theme = useThemeColors();
  const reducedMotion = useReducedMotion();
  const {
    initialDataReady,
    measureHeaderLogo,
    onSplashExitStart,
    onSplashFinished,
  } = useSplash();

  const { width: screenW, height: screenH } = Dimensions.get("window");
  const centerX = screenW / 2;
  const centerY = screenH / 2;

  const nativeHiddenRef = useRef(false);
  const exitingRef = useRef(false);
  const startedRef = useRef(false);
  const startMsRef = useRef(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [overlayReady, setOverlayReady] = useState(false);

  const bgOpacity = useSharedValue(1);
  const logoScale = useSharedValue(1);
  const logoTranslateX = useSharedValue(0);
  const logoTranslateY = useSharedValue(0);
  const ringOpacity = useSharedValue(1);
  const ringProgress = useSharedValue(0);
  const decorOpacity = useSharedValue(1);
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(8);
  const taglineOpacity = useSharedValue(0);
  const taglineTranslateY = useSharedValue(8);

  const steam0 = useSharedValue(0);
  const steam1 = useSharedValue(0);
  const steam2 = useSharedValue(0);
  const steamY0 = useSharedValue(0);
  const steamY1 = useSharedValue(0);
  const steamY2 = useSharedValue(0);

  const sparkle0 = useSharedValue(0);
  const sparkle1 = useSharedValue(0);

  const ringAnimatedProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_CIRCUMFERENCE * (1 - ringProgress.value),
  }));

  const hideNativeOnce = () => {
    if (nativeHiddenRef.current) return;
    nativeHiddenRef.current = true;
    SplashScreen.hideAsync().catch(() => {});
  };

  const finishSplash = () => {
    onSplashFinished();
    onUnmount();
  };

  const clearExitTimers = () => {
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
    if (maxTimerRef.current) {
      clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
  };

  const startExit = async () => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    clearExitTimers();
    onSplashExitStart();

    decorOpacity.value = withTiming(0, { duration: 150 });
    titleOpacity.value = withTiming(0, { duration: 150 });
    taglineOpacity.value = withTiming(0, { duration: 150 });

    if (reducedMotion) {
      bgOpacity.value = withTiming(0, { duration: 280 }, (done) => {
        if (done) runOnJS(finishSplash)();
      });
      return;
    }

    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
    const target = await measureHeaderLogo();
    const targetCenterX = target
      ? target.x + target.width / 2
      : 16 + 21.5;
    const targetCenterY = target
      ? target.y + target.height / 2
      : 48;
    const scaleTo = HEADER_LOGO_SIZE / LOGO_SIZE;

    const dx = targetCenterX - centerX;
    const dy = targetCenterY - centerY;

    const ease = Easing.inOut(Easing.cubic);
    const exitCfg = { duration: EXIT_MS, easing: ease };

    logoTranslateX.value = withTiming(dx, exitCfg);
    logoTranslateY.value = withTiming(dy, exitCfg);
    logoScale.value = withTiming(scaleTo, exitCfg);
    ringOpacity.value = withTiming(0, exitCfg);
    bgOpacity.value = withTiming(0, exitCfg, (done) => {
      if (done) runOnJS(finishSplash)();
    });
  };

  const tryStartExit = () => {
    const elapsed = Date.now() - startMsRef.current;
    if (elapsed < MIN_HOLD_MS) return false;
    if (!initialDataReady && elapsed < MAX_HOLD_MS) return false;
    void startExit();
    return true;
  };

  const onOverlayLayout = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        hideNativeOnce();
        setOverlayReady(true);
      });
    });
  }, []);

  useEffect(() => {
    if (!overlayReady || startedRef.current) return;
    startedRef.current = true;
    startMsRef.current = Date.now();

    if (reducedMotion) {
      titleOpacity.value = withDelay(120, withTiming(1, { duration: 280 }));
      titleTranslateY.value = withDelay(120, withTiming(0, { duration: 280 }));
      taglineOpacity.value = withDelay(220, withTiming(1, { duration: 280 }));
      taglineTranslateY.value = withDelay(220, withTiming(0, { duration: 280 }));
      maxTimerRef.current = setTimeout(() => void startExit(), 600);
      return () => clearExitTimers();
    }

    logoScale.value = withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) });

    ringProgress.value = withDelay(
      200,
      withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) })
    );

    const steamAnim = (
      opacity: SharedValue<number>,
      y: SharedValue<number>,
      delay: number
    ) => {
      opacity.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(0.6, { duration: 360, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 840, easing: Easing.in(Easing.quad) })
          ),
          -1,
          false
        )
      );
      y.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(0, { duration: 0 }),
            withTiming(-24, { duration: 1200, easing: Easing.out(Easing.quad) })
          ),
          -1,
          false
        )
      );
    };

    steamAnim(steam0, steamY0, 300);
    steamAnim(steam1, steamY1, 550);
    steamAnim(steam2, steamY2, 800);

    sparkle0.value = withDelay(
      500,
      withSequence(
        withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 420, easing: Easing.in(Easing.quad) })
      )
    );
    sparkle1.value = withDelay(
      650,
      withSequence(
        withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 420, easing: Easing.in(Easing.quad) })
      )
    );

    titleOpacity.value = withDelay(700, withTiming(1, { duration: 400 }));
    titleTranslateY.value = withDelay(700, withTiming(0, { duration: 400 }));
    taglineOpacity.value = withDelay(820, withTiming(1, { duration: 400 }));
    taglineTranslateY.value = withDelay(820, withTiming(0, { duration: 400 }));

    const tick = setInterval(() => {
      if (tryStartExit()) clearInterval(tick);
    }, 80);
    tickRef.current = tick;

    maxTimerRef.current = setTimeout(() => {
      if (tickRef.current) clearInterval(tickRef.current);
      void startExit();
    }, MAX_HOLD_MS);

    return () => clearExitTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animation bootstrapped when overlay is ready
  }, [overlayReady, reducedMotion]);

  useEffect(() => {
    if (!overlayReady || !initialDataReady) return;
    if (exitingRef.current) return;
    tryStartExit();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hold/exit driven by timers + data flag
  }, [initialDataReady, overlayReady]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: bgOpacity.value,
  }));

  const logoClusterStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: logoTranslateX.value },
      { translateY: logoTranslateY.value },
      { scale: logoScale.value },
    ],
  }));

  const ringWrapStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
  }));

  const decorStyle = useAnimatedStyle(() => ({ opacity: decorOpacity.value }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineTranslateY.value }],
  }));

  const sparkleStyle0 = useAnimatedStyle(() => ({
    opacity: sparkle0.value,
    transform: [{ scale: sparkle0.value * 1.2 }],
  }));
  const sparkleStyle1 = useAnimatedStyle(() => ({
    opacity: sparkle1.value,
    transform: [{ scale: sparkle1.value * 1.2 }],
  }));

  const steamShared = [
    [steam0, steamY0],
    [steam1, steamY1],
    [steam2, steamY2],
  ] as const;

  return (
    <Animated.View
      pointerEvents="auto"
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: SPLASH_BG },
        overlayStyle,
      ]}
      onLayout={onOverlayLayout}
    >
      <View
        style={[
          styles.centerStage,
          { left: centerX - LOGO_SIZE / 2, top: centerY - LOGO_SIZE / 2 },
        ]}
      >
        <Animated.View style={[styles.logoCluster, logoClusterStyle]}>
          <Animated.View
            style={[
              styles.ringWrap,
              {
                width: RING_VIEW_SIZE,
                height: RING_VIEW_SIZE,
                left: (LOGO_SIZE - RING_VIEW_SIZE) / 2,
                top: (LOGO_SIZE - RING_VIEW_SIZE) / 2,
              },
              ringWrapStyle,
            ]}
          >
            <Svg
              width={RING_VIEW_SIZE}
              height={RING_VIEW_SIZE}
              viewBox={`0 0 ${RING_VIEW_SIZE} ${RING_VIEW_SIZE}`}
            >
              <AnimatedCircle
                cx={RING_VIEW_SIZE / 2}
                cy={RING_VIEW_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                stroke={theme.accent}
                strokeWidth={RING_STROKE}
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                transform={`rotate(-90 ${RING_VIEW_SIZE / 2} ${RING_VIEW_SIZE / 2})`}
                animatedProps={ringAnimatedProps}
              />
            </Svg>
          </Animated.View>

          <Image
            source={require("../assets/logo.png")}
            style={styles.logo}
            contentFit="contain"
            accessibilityLabel="ചായപ്പുര പോട്ടൂർ"
          />

          {!reducedMotion ? (
            <Animated.View
              style={[
                styles.steamLayer,
                { left: LOGO_SIZE * 0.45 - 6, top: LOGO_SIZE * 0.05 },
                decorStyle,
              ]}
            >
              {STEAM_PATHS.map((d, i) => (
                <SteamPath
                  key={d}
                  d={d}
                  opacity={steamShared[i][0]}
                  translateY={steamShared[i][1]}
                />
              ))}
            </Animated.View>
          ) : null}

          {!reducedMotion ? (
            <Animated.View style={[styles.sparkleLayer, decorStyle]}>
              <Animated.Text
                style={[
                  styles.sparkle,
                  { fontSize: 14, left: LOGO_SIZE * 0.12, top: LOGO_SIZE * 0.42 },
                  sparkleStyle0,
                ]}
              >
                ✦
              </Animated.Text>
              <Animated.Text
                style={[
                  styles.sparkle,
                  { fontSize: 10, left: LOGO_SIZE * 0.22, top: LOGO_SIZE * 0.52 },
                  sparkleStyle1,
                ]}
              >
                ✦
              </Animated.Text>
            </Animated.View>
          ) : null}
        </Animated.View>
      </View>

      <Animated.Text
        style={[
          styles.title,
          { color: theme.textPrimary, top: centerY + LOGO_SIZE / 2 + 20 },
          titleStyle,
        ]}
      >
        Daily Expense
      </Animated.Text>
      <Animated.Text
        style={[
          styles.tagline,
          { color: theme.textSecondary, top: centerY + LOGO_SIZE / 2 + 48 },
          taglineStyle,
        ]}
      >
        Your shop&apos;s daily book
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  centerStage: {
    position: "absolute",
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  logoCluster: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  ringWrap: {
    position: "absolute",
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  steamLayer: {
    position: "absolute",
    flexDirection: "row",
    gap: 4,
  },
  sparkleLayer: {
    ...StyleSheet.absoluteFill,
  },
  sparkle: {
    position: "absolute",
    color: "#E8A317",
  },
  title: {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 20,
    fontWeight: "600",
  },
  tagline: {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 13,
  },
});