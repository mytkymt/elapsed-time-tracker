"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Activity } from "@/lib/types";
import {
  dayAnchorActivity,
  lastRecordFor,
  recordsFor,
  sortedActivities,
} from "@/lib/store";
import { formatElapsed } from "@/lib/format";
import { useTracker } from "@/hooks/useTracker";
import { useNow } from "@/hooks/useNow";
import ActivityCard from "./ActivityCard";
import ActivityFormDialog from "./ActivityFormDialog";
import DayBand from "./DayBand";
import HistoryDialog from "./HistoryDialog";
import TemplatePicker from "./TemplatePicker";
import TimePickerDialog from "./TimePickerDialog";
import UndoToast, { type UndoInfo } from "./UndoToast";
import { useI18n } from "./LocaleProvider";

const UNDO_DURATION_MS = 10_000;

export default function TrackerApp() {
  const { s, locale, setLocale } = useI18n();
  const { state, actions } = useTracker();
  const now = useNow(60_000);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [timePickerId, setTimePickerId] = useState<string | null>(null);
  const [undoInfo, setUndoInfo] = useState<UndoInfo | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notifiedRef = useRef<Set<string>>(new Set());

  const findActivity = (id: string | null): Activity | null =>
    (id && state?.activities.find((a) => a.id === id)) || null;

  const showUndo = useCallback((recordId: string, message: string) => {
    if (undoTimer.current) clearTimeout(undoTimer.current);
    setUndoInfo({ recordId, message });
    undoTimer.current = setTimeout(() => setUndoInfo(null), UNDO_DURATION_MS);
  }, []);

  const handleRecord = useCallback(
    (activity: Activity, recordedAt: Date) => {
      const record = actions.record(activity.id, recordedAt);
      showUndo(record.id, s.undoMessage(activity.buttonLabel));
    },
    [actions, showUndo, s],
  );

  const handleUndo = useCallback(() => {
    if (!undoInfo) return;
    actions.deleteRecord(undoInfo.recordId);
    if (undoTimer.current) clearTimeout(undoTimer.current);
    setUndoInfo(null);
  }, [actions, undoInfo]);

  const handleDeleteActivity = (activity: Activity) => {
    const count = state ? recordsFor(state, activity.id).length : 0;
    if (window.confirm(s.deleteActivityConfirm(activity.name, count))) {
      actions.remove(activity.id);
    }
  };

  const handleShare = async () => {
    const url = window.location.origin;
    if (navigator.share) {
      try {
        await navigator.share({ title: s.appTitle, url });
        return;
      } catch {
        // キャンセル時はフォールバックせず終了
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2_000);
    } catch {
      // ignore
    }
  };

  // タブタイトルに経過を常時表示する(PCで視界に入り続ける受動的な手がかり)
  useEffect(() => {
    if (!state) return;
    const withRecord = sortedActivities(state)
      .map((a) => ({ activity: a, last: lastRecordFor(state, a.id) }))
      .filter((x) => x.last);
    if (withRecord.length === 0) {
      document.title = s.appTitle;
      return;
    }
    const exceeded = withRecord.find(
      (x) =>
        x.activity.thresholdMinutes !== null &&
        now.getTime() - new Date(x.last!.recordedAt).getTime() >=
          x.activity.thresholdMinutes * 60_000,
    );
    const pick = exceeded ?? withRecord[0];
    const elapsed = formatElapsed(
      now.getTime() - new Date(pick.last!.recordedAt).getTime(),
      false,
      locale,
    );
    document.title = `${pick.activity.icon} ${elapsed} | ${s.appTitle}`;
  }, [state, now, locale, s]);

  // しきい値超過のブラウザ通知(タブを開いている間のみの補助機能)
  useEffect(() => {
    if (!state || typeof Notification === "undefined") return;
    const check = () => {
      if (Notification.permission !== "granted") return;
      for (const activity of state.activities) {
        if (!activity.notifyEnabled || activity.thresholdMinutes == null) continue;
        const last = lastRecordFor(state, activity.id);
        if (!last) continue;
        const elapsed = Date.now() - new Date(last.recordedAt).getTime();
        const key = `${activity.id}:${last.id}`;
        if (elapsed >= activity.thresholdMinutes * 60_000) {
          if (!notifiedRef.current.has(key)) {
            notifiedRef.current.add(key);
            new Notification(activity.name, { tag: key });
          }
        } else {
          notifiedRef.current.delete(key);
        }
      }
    };
    check();
    const timer = setInterval(check, 30_000);
    return () => clearInterval(timer);
  }, [state]);

  // 初回ロード完了までのスケルトン
  if (!state) {
    return (
      <main className="mx-auto w-full max-w-md px-4 py-10" aria-busy="true">
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800"
            />
          ))}
        </div>
        <p className="sr-only">{s.loading}</p>
      </main>
    );
  }

  if (!state.initialized) {
    return (
      <main>
        <div className="mx-auto flex w-full max-w-md justify-end px-4 pt-4">
          <LangToggle locale={locale} setLocale={setLocale} aria={s.languageToggleAria} />
        </div>
        <TemplatePicker onStart={actions.initialize} />
      </main>
    );
  }

  const activities = sortedActivities(state);
  const editing = findActivity(editingId);
  const historyActivity = findActivity(historyId);
  const timePickerActivity = findActivity(timePickerId);
  const anchor = dayAnchorActivity(state);
  const anchorRecord = anchor ? lastRecordFor(state, anchor.id) : undefined;

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-zinc-200/70 bg-zinc-50/85 backdrop-blur-md dark:border-zinc-800/70 dark:bg-zinc-950/85">
        <div className="mx-auto flex h-14 w-full max-w-md items-center justify-between gap-1 px-4">
          <h1 className="flex min-w-0 items-center gap-2 truncate font-bold text-zinc-900 dark:text-zinc-50">
            <span aria-hidden="true">⏱️</span>
            <span className="truncate">{s.appTitle}</span>
          </h1>
          <div className="flex shrink-0 items-center gap-0.5">
            <LangToggle locale={locale} setLocale={setLocale} aria={s.languageToggleAria} />
            <button
              type="button"
              onClick={handleShare}
              aria-label={s.share}
              title={s.share}
              className="grid min-h-10 min-w-10 place-items-center rounded-xl text-zinc-500 transition hover:bg-zinc-200/60 hover:text-zinc-800 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              {shareCopied ? (
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 10l4 4 8-9" />
                </svg>
              ) : (
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="4" cy="9" r="2.2" />
                  <circle cx="13.5" cy="3.8" r="2.2" />
                  <circle cx="13.5" cy="14.2" r="2.2" />
                  <path d="M6 8l5.5-3M6 10l5.5 3" />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setFormOpen(true);
              }}
              className="flex min-h-10 items-center gap-1 rounded-xl px-2.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
            >
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M8 3v10M3 8h10" />
              </svg>
              {s.add}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 pb-28 pt-4">
        {anchorRecord && (
          <div className="mb-3">
            <DayBand anchorAt={new Date(anchorRecord.recordedAt)} now={now} />
          </div>
        )}
        {activities.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
            <p className="whitespace-pre-line text-zinc-600 dark:text-zinc-400">
              {s.noItems}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {activities.map((activity, i) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                lastRecord={lastRecordFor(state, activity.id)}
                isFirst={i === 0}
                isLast={i === activities.length - 1}
                onRecordNow={() => handleRecord(activity, new Date())}
                onPickTime={() => setTimePickerId(activity.id)}
                onShowHistory={() => setHistoryId(activity.id)}
                onEdit={() => {
                  setEditingId(activity.id);
                  setFormOpen(true);
                }}
                onDelete={() => handleDeleteActivity(activity)}
                onMove={(direction) => actions.move(activity.id, direction)}
              />
            ))}
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setFormOpen(true);
              }}
              className="min-h-12 rounded-2xl border border-dashed border-zinc-300 font-medium text-zinc-500 transition hover:border-indigo-400 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-indigo-500 dark:hover:text-indigo-400"
            >
              {s.addItem}
            </button>
          </div>
        )}
      </main>

      <ActivityFormDialog
        open={formOpen}
        editing={editing}
        onClose={() => setFormOpen(false)}
        onSubmit={(input) => {
          if (editing) actions.update(editing.id, input);
          else actions.add(input);
        }}
      />

      <TimePickerDialog
        activity={timePickerActivity}
        onClose={() => setTimePickerId(null)}
        onPick={(date) => {
          if (timePickerActivity) handleRecord(timePickerActivity, date);
        }}
      />

      <HistoryDialog
        activity={historyActivity}
        records={historyActivity ? recordsFor(state, historyActivity.id) : []}
        onEditRecord={actions.editRecord}
        onDeleteRecord={actions.deleteRecord}
        onClose={() => setHistoryId(null)}
      />

      <UndoToast info={undoInfo} onUndo={handleUndo} />
    </>
  );
}

function LangToggle({
  locale,
  setLocale,
  aria,
}: {
  locale: "ja" | "en";
  setLocale: (l: "ja" | "en") => void;
  aria: string;
}) {
  return (
    <button
      type="button"
      onClick={() => setLocale(locale === "ja" ? "en" : "ja")}
      aria-label={aria}
      title={aria}
      className="min-h-10 rounded-xl px-2.5 text-sm font-semibold text-zinc-500 transition hover:bg-zinc-200/60 hover:text-zinc-800 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
    >
      {locale === "ja" ? "EN" : "日本語"}
    </button>
  );
}
