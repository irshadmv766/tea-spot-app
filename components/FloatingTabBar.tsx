import { MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors, radius } from "../lib/theme";

export type TabBarKey = "today" | "add" | "report";

type TabDef = {
  key: TabBarKey;
  label: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  iconActive: ComponentProps<typeof MaterialCommunityIcons>["name"];
};

const TABS: TabDef[] = [
  {
    key: "today",
    label: "Today",
    icon: "home-outline",
    iconActive: "home",
  },
  {
    key: "add",
    label: "Add",
    icon: "plus-circle-outline",
    iconActive: "plus-circle",
  },
  {
    key: "report",
    label: "Reports",
    icon: "chart-bar",
    iconActive: "chart-bar",
  },
];

type Props = {
  active: TabBarKey | null;
  bottomInset: number;
  onPress: (key: TabBarKey) => void;
};

export function FloatingTabBar({ active, bottomInset, onPress }: Props) {
  const [barWidth, setBarWidth] = useState(0);
  const highlightX = useRef(new Animated.Value(0)).current;
  const activeIndex = active ? TABS.findIndex((t) => t.key === active) : -1;
  const tabWidth = barWidth > 0 ? barWidth / TABS.length : 0;

  useEffect(() => {
    if (activeIndex < 0 || tabWidth <= 0) return;
    Animated.spring(highlightX, {
      toValue: activeIndex * tabWidth,
      useNativeDriver: true,
      friction: 9,
      tension: 80,
    }).start();
  }, [activeIndex, highlightX, tabWidth]);

  const shell = (
    <View
      style={styles.inner}
      onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
    >
      {activeIndex >= 0 && tabWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.highlight,
            {
              width: tabWidth - 8,
              marginLeft: 4,
              transform: [{ translateX: highlightX }],
            },
          ]}
        />
      ) : null}
      {TABS.map((item) => {
        const isActive = active === item.key;
        return (
          <Pressable
            key={item.key}
            style={styles.tab}
            onPress={() => onPress(item.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >
            <MaterialCommunityIcons
              name={isActive ? item.iconActive : item.icon}
              size={22}
              color={isActive ? colors.primary : colors.textSecondary}
            />
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View
      style={[
        styles.wrap,
        { marginBottom: Math.max(bottomInset, 8) + 16 },
      ]}
      pointerEvents="box-none"
    >
      {Platform.OS === "web" ? (
        <View style={[styles.bar, styles.barFallback]}>{shell}</View>
      ) : (
        <BlurView intensity={48} tint="light" style={styles.bar}>
          <View style={styles.barOverlay}>{shell}</View>
        </BlurView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 0,
  },
  bar: {
    borderRadius: radius.pill,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.85)",
    shadowColor: "#101828",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 12,
  },
  barFallback: {
    backgroundColor: "rgba(255,255,255,0.92)",
  },
  barOverlay: {
    backgroundColor: "rgba(255,255,255,0.55)",
  },
  inner: {
    flexDirection: "row",
    paddingVertical: 6,
    paddingHorizontal: 4,
    minHeight: 64,
    alignItems: "stretch",
  },
  highlight: {
    position: "absolute",
    top: 6,
    bottom: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.tabActiveBg,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    minHeight: 44,
    paddingVertical: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  labelActive: {
    color: colors.primary,
  },
});