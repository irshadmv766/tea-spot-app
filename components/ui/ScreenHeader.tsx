import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useSafeLayout } from "../../lib/safe-layout";
import { colors } from "../../lib/theme";

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
};

export function ScreenHeader({ title, subtitle, onBack }: Props) {
  const { top } = useSafeLayout();

  return (
    <View style={[styles.wrap, { paddingTop: top + 8 }]}>
      {onBack ? (
        <Pressable style={styles.backBtn} onPress={onBack} hitSlop={8}>
          <MaterialCommunityIcons
            name="chevron-left"
            size={22}
            color={colors.text}
          />
        </Pressable>
      ) : (
        <View style={styles.backPlaceholder} />
      )}
      <View style={styles.center}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.backPlaceholder} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    minHeight: 64,
  },
  backBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  backPlaceholder: { width: 32 },
  center: { flex: 1, alignItems: "center" },
  title: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.2,
    color: colors.text,
  },
  subtitle: { fontSize: 15, color: colors.textSecondary, marginTop: 2 },
});