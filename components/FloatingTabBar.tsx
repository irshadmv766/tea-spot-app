import { MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useEffect, type ComponentProps } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { TAB_FAB_OVERHANG, FLOATING_TAB_BAR_HEIGHT } from "../lib/safe-layout";
import { colors, radius } from "../lib/theme";

export type TabBarKey = "today" | "add" | "report";

type SideTabDef = {
  key: Exclude<TabBarKey, "add">;
  label: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  iconActive: ComponentProps<typeof MaterialCommunityIcons>["name"];
};

const SIDE_TABS: SideTabDef[] = [
  {
    key: "today",
    label: "Today",
    icon: "home-outline",
    iconActive: "home",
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

const FAB_SIZE = 58;
const FAB_RING = 5;
const BAR_HEIGHT = FLOATING_TAB_BAR_HEIGHT;

function TabIcon({
  isActive,
  item,
}: {
  isActive: boolean;
  item: SideTabDef;
}) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!isActive) {
      scale.value = 1;
      return;
    }
    scale.value = 0.82;
    scale.value = withSpring(1, { damping: 10, stiffness: 260 });
  }, [isActive, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={style}>
      <MaterialCommunityIcons
        name={isActive ? item.iconActive : item.icon}
        size={22}
        color={isActive ? colors.primary : colors.textSecondary}
      />
    </Animated.View>
  );
}

function SideTab({
  item,
  isActive,
  onPress,
}: {
  item: SideTabDef;
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={styles.sideTab}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
    >
      <TabIcon isActive={isActive} item={item} />
      <Text style={[styles.label, isActive && styles.labelActive]}>
        {item.label}
      </Text>
      <View style={styles.dotSlot}>
        {isActive ? (
          <Animated.View
            entering={ZoomIn.springify().damping(14)}
            style={styles.dot}
          />
        ) : null}
      </View>
    </Pressable>
  );
}

export function FloatingTabBar({ active, bottomInset, onPress }: Props) {
  const addRotation = useSharedValue(0);
  const fabScale = useSharedValue(1);
  const addActive = active === "add";

  const addIconStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${addRotation.value}deg` },
      { scale: fabScale.value },
    ],
  }));

  const handleAddPress = () => {
    addRotation.value = withSpring(addRotation.value + 90, {
      damping: 14,
      stiffness: 180,
    });
    fabScale.value = 0.92;
    fabScale.value = withSpring(1, { damping: 11, stiffness: 280 });
    onPress("add");
  };

  const shell = (
    <View style={styles.inner}>
      <SideTab
        item={SIDE_TABS[0]}
        isActive={active === "today"}
        onPress={() => onPress("today")}
      />

      <View style={styles.centerCol}>
        <Pressable
          onPress={handleAddPress}
          accessibilityRole="button"
          accessibilityLabel="Add transaction"
          accessibilityState={{ selected: addActive }}
          style={styles.fabPress}
        >
          <Animated.View
            style={[
              styles.fab,
              addActive && styles.fabActive,
              addIconStyle,
            ]}
          >
            <MaterialCommunityIcons
              name="plus"
              size={26}
              color={colors.onPrimary}
            />
          </Animated.View>
        </Pressable>
        <Text style={[styles.centerLabel, addActive && styles.labelActive]}>
          Add
        </Text>
      </View>

      <SideTab
        item={SIDE_TABS[1]}
        isActive={active === "report"}
        onPress={() => onPress("report")}
      />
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
    overflow: "visible",
  },
  bar: {
    borderRadius: radius.hero,
    overflow: "visible",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 12,
  },
  barFallback: {
    backgroundColor: colors.card,
  },
  barOverlay: {
    backgroundColor: colors.surface,
    borderRadius: radius.hero,
    overflow: "visible",
  },
  inner: {
    flexDirection: "row",
    height: BAR_HEIGHT,
    alignItems: "flex-end",
    paddingBottom: 10,
    overflow: "visible",
  },
  sideTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 3,
    paddingHorizontal: 4,
  },
  centerCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 3,
    overflow: "visible",
  },
  fabPress: {
    marginTop: -TAB_FAB_OVERHANG,
  },
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: FAB_RING,
    borderColor: colors.bg,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  fabActive: {
    backgroundColor: colors.primaryDark,
  },
  centerLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  labelActive: {
    color: colors.primary,
    fontWeight: "700",
  },
  dotSlot: {
    height: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.accent,
  },
});