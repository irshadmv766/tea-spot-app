import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { entryAccent } from "../../lib/entry-ui";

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
          color="#6B7078"
        />
      </View>
      <Text style={styles.title}>No entries for this period</Text>
      <Text style={styles.subtitle}>
        Add sales and expenses to see your reports.
      </Text>
      <Pressable style={styles.btn} onPress={onAddEntry}>
        <MaterialCommunityIcons name="plus" size={18} color="#ffffff" />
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
    backgroundColor: "#E8EAED",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1a1a1a",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7078",
    textAlign: "center",
    marginBottom: 8,
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: entryAccent.income.solid,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
    marginTop: 4,
  },
  btnText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
  },
});