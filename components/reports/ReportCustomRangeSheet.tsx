import { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { defaultCustomRangeYmd, shopTodayYmd } from "../../lib/dates";
import { colors, radius } from "../../lib/theme";
import { DateField } from "../ui/DateField";

type Props = {
  visible: boolean;
  fromYmd: string;
  toYmd: string;
  onClose: () => void;
  onApply: (fromYmd: string, toYmd: string) => void;
};

export function ReportCustomRangeSheet({
  visible,
  fromYmd,
  toYmd,
  onClose,
  onApply,
}: Props) {
  const insets = useSafeAreaInsets();
  const [draftFrom, setDraftFrom] = useState(fromYmd);
  const [draftTo, setDraftTo] = useState(toYmd);
  const todayYmd = shopTodayYmd();

  function open() {
    setDraftFrom(fromYmd);
    setDraftTo(toYmd);
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onShow={open}
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={styles.title}>Custom range</Text>
          <View style={styles.fields}>
            <DateField
              label="From"
              valueYmd={draftFrom}
              onChangeYmd={(ymd) => {
                setDraftFrom(ymd);
                if (ymd > draftTo) setDraftTo(ymd);
              }}
              maximumDate={draftTo}
            />
            <Text style={styles.dash}>–</Text>
            <DateField
              label="To"
              valueYmd={draftTo}
              onChangeYmd={(ymd) => {
                setDraftTo(ymd);
                if (ymd < draftFrom) setDraftFrom(ymd);
              }}
              minimumDate={draftFrom}
              maximumDate={todayYmd}
            />
          </View>
          <Pressable
            style={styles.apply}
            onPress={() => {
              const fallback = defaultCustomRangeYmd();
              onApply(
                draftFrom || fallback.fromYmd,
                draftTo || fallback.toYmd
              );
              onClose();
            }}
          >
            <Text style={styles.applyText}>Apply</Text>
          </Pressable>
          {Platform.OS === "ios" ? (
            <Pressable style={styles.cancel} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 16,
  },
  fields: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 16,
  },
  dash: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.textSecondary,
    paddingBottom: 14,
  },
  apply: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  applyText: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  cancel: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 10,
  },
  cancelText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});