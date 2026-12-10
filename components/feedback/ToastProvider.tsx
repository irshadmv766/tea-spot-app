import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../../lib/theme";

export type ToastTone = "income" | "expense" | "neutral";

type ToastPayload = {
  message: string;
  tone: ToastTone;
  onUndo?: () => void | Promise<void>;
};

type ToastApi = {
  show: (payload: ToastPayload) => void;
  dismiss: () => void;
};

const ToastContext = createContext<ToastApi | null>(null);

const SHOW_MS = 250;
const VISIBLE_MS = 2500;

type Props = { children: ReactNode };

export function ToastProvider({ children }: Props) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const translateY = useSharedValue(-24);
  const opacity = useSharedValue(0);

  const clearTimer = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const hide = useCallback(() => {
    clearTimer();
    translateY.value = withTiming(-28, { duration: SHOW_MS });
    opacity.value = withTiming(0, { duration: SHOW_MS }, (done) => {
      if (done) runOnJS(setToast)(null);
    });
  }, [clearTimer, opacity, translateY]);

  const show = useCallback(
    (payload: ToastPayload) => {
      clearTimer();
      setToast(payload);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      translateY.value = -28;
      opacity.value = 0;
      translateY.value = withTiming(0, { duration: SHOW_MS });
      opacity.value = withTiming(1, { duration: SHOW_MS });
      timer.current = setTimeout(() => hide(), VISIBLE_MS);
    },
    [clearTimer, hide, opacity, translateY]
  );

  const api = useMemo(() => ({ show, dismiss: hide }), [hide, show]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationY < 0) {
        translateY.value = e.translationY;
      }
    })
    .onEnd((e) => {
      if (e.translationY < -24 || e.velocityY < -400) {
        runOnJS(hide)();
      } else {
        translateY.value = withTiming(0, { duration: 160 });
      }
    });

  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const iconTone =
    toast?.tone === "expense"
      ? colors.expense
      : toast?.tone === "income"
        ? colors.income
        : colors.income;

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ? (
        <View
          pointerEvents="box-none"
          style={[styles.layer, { top: insets.top + 10 }]}
        >
          <GestureDetector gesture={pan}>
            <Animated.View style={[styles.card, cardStyle]}>
              <View style={[styles.iconCircle, { backgroundColor: `${iconTone}18` }]}>
                <MaterialCommunityIcons
                  name="check"
                  size={16}
                  color={iconTone}
                />
              </View>
              <Text style={styles.message} numberOfLines={2}>
                {toast.message}
              </Text>
              {toast.onUndo ? (
                <Pressable
                  onPress={async () => {
                    clearTimer();
                    try {
                      await toast.onUndo?.();
                    } finally {
                      hide();
                    }
                  }}
                  hitSlop={8}
                >
                  <Text style={styles.undo}>Undo</Text>
                </Pressable>
              ) : null}
            </Animated.View>
          </GestureDetector>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

const styles = StyleSheet.create({
  layer: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 2000,
    elevation: 16,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: colors.shadowTint,
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  message: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  undo: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
  },
});