import { useEffect, useMemo, useState } from "react";
import { AppState, Modal, StyleSheet, View } from "react-native";

import { AnimatedSplash } from "./AnimatedSplash";
import { useToast } from "./feedback/ToastProvider";
import { AppScreenBackdrop } from "./ui/AppScreenBackdrop";
import { deleteExpense, deleteManualIncome } from "../lib/actions";
import { invalidateEntryUsageCache } from "../lib/entry-usage";
import { formatDashboardRupees } from "../lib/format";
import { cancelLaunchSplash, takeLaunchSplash } from "../lib/splash/coldStart";
import { SplashProvider } from "../lib/splash/SplashContext";
import type { EntrySavedPayload } from "../lib/entry-save";
import type { EntryKind } from "../lib/types";

import { dateToShopYmd, getRangeForDayOffset } from "../lib/dates";
import { useSafeLayout } from "../lib/safe-layout";
import { supabase } from "../lib/supabase";
import {
  FloatingTabBar,
  type TabBarKey,
} from "./FloatingTabBar";
import { EntryScreen } from "./screens/EntryScreen";
import { ReportScreen } from "./screens/ReportScreen";
import { SaleScreen } from "./screens/SaleScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { TodayScreen } from "./screens/TodayScreen";

type Tab = TabBarKey | "sale" | "settings";

type EntryModalState = {
  kind: EntryKind;
  editId: string | null;
};

type Props = {
  userId: string;
  userEmail: string;
  onSignOut: () => void;
};

function tabBarActive(tab: Tab): TabBarKey | null {
  if (tab === "today" || tab === "report") return tab;
  return null;
}

export function MainApp({ userId, userEmail, onSignOut }: Props) {
  const toast = useToast();
  const { bottom: bottomInset } = useSafeLayout();
  const [showAnimatedSplash] = useState(() => takeLaunchSplash());
  const [splashMounted, setSplashMounted] = useState(showAnimatedSplash);
  const [tab, setTab] = useState<Tab>("today");
  const [refreshKey, setRefreshKey] = useState(0);
  const [dashboardDayOffset, setDashboardDayOffset] = useState(0);
  const [entryModal, setEntryModal] = useState<EntryModalState | null>(null);
  const [editSaleId, setEditSaleId] = useState<string | null>(null);

  const defaultEntryDateYmd = useMemo(() => {
    const range = getRangeForDayOffset(dashboardDayOffset);
    return dateToShopYmd(new Date(range.from));
  }, [dashboardDayOffset]);

  function openEditSale(id: string) {
    closeEntryModal();
    setEditSaleId(id);
    setTab("sale");
  }

  function clearEditSale() {
    setEditSaleId(null);
  }

  function openEntry(kind: EntryKind = "income", editId: string | null = null) {
    setEntryModal({ kind, editId });
  }

  function closeEntryModal() {
    setEntryModal(null);
  }

  function bumpRefresh() {
    setRefreshKey((k) => k + 1);
  }

  function showEntrySavedToast(payload: EntrySavedPayload) {
    const tone = payload.kind === "expense" ? "expense" : "income";
    if (payload.mode === "update") {
      toast.show({ message: "✓ Entry updated", tone });
      return;
    }
    if (payload.mode === "deleted") {
      toast.show({
        message: "Entry deleted",
        tone,
      });
      return;
    }
    const label = payload.kind === "income" ? "Income" : "Expense";
    toast.show({
      message: `✓ ${label} of ${formatDashboardRupees(payload.amount)} saved`,
      tone,
      onUndo: async () => {
        if (payload.kind === "expense") {
          await deleteExpense(payload.entryId);
        } else {
          await deleteManualIncome(payload.entryId);
        }
        invalidateEntryUsageCache(payload.kind);
        bumpRefresh();
      },
    });
  }

  async function signOut() {
    await supabase.auth.signOut();
    onSignOut();
  }

  function onTabPress(key: TabBarKey) {
    if (key === "add") {
      openEntry("income");
      return;
    }
    closeEntryModal();
    setTab(key);
  }

  const hideTabBar =
    tab === "settings" || tab === "sale" || entryModal !== null;

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "background") cancelLaunchSplash();
    });
    return () => sub.remove();
  }, []);

  return (
    <SplashProvider showAnimatedSplash={showAnimatedSplash}>
      <View style={styles.root}>
        <AppScreenBackdrop />
        <View style={styles.body}>
          {tab === "today" ? (
          <TodayScreen
            userId={userId}
            refreshKey={refreshKey}
            dayOffset={dashboardDayOffset}
            onDayOffsetChange={setDashboardDayOffset}
            onAddEntry={openEntry}
            onEditSale={openEditSale}
            onOpenReports={() => setTab("report")}
            onOpenSettings={() => setTab("settings")}
            onEditEntry={(kind, id) => openEntry(kind, id)}
            onDataChanged={bumpRefresh}
          />
        ) : tab === "settings" ? (
          <SettingsScreen
            userId={userId}
            userEmail={userEmail}
            refreshKey={refreshKey}
            onBack={() => setTab("today")}
            onSignOut={signOut}
            onChanged={bumpRefresh}
          />
        ) : tab === "sale" ? (
          <SaleScreen
            key={editSaleId ?? "new-sale"}
            refreshKey={refreshKey}
            editSaleId={editSaleId}
            onSaleDone={() => {
              clearEditSale();
              bumpRefresh();
              setTab("today");
            }}
            onBack={() => {
              clearEditSale();
              setTab("today");
            }}
          />
          ) : (
            <ReportScreen
              refreshKey={refreshKey}
              onAddEntry={() => openEntry("income")}
            />
          )}
        </View>

        {!hideTabBar ? (
        <FloatingTabBar
          active={tabBarActive(tab)}
          bottomInset={bottomInset}
          onPress={onTabPress}
        />
        ) : null}

        <Modal
        visible={entryModal !== null}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={closeEntryModal}
      >
        {entryModal ? (
          <EntryScreen
            key={
              entryModal.editId
                ? `${entryModal.kind}-${entryModal.editId}`
                : entryModal.kind
            }
            userId={userId}
            initialKind={entryModal.kind}
            editId={entryModal.editId}
            dashboardDayOffset={dashboardDayOffset}
            defaultDateYmd={defaultEntryDateYmd}
            onSaved={(payload) => {
              closeEntryModal();
              bumpRefresh();
              if (payload) {
                invalidateEntryUsageCache(payload.kind);
                showEntrySavedToast(payload);
              }
            }}
            onClose={closeEntryModal}
          />
        ) : null}
        </Modal>

        {splashMounted ? (
          <AnimatedSplash onUnmount={() => setSplashMounted(false)} />
        ) : null}
      </View>
    </SplashProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#EFE6DA" },
  body: { flex: 1 },
});