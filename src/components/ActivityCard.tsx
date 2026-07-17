"use client";

import { useEffect, useRef, useState } from "react";
import type { Activity, TimeRecord } from "@/lib/types";
import { formatElapsed, formatLastRecorded, formatMinutes } from "@/lib/format";
import { useNow } from "@/hooks/useNow";
import ElapsedBlocks from "./ElapsedBlocks";

interface ActivityCardProps {
  activity: Activity;
  lastRecord: TimeRecord | undefined;
  isFirst: boolean;
  isLast: boolean;
  onRecordNow: () => void;
  onPickTime: () => void;
  onShowHistory: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onMove: (direction: "up" | "down") => void;
}

export default function ActivityCard({
  activity,
  lastRecord,
  isFirst,
  isLast,
  onRecordNow,
  onPickTime,
  onShowHistory,
  onEdit,
  onDelete,
  onMove,
}: ActivityCardProps) {
  // 秒表示は1秒ごと、それ以外は1分ごとに画面上でのみ更新する
  const now = useNow(activity.showSeconds ? 1_000 : 60_000);
  const [menuOpen, setMenuOpen] = useState(false);
  const [justRecorded, setJustRecorded] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const lastDate = lastRecord ? new Date(lastRecord.recordedAt) : null;
  const elapsedMs = lastDate ? now.getTime() - lastDate.getTime() : null;
  const elapsedLabel =
    elapsedMs !== null ? formatElapsed(elapsedMs, activity.showSeconds) : "記録なし";
  const exceeded =
    elapsedMs !== null &&
    activity.thresholdMinutes !== null &&
    elapsedMs >= activity.thresholdMinutes * 60_000;

  // 連打による重複記録を防ぐ
  const handleRecordNow = () => {
    if (justRecorded) return;
    setJustRecorded(true);
    onRecordNow();
    setTimeout(() => setJustRecorded(false), 1_500);
  };

  const menuItemClass =
    "block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 focus-visible:bg-zinc-100 focus-visible:outline-none disabled:opacity-40 disabled:hover:bg-transparent dark:hover:bg-zinc-800 dark:focus-visible:bg-zinc-800";

  return (
    <article
      aria-label={activity.name}
      className={`rounded-2xl border bg-white p-4 shadow-sm transition-colors sm:p-5 dark:bg-zinc-900 ${
        exceeded
          ? "border-amber-400/70 dark:border-amber-500/50"
          : "border-zinc-200 dark:border-zinc-800"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span aria-hidden="true" className="text-2xl leading-none">
            {activity.icon}
          </span>
          <h3 className="truncate font-medium text-zinc-600 dark:text-zinc-300">
            {activity.name}
          </h3>
        </div>

        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            aria-label={`${activity.name} のメニュー`}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="-m-1 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <circle cx="10" cy="4.5" r="1.6" />
              <circle cx="10" cy="10" r="1.6" />
              <circle cx="10" cy="15.5" r="1.6" />
            </svg>
          </button>
          {menuOpen && (
            <div
              role="menu"
              aria-label={`${activity.name} の操作`}
              className="absolute right-0 z-10 mt-1 w-44 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg dark:border-zinc-700 dark:bg-zinc-800 dark:shadow-black/50"
            >
              <button type="button" role="menuitem" className={menuItemClass} onClick={() => { setMenuOpen(false); onShowHistory(); }}>
                履歴を見る
              </button>
              <button type="button" role="menuitem" className={menuItemClass} onClick={() => { setMenuOpen(false); onEdit(); }}>
                編集
              </button>
              <button type="button" role="menuitem" className={menuItemClass} disabled={isFirst} onClick={() => { setMenuOpen(false); onMove("up"); }}>
                上へ移動
              </button>
              <button type="button" role="menuitem" className={menuItemClass} disabled={isLast} onClick={() => { setMenuOpen(false); onMove("down"); }}>
                下へ移動
              </button>
              <button
                type="button"
                role="menuitem"
                className={`${menuItemClass} text-red-600 dark:text-red-400`}
                onClick={() => { setMenuOpen(false); onDelete(); }}
              >
                削除…
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-2">
        <p className="text-4xl font-bold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50">
          {elapsedLabel}
        </p>
        {elapsedMs !== null && (
          <ElapsedBlocks elapsedMs={elapsedMs} thresholdMinutes={activity.thresholdMinutes} />
        )}
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-zinc-500 dark:text-zinc-400">
          {lastDate ? (
            <time dateTime={lastRecord!.recordedAt}>
              最終記録: {formatLastRecorded(lastDate, now)}
            </time>
          ) : (
            <span>まだ記録がありません</span>
          )}
          {exceeded && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M6 1 11.5 10.5H.5L6 1Zm-.6 3.5v3h1.2v-3H5.4Zm0 4v1.2h1.2V8.5H5.4Z" />
              </svg>
              {formatMinutes(activity.thresholdMinutes!)}を超過
            </span>
          )}
        </p>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={handleRecordNow}
          disabled={justRecorded}
          aria-label={`いま「${activity.buttonLabel}」を記録`}
          className="min-h-12 flex-1 rounded-xl bg-indigo-600 px-4 font-semibold text-white shadow-sm transition active:scale-[0.98] hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          {justRecorded ? "記録しました" : `今、${activity.buttonLabel}`}
        </button>
        <button
          type="button"
          onClick={onPickTime}
          aria-label={`「${activity.buttonLabel}」を時刻を指定して記録`}
          className="min-h-12 rounded-xl border border-zinc-300 px-4 font-medium text-zinc-700 transition hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          時刻を指定
        </button>
      </div>
    </article>
  );
}
