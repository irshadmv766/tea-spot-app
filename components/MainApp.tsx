import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { useSafeLayout } from "../lib/safe-layout";
import { supabase } from "../lib/supabase";
import { colors } from "../lib/theme";
import type { EntryKind } from "../lib/types";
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

type Props = {
  userId: string;
  userEmail: string;
  onSignOut: () => void;
};

function tabBarActive(tab: Tab): TabBarKey | null {
  if (tab === "today" || tab === "add" || tab === "report") return tab;
  return null;
}

export function MainApp({ userId, userEmail, onSignOut }: Props) {
  const { bottom: bottomInset } = useSafeLayout();
  const [tab, setTab] = useState<Tab>("today");
  const [refreshKey, setRefreshKey] = useState(0);
  const [addKind, setAddKind] = useState<EntryKind>("income");
  const [editEntryId, setEditEntryId] = useState<string | null>(null);
  const [editSaleId, setEditSaleId] = useState<string | null>(null);

  function openEditSale(id: string) {
    clearEditEntry();
    setEditSaleId(id);
    setTab("sale");
  }

  function clearEditSale() {
    setEditSaleId(null);
  }

  function openEditEntry(kind: EntryKind, id: string) {
    setAddKind(kind);
    setEditEntryId(id);
    setTab("add");
  }

  function clearEditEntry() {
    setEditEntryId(null);
  }

  function bumpRefresh() {
    setRefreshKey((k) => k + 1);
  }

  async function signOut() {
    await supabase.auth.signOut();
    onSignOut();
  }

  function onTabPress(key: TabBarKey) {
    if (key === "add") {
      setAddKind("income");
      clearEditEntry();
    }
    setTab(key);
  }

  return (
    <View style={styles.root}>
      <View style={styles.body}>
        {tab === "today" ? (
          <TodayScreen
            userId={userId}
            refreshKey={refreshKey}
            onEditSale={openEditSale}
            onOpenReports={() => setTab("report")}
            onOpenSettings={() => setTab("settings")}
            onEditEntry={openEditEntry}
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
        ) : tab === "add" ? (
          <EntryScreen
            key={editEntryId ? `${addKind}-${editEntryId}` : addKind}
            userId={userId}
            initialKind={addKind}
            editId={editEntryId}
            onSaved={() => {
              clearEditEntry();
              bumpRefresh();
              setTab("today");
            }}
            onBack={() => {
              clearEditEntry();
              setTab("today");
            }}
          />
        ) : (
          <ReportScreen refreshKey={refreshKey} onBack={() => setTab("today")} />
        )}
      </View>

      {tab !== "settings" ? (
        <FloatingTabBar
          active={tabBarActive(tab)}
          bottomInset={bottomInset}
          onPress={onTabPress}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1 },
});