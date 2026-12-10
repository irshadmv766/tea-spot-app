import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeOutLeft,
  LinearTransition,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import {
  DashboardTransactionCard,
  dashboardTransactionRowRadius,
} from "../today/DashboardTransactionCard";
import { PressableScale } from "./PressableScale";
import { colors } from "../../lib/theme";
import type { DayTransactionRow } from "../../lib/types";

type Props = {
  item: DayTransactionRow;
  index: number;
  isNew?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onLongPress: () => void;
};

const ROW_RADIUS = dashboardTransactionRowRadius;

export function AnimatedTransactionRow({
  item,
  index,
  isNew,
  onEdit,
  onDelete,
  onLongPress,
}: Props) {
  const isExpense = item.kind === "expense";
  const flash = useSharedValue(isNew ? 1 : 0);

  useEffect(() => {
    if (!isNew) return;
    flash.value = 1;
    flash.value = withTiming(0, { duration: 1200 });
  }, [flash, isNew]);

  const bgStyle = useAnimatedStyle(() => {
    const base = colors.surface;
    const tint = isExpense ? colors.expenseMuted : colors.incomeMuted;
    return {
      backgroundColor: interpolateColor(flash.value, [0, 1], [base, tint]),
      borderRadius: ROW_RADIUS,
    };
  });

  const entering = isNew
    ? FadeInUp.duration(280)
    : FadeInDown.delay(Math.min(index, 8) * 40).duration(260);

  return (
    <Animated.View
      layout={LinearTransition.duration(260)}
      entering={entering}
      exiting={FadeOutLeft.duration(220)}
      style={styles.outer}
    >
      <ReanimatedSwipeable
        friction={2}
        rightThreshold={48}
        containerStyle={styles.swipeContainer}
        childrenContainerStyle={styles.swipeChild}
        renderRightActions={() => (
          <View style={styles.actions}>
            <PressableScale style={styles.editBtn} onPress={onEdit}>
              <MaterialCommunityIcons
                name="pencil"
                size={20}
                color={colors.onPrimary}
              />
              <Text style={styles.actionText}>Edit</Text>
            </PressableScale>
            <PressableScale style={styles.deleteBtn} onPress={onDelete}>
              <MaterialCommunityIcons
                name="trash-can"
                size={20}
                color={colors.onPrimary}
              />
              <Text style={styles.actionText}>Delete</Text>
            </PressableScale>
          </View>
        )}
      >
        <Animated.View style={bgStyle}>
          <DashboardTransactionCard item={item} onLongPress={onLongPress} />
        </Animated.View>
      </ReanimatedSwipeable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: { marginBottom: 10 },
  swipeContainer: {
    backgroundColor: "transparent",
    borderRadius: ROW_RADIUS,
    overflow: "hidden",
  },
  swipeChild: {
    backgroundColor: "transparent",
    borderRadius: ROW_RADIUS,
    overflow: "hidden",
  },
  actions: {
    flexDirection: "row",
    height: "100%",
    alignItems: "stretch",
    borderRadius: ROW_RADIUS,
    overflow: "hidden",
  },
  editBtn: {
    width: 72,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  deleteBtn: {
    width: 72,
    backgroundColor: colors.expense,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderTopRightRadius: ROW_RADIUS,
    borderBottomRightRadius: ROW_RADIUS,
  },
  actionText: {
    color: colors.onPrimary,
    fontSize: 11,
    fontWeight: "700",
  },
});