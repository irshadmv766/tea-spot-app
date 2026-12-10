import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient as SvgGradient, Path, Stop } from "react-native-svg";

import { colors } from "../../lib/theme";

/** Warm dashboard background: gradients, corner blob, leaf, bottom wave */
export function AppScreenBackdrop() {
  return (
    <View style={styles.root} pointerEvents="none">
      <LinearGradient
        colors={[colors.background, colors.backgroundAlt, colors.background]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["#F7E3CB", "transparent"]}
        start={{ x: 1, y: 0 }}
        end={{ x: 0.4, y: 0.55 }}
        style={styles.glowTopRight}
      />
      <LinearGradient
        colors={["#F6E4CF", "transparent"]}
        start={{ x: 0, y: 1 }}
        end={{ x: 0.6, y: 0.4 }}
        style={styles.glowBottomLeft}
      />
      <View style={styles.cornerBlob} />
      <Svg width={120} height={110} style={styles.leaf} viewBox="0 0 120 110">
        <Path
          d="M30 20 C60 5 95 25 92 60 C70 62 38 50 30 20 Z"
          fill="#C9B79A"
          opacity={0.75}
        />
        <Path
          d="M30 20 C55 35 75 48 92 60"
          stroke="#A8936F"
          strokeWidth={1.5}
          fill="none"
          opacity={0.7}
        />
        <Path
          d="M78 58 C95 50 112 62 108 86 C94 86 80 76 78 58 Z"
          fill="#B9A988"
          opacity={0.6}
        />
        <Path
          d="M70 64 C78 82 84 96 86 108"
          stroke="#A8936F"
          strokeWidth={2}
          fill="none"
          opacity={0.6}
        />
      </Svg>
      <Svg
        width="100%"
        height={170}
        style={styles.bottomWave}
        viewBox="0 0 430 170"
        preserveAspectRatio="none"
      >
        <Defs>
          <SvgGradient id="bw" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F6E1C8" stopOpacity={0.9} />
            <Stop offset="1" stopColor="#F3D9BB" />
          </SvgGradient>
        </Defs>
        <Path
          d="M0 40 C90 10 170 60 260 40 C330 24 380 0 430 10 V170 H0 Z"
          fill="url(#bw)"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#EFE6DA",
    overflow: "hidden",
  },
  glowTopRight: {
    position: "absolute",
    top: 0,
    right: 0,
    width: "85%",
    height: "38%",
  },
  glowBottomLeft: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: "75%",
    height: "42%",
  },
  cornerBlob: {
    position: "absolute",
    top: -40,
    right: -40,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "#F5DFC4",
    opacity: 0.7,
  },
  leaf: {
    position: "absolute",
    top: -6,
    right: 40,
    opacity: 0.9,
  },
  bottomWave: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
});