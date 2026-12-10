import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "../../lib/theme";

type Props = {
  onAddEntry: () => void;
};

export function ReportsEmptyState({ onAddEntry }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconCircle}>
        <MaterialCommunityIcons
          name="chart-line"
          size={32}
          color={colors.textSecondary}
        />
      </View>
      <Text style={styles.title}>No entries for this period</Text>
      <Text style={styles.subtitle}>
        Add sales and expenses to see your reports.
      </Text>
      <Pressable style={styles.btn} onPress={onAddEntry}>
        <MaterialCommunityIcons
          name="plus"
          size={18}
          color={colors.onPrimary}
        />
        <Text style={styles.btnText}>Add entry</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    paddingVertical: 36,
    paddingHorizontal: 20,
    gap: 8,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: 8,
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
    marginTop: 4,
  },
  btnText: {
    color: colors.onPrimary,
    fontSize: 15,
    fontWeight: "600",
  },
});