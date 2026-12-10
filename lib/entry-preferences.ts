import AsyncStorage from "@react-native-async-storage/async-storage";

import type { EntryKind } from "./types";

const RECENT_MAX = 12;

function paymentKey(kind: EntryKind) {
  return `entry:last-payment:${kind}`;
}

function recentKey(kind: EntryKind) {
  return `entry:recent-categories:${kind}`;
}

export async function getLastPaymentId(
  kind: EntryKind
): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(paymentKey(kind));
  } catch {
    return null;
  }
}

export async function setLastPaymentId(
  kind: EntryKind,
  paymentId: string
): Promise<void> {
  try {
    await AsyncStorage.setItem(paymentKey(kind), paymentId);
  } catch {
    /* ignore */
  }
}

export async function getRecentCategoryIds(
  kind: EntryKind
): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(recentKey(kind));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x) => typeof x === "string");
  } catch {
    return [];
  }
}

export async function touchRecentCategory(
  kind: EntryKind,
  categoryId: string
): Promise<void> {
  if (!categoryId) return;
  try {
    const prev = await getRecentCategoryIds(kind);
    const next = [
      categoryId,
      ...prev.filter((id) => id !== categoryId),
    ].slice(0, RECENT_MAX);
    await AsyncStorage.setItem(recentKey(kind), JSON.stringify(next));
  } catch {
    /* ignore */
  }
}