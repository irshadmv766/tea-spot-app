import type { EntryKind } from "./types";

export type EntrySavedPayload =
  | { mode: "create"; kind: EntryKind; amount: number; entryId: string }
  | { mode: "update"; kind: EntryKind }
  | { mode: "deleted"; kind: EntryKind };