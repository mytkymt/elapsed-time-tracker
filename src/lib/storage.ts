import type { TrackerState } from "./types";
import { emptyState } from "./store";

export const STORAGE_KEY = "elapsed-tracker:v1";

export function loadState(storage: Storage = localStorage): TrackerState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as TrackerState;
    if (parsed.version !== 1 || !Array.isArray(parsed.activities)) {
      return emptyState();
    }
    return {
      version: 1,
      initialized: Boolean(parsed.initialized),
      // 後から追加したフィールドは既存データに存在しないため既定値を補う
      activities: parsed.activities.map((a) => ({
        ...a,
        isDayAnchor: a.isDayAnchor ?? false,
      })),
      records: Array.isArray(parsed.records) ? parsed.records : [],
    };
  } catch {
    return emptyState();
  }
}

export function saveState(state: TrackerState, storage: Storage = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 容量超過などで保存に失敗してもアプリは継続する
  }
}
