import type { Activity, ActivityInput, TimeRecord, TrackerState } from "./types";

export function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function emptyState(): TrackerState {
  return { version: 1, initialized: false, activities: [], records: [] };
}

/* ---------- activities ---------- */

export function addActivity(
  state: TrackerState,
  input: ActivityInput,
  now: Date,
): TrackerState {
  const iso = now.toISOString();
  const activity: Activity = {
    id: createId(),
    name: input.name.trim(),
    buttonLabel: input.buttonLabel.trim() || input.name.trim(),
    icon: input.icon || "⏱️",
    sortOrder: state.activities.length
      ? Math.max(...state.activities.map((a) => a.sortOrder)) + 1
      : 0,
    showSeconds: input.showSeconds ?? false,
    thresholdMinutes: input.thresholdMinutes ?? null,
    notifyEnabled: input.notifyEnabled ?? false,
    isDayAnchor: input.isDayAnchor ?? false,
    createdAt: iso,
    updatedAt: iso,
  };
  // 起点は全体で1つだけにする
  const others = activity.isDayAnchor
    ? state.activities.map((a) => (a.isDayAnchor ? { ...a, isDayAnchor: false } : a))
    : state.activities;
  return { ...state, activities: [...others, activity] };
}

export function updateActivity(
  state: TrackerState,
  id: string,
  patch: Partial<ActivityInput>,
  now: Date,
): TrackerState {
  const makingAnchor = patch.isDayAnchor === true;
  return {
    ...state,
    activities: state.activities.map((a) => {
      if (a.id === id) {
        return {
          ...a,
          ...patch,
          name: (patch.name ?? a.name).trim(),
          buttonLabel:
            (patch.buttonLabel ?? a.buttonLabel).trim() ||
            (patch.name ?? a.name).trim(),
          updatedAt: now.toISOString(),
        };
      }
      // 起点は全体で1つだけにする
      return makingAnchor && a.isDayAnchor ? { ...a, isDayAnchor: false } : a;
    }),
  };
}

/**
 * 「きょうの現在地」の起点となる活動。
 * 明示指定がなければ、名前から起床系の項目を推測する(既存データ互換)
 */
export function dayAnchorActivity(state: TrackerState): Activity | undefined {
  return (
    state.activities.find((a) => a.isDayAnchor) ??
    state.activities.find((a) => a.name.includes("起き"))
  );
}

/** 活動を削除する。関連する履歴もすべて削除される */
export function removeActivity(state: TrackerState, id: string): TrackerState {
  return {
    ...state,
    activities: state.activities.filter((a) => a.id !== id),
    records: state.records.filter((r) => r.activityId !== id),
  };
}

export function moveActivity(
  state: TrackerState,
  id: string,
  direction: "up" | "down",
): TrackerState {
  const sorted = sortedActivities(state);
  const index = sorted.findIndex((a) => a.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= sorted.length) return state;

  const orderA = sorted[index].sortOrder;
  const orderB = sorted[swapWith].sortOrder;
  return {
    ...state,
    activities: state.activities.map((a) => {
      if (a.id === sorted[index].id) return { ...a, sortOrder: orderB };
      if (a.id === sorted[swapWith].id) return { ...a, sortOrder: orderA };
      return a;
    }),
  };
}

export function sortedActivities(state: TrackerState): Activity[] {
  return [...state.activities].sort((a, b) => a.sortOrder - b.sortOrder);
}

/* ---------- records ---------- */

export function makeRecord(
  activityId: string,
  recordedAt: Date,
  now: Date,
): TimeRecord {
  return {
    id: createId(),
    activityId,
    recordedAt: recordedAt.toISOString(),
    createdAt: now.toISOString(),
  };
}

export function insertRecord(state: TrackerState, record: TimeRecord): TrackerState {
  return { ...state, records: [...state.records, record] };
}

export function addRecord(
  state: TrackerState,
  activityId: string,
  recordedAt: Date,
  now: Date,
): { state: TrackerState; record: TimeRecord } {
  const record = makeRecord(activityId, recordedAt, now);
  return { state: insertRecord(state, record), record };
}

export function updateRecordTime(
  state: TrackerState,
  recordId: string,
  recordedAt: Date,
): TrackerState {
  return {
    ...state,
    records: state.records.map((r) =>
      r.id === recordId ? { ...r, recordedAt: recordedAt.toISOString() } : r,
    ),
  };
}

export function removeRecord(state: TrackerState, recordId: string): TrackerState {
  return { ...state, records: state.records.filter((r) => r.id !== recordId) };
}

/** 記録時刻の降順(新しい順) */
export function recordsFor(state: TrackerState, activityId: string): TimeRecord[] {
  return state.records
    .filter((r) => r.activityId === activityId)
    .sort(
      (a, b) =>
        new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime() ||
        b.createdAt.localeCompare(a.createdAt),
    );
}

/** 最終記録。records の最新データから導出する */
export function lastRecordFor(
  state: TrackerState,
  activityId: string,
): TimeRecord | undefined {
  return recordsFor(state, activityId)[0];
}
