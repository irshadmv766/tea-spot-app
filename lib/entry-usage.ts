import {
  paymentChipFromName,
  paymentIdForChip,
  type PaymentChipKey,
} from "./payment-chips";
import { pickDefaultCashPaymentId } from "./payment-bucket";
import { supabase } from "./supabase";
import type { CategoryRow, EntryKind, PaymentRow } from "./types";

export type UsageRecord = { count: number; lastUsedMs: number };

export type KindUsageStats = {
  categories: Record<string, UsageRecord>;
  paymentMethods: Record<string, UsageRecord>;
  paymentChips: Record<PaymentChipKey, UsageRecord>;
};

const EMPTY_CHIP_STATS: Record<PaymentChipKey, UsageRecord> = {
  cash: { count: 0, lastUsedMs: 0 },
  upi: { count: 0, lastUsedMs: 0 },
  bank: { count: 0, lastUsedMs: 0 },
};

const cache: Partial<Record<EntryKind, KindUsageStats>> = {};

function sinceIso90Days(): string {
  const d = new Date();
  d.setDate(d.getDate() - 90);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function bump(
  map: Record<string, UsageRecord>,
  id: string | null | undefined,
  atMs: number
) {
  if (!id) return;
  const prev = map[id] ?? { count: 0, lastUsedMs: 0 };
  map[id] = {
    count: prev.count + 1,
    lastUsedMs: Math.max(prev.lastUsedMs, atMs),
  };
}

export function invalidateEntryUsageCache(kind?: EntryKind): void {
  if (kind) {
    delete cache[kind];
    return;
  }
  delete cache.income;
  delete cache.expense;
}

export async function loadKindUsageStats(
  kind: EntryKind,
  options?: { force?: boolean }
): Promise<KindUsageStats> {
  if (!options?.force && cache[kind]) {
    return cache[kind]!;
  }

  const since = sinceIso90Days();
  const isExpense = kind === "expense";
  const table = isExpense ? "expenses" : "income_entries";
  const dateCol = isExpense ? "expense_date" : "income_date";

  const { data, error } = await supabase
    .from(table)
    .select(`category_id, payment_method_id, ${dateCol}`)
    .gte(dateCol, since);

  if (error) throw error;

  const categories: Record<string, UsageRecord> = {};
  const paymentMethods: Record<string, UsageRecord> = {};
  const paymentChips: Record<PaymentChipKey, UsageRecord> = {
    ...EMPTY_CHIP_STATS,
  };

  const paymentNames = new Map<string, string>();
  if ((data ?? []).some((r) => r.payment_method_id)) {
    const { data: pm } = await supabase
      .from("payment_methods")
      .select("id, name")
      .eq("is_active", true);
    for (const row of pm ?? []) {
      paymentNames.set(row.id, row.name);
    }
  }

  for (const row of data ?? []) {
    const rawDate = isExpense
      ? (row as { expense_date: string }).expense_date
      : (row as { income_date: string }).income_date;
    const atMs = Date.parse(String(rawDate));
    const usedMs = Number.isFinite(atMs) ? atMs : 0;
    bump(categories, row.category_id as string | null, usedMs);
    const pmId = row.payment_method_id as string | null;
    bump(paymentMethods, pmId, usedMs);
    const chip = paymentChipFromName(pmId ? paymentNames.get(pmId) : null);
    if (chip) {
      const prev = paymentChips[chip];
      paymentChips[chip] = {
        count: prev.count + 1,
        lastUsedMs: Math.max(prev.lastUsedMs, usedMs),
      };
    }
  }

  const stats: KindUsageStats = { categories, paymentMethods, paymentChips };
  cache[kind] = stats;
  return stats;
}

function compareUsage(
  a: UsageRecord | undefined,
  b: UsageRecord | undefined
): number {
  const ac = a?.count ?? 0;
  const bc = b?.count ?? 0;
  if (bc !== ac) return bc - ac;
  const al = a?.lastUsedMs ?? 0;
  const bl = b?.lastUsedMs ?? 0;
  if (bl !== al) return bl - al;
  return 0;
}

export function sortCategoriesByUsage(
  categories: CategoryRow[],
  stats: KindUsageStats
): CategoryRow[] {
  return [...categories].sort((a, b) => {
    const cmp = compareUsage(stats.categories[a.id], stats.categories[b.id]);
    if (cmp !== 0) return cmp;
    const aUsed = (stats.categories[a.id]?.count ?? 0) > 0;
    const bUsed = (stats.categories[b.id]?.count ?? 0) > 0;
    if (aUsed !== bUsed) return aUsed ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });
}

export function sortPaymentChipsByUsage(
  stats: KindUsageStats
): PaymentChipKey[] {
  const keys: PaymentChipKey[] = ["cash", "upi", "bank"];
  return keys.sort((a, b) => {
    const cmp = compareUsage(stats.paymentChips[a], stats.paymentChips[b]);
    if (cmp !== 0) return cmp;
    return a.localeCompare(b);
  });
}

export function preferredPaymentId(
  kind: EntryKind,
  payments: PaymentRow[],
  stats: KindUsageStats
): string {
  const chips = sortPaymentChipsByUsage(stats);
  for (const chip of chips) {
    if ((stats.paymentChips[chip]?.count ?? 0) <= 0) continue;
    const id = paymentIdForChip(payments, chip);
    if (id) return id;
  }
  if (kind === "expense") {
    return pickDefaultCashPaymentId(payments);
  }
  const cash = payments.find((p) => paymentChipFromName(p.name) === "cash");
  return cash?.id ?? payments[0]?.id ?? "";
}