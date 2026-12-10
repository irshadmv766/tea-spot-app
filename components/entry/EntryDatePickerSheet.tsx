import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { createElement, useEffect, useRef, type ChangeEvent } from "react";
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

import {
  dateToShopYmd,
  shopTodayYmd,
  ymdToDate,
} from "../../lib/dates";
import { colors, radius } from "../../lib/theme";

type Props = {
  visible: boolean;
  valueYmd: string;
  onClose: () => void;
  onChangeYmd: (ymd: string) => void;
};

function EntryDatePickerWeb({
  visible,
  valueYmd,
  onClose,
  onChangeYmd,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (visible) {
      const t = setTimeout(() => {
        const el = inputRef.current;
        if (!el) return;
        if (typeof el.showPicker === "function") el.showPicker();
        else el.click();
      }, 50);
      return () => clearTimeout(t);
    }
  }, [visible]);

  if (!visible) return null;

  const maxYmd = shopTodayYmd();

  return createElement("input", {
    ref: inputRef,
    type: "date",
    value: valueYmd,
    max: maxYmd,
    "aria-label": "Entry date",
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      if (next) onChangeYmd(next);
      onClose();
    },
    onBlur: onClose,
    style: {
      position: "absolute",
      opacity: 0,
      width: 1,
      height: 1,
      pointerEvents: "none",
    },
  });
}

export function EntryDatePickerSheet(props: Props) {
  if (Platform.OS === "web") {
    return <EntryDatePickerWeb {...props} />;
  }

  return <EntryDatePickerNative {...props} />;
}

function EntryDatePickerNative({
  visible,
  valueYmd,
  onClose,
  onChangeYmd,
}: Props) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState(() => ymdToDate(valueYmd));
  const maxDate = ymdToDate(shopTodayYmd());

  useEffect(() => {
    if (visible) setDraft(ymdToDate(valueYmd));
  }, [visible, valueYmd]);

  function commitYmd(ymd: string) {
    onChangeYmd(ymd);
    onClose();
  }

  function onAndroidChange(event: DateTimePickerEvent, date?: Date) {
    if (event.type === "dismissed") {
      onClose();
      return;
    }
    if (event.type === "set" && date) {
      commitYmd(dateToShopYmd(date));
    }
  }

  function onIosDone() {
    commitYmd(dateToShopYmd(draft));
  }

  if (Platform.OS === "android") {
    if (!visible) return null;
    return (
      <DateTimePicker
        value={ymdToDate(valueYmd)}
        mode="date"
        display="default"
        maximumDate={maxDate}
        onChange={onAndroidChange}
      />
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="overFullScreen"
      transparent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.sheetHeader}>
            <Pressable onPress={onClose} hitSlop={12}>
              <Text style={styles.cancelBtn}>Cancel</Text>
            </Pressable>
            <Text style={styles.sheetTitle}>Entry date</Text>
            <Pressable onPress={onIosDone} hitSlop={12}>
              <Text style={styles.doneBtn}>Done</Text>
            </Pressable>
          </View>
          <DateTimePicker
            value={draft}
            mode="date"
            display="spinner"
            maximumDate={maxDate}
            onChange={(_, date) => {
              if (date) setDraft(date);
            }}
            themeVariant="light"
            style={styles.iosPicker}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  cancelBtn: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  doneBtn: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: "700",
  },
  iosPicker: {
    alignSelf: "center",
  },
});