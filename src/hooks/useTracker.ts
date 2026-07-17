"use client";

import { useCallback, useEffect, useState } from "react";
import type { ActivityInput, TimeRecord, TrackerState } from "@/lib/types";
import {
  addActivity,
  insertRecord,
  makeRecord,
  moveActivity,
  removeActivity,
  removeRecord,
  updateActivity,
  updateRecordTime,
} from "@/lib/store";
import { STORAGE_KEY, loadState, saveState } from "@/lib/storage";

export interface TrackerActions {
  initialize: (templates: ActivityInput[]) => void;
  add: (input: ActivityInput) => void;
  update: (id: string, patch: Partial<ActivityInput>) => void;
  remove: (id: string) => void;
  move: (id: string, direction: "up" | "down") => void;
  record: (activityId: string, recordedAt: Date) => TimeRecord;
  editRecord: (recordId: string, recordedAt: Date) => void;
  deleteRecord: (recordId: string) => void;
}

/**
 * アプリ状態の管理と localStorage への永続化。
 * SSR とのハイドレーション不一致を避けるため、初回ロードは effect 内で行う。
 */
export function useTracker(): {
  state: TrackerState | null;
  actions: TrackerActions;
} {
  const [state, setState] = useState<TrackerState | null>(null);

  useEffect(() => {
    // localStorage は SSR では読めないため、ハイドレーション後の初回ロードは
    // effect 内で行う(意図的な1回きりの外部ストア読み込み)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(loadState());
    // 別タブでの更新を反映する(同一ブラウザ内の簡易同期)
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setState(loadState());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  const mutate = useCallback((fn: (prev: TrackerState) => TrackerState) => {
    setState((prev) => (prev ? fn(prev) : prev));
  }, []);

  const initialize = useCallback(
    (templates: ActivityInput[]) => {
      mutate((prev) => {
        const now = new Date();
        const withActivities = templates.reduce(
          (acc, t) => addActivity(acc, t, now),
          prev,
        );
        return { ...withActivities, initialized: true };
      });
    },
    [mutate],
  );

  const add = useCallback(
    (input: ActivityInput) => mutate((prev) => addActivity(prev, input, new Date())),
    [mutate],
  );

  const update = useCallback(
    (id: string, patch: Partial<ActivityInput>) =>
      mutate((prev) => updateActivity(prev, id, patch, new Date())),
    [mutate],
  );

  const remove = useCallback(
    (id: string) => mutate((prev) => removeActivity(prev, id)),
    [mutate],
  );

  const move = useCallback(
    (id: string, direction: "up" | "down") =>
      mutate((prev) => moveActivity(prev, id, direction)),
    [mutate],
  );

  const record = useCallback(
    (activityId: string, recordedAt: Date): TimeRecord => {
      const created = makeRecord(activityId, recordedAt, new Date());
      mutate((prev) => insertRecord(prev, created));
      return created;
    },
    [mutate],
  );

  const editRecord = useCallback(
    (recordId: string, recordedAt: Date) =>
      mutate((prev) => updateRecordTime(prev, recordId, recordedAt)),
    [mutate],
  );

  const deleteRecord = useCallback(
    (recordId: string) => mutate((prev) => removeRecord(prev, recordId)),
    [mutate],
  );

  return {
    state,
    actions: { initialize, add, update, remove, move, record, editRecord, deleteRecord },
  };
}
