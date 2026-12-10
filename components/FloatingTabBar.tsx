import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, type ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { TAB_FAB_OVERHANG, FLOATING_TAB_BAR_HEIGHT } from "../lib/safe-layout";
import { cardShadow, colors, radius, softShadow } from "../lib/theme";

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

const FAB_SIZE = 62;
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
        size={26}
        color={isActive ? colors.brown : colors.text}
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
          <Animated.View style={[styles.fabWrap, addIconStyle]}>
            <LinearGradient
              colors={["#7A3A14", "#5A2610", "#4A1F0C"]}
              locations={[0, 0.55, 1]}
              start={{ x: 0.35, y: 0.3 }}
              end={{ x: 1, y: 1 }}
              style={[styles.fab, addActive && styles.fabActive]}
            >
              <MaterialCommunityIcons
                name="plus"
                size={28}
                color={colors.onPrimary}
              />
            </LinearGradient>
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
        { marginBottom: Math.max(bottomInset, 8) + 14 },
      ]}
      pointerEvents="box-none"
    >
      <View style={styles.bar}>{shell}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 0,
    overflow: "visible",
  },
  bar: {
    borderRadius: radius.tabBar,
    overflow: "visible",
    backgroundColor: colors.card,
    height: BAR_HEIGHT,
    ...cardShadow,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
  },
  inner: {
    flexDirection: "row",
    height: BAR_HEIGHT,
    alignItems: "center",
    overflow: "visible",
  },
  sideTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    height: "100%",
    paddingHorizontal: 4,
  },
  centerCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 3,
    overflow: "visible",
    paddingBottom: 10,
  },
  fabPress: {
    marginTop: -TAB_FAB_OVERHANG,
  },
  fabWrap: {
    borderRadius: FAB_SIZE / 2,
    ...softShadow,
    shadowColor: "#4A1F0C",
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: FAB_RING,
    borderColor: colors.background,
  },
  fabActive: {
    opacity: 0.95,
  },
  centerLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  labelActive: {
    color: colors.brown,
    fontWeight: "700",
  },
  dotSlot: {
    height: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.orange,
  },
});