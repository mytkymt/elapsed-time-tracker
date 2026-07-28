"use client";

import { useI18n } from "./LocaleProvider";

export interface UndoInfo {
  recordId: string;
  message: string;
}

interface UndoToastProps {
  info: UndoInfo | null;
  onUndo: () => void;
}

/** 記録直後に約10秒間表示される Undo トースト */
export default function UndoToast({ info, onUndo }: UndoToastProps) {
  const { s } = useI18n();
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4"
    >
      {info && (
        <div className="pointer-events-auto relative flex w-full max-w-md items-center justify-between gap-3 overflow-hidden rounded-2xl bg-zinc-900 py-3 pl-4 pr-3 text-white shadow-xl dark:bg-zinc-100 dark:text-zinc-900">
          <span className="min-w-0 truncate text-sm">{info.message}</span>
          <button
            type="button"
            onClick={onUndo}
            className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-bold text-indigo-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-indigo-400 dark:text-indigo-600 dark:hover:bg-zinc-900/10"
          >
            {s.undoButton}
          </button>
          <span
            aria-hidden="true"
            key={info.recordId}
            className="undo-progress absolute inset-x-0 bottom-0 h-0.5 origin-left bg-indigo-400"
          />
        </div>
      )}
    </div>
  );
}
