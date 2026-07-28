"use client";

import { useState } from "react";
import Modal from "./Modal";
import type { Activity, TimeRecord } from "@/lib/types";
import {
  formatFullDateTime,
  formatInterval,
  toDatetimeLocalValue,
} from "@/lib/format";
import { pastDateError } from "@/lib/validate";
import { useI18n } from "./LocaleProvider";

interface HistoryDialogProps {
  activity: Activity | null;
  /** 新しい順 */
  records: TimeRecord[];
  onEditRecord: (recordId: string, recordedAt: Date) => void;
  onDeleteRecord: (recordId: string) => void;
  onClose: () => void;
}

export default function HistoryDialog({
  activity,
  records,
  onEditRecord,
  onDeleteRecord,
  onClose,
}: HistoryDialogProps) {
  const { s, locale } = useI18n();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setEditingId(null);
    setError(null);
    onClose();
  };

  const startEdit = (record: TimeRecord) => {
    setEditingId(record.id);
    setEditValue(toDatetimeLocalValue(new Date(record.recordedAt)));
    setError(null);
  };

  const saveEdit = (recordId: string) => {
    const date = new Date(editValue);
    const validationError = pastDateError(date);
    if (validationError) {
      setError(validationError === "future" ? s.errorFuture : s.errorInvalid);
      return;
    }
    onEditRecord(recordId, date);
    setEditingId(null);
    setError(null);
  };

  const handleDelete = (record: TimeRecord) => {
    if (
      window.confirm(
        s.deleteRecordConfirm(formatFullDateTime(new Date(record.recordedAt), locale)),
      )
    ) {
      onDeleteRecord(record.id);
    }
  };

  const smallButtonClass =
    "rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800";

  return (
    <Modal
      open={activity !== null}
      onClose={close}
      title={activity ? `${activity.icon} ${s.historyTitle(activity.name)}` : ""}
    >
      {records.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{s.historyEmpty}</p>
      ) : (
        <ol className="flex max-h-[60vh] flex-col gap-1 overflow-y-auto">
          {records.map((record, i) => {
            const date = new Date(record.recordedAt);
            const formatted = formatFullDateTime(date, locale);
            const older = records[i + 1];
            const interval = older
              ? date.getTime() - new Date(older.recordedAt).getTime()
              : null;
            return (
              <li
                key={record.id}
                className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"
              >
                {editingId === record.id ? (
                  <form
                    className="flex flex-wrap items-center gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveEdit(record.id);
                    }}
                  >
                    <input
                      type="datetime-local"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      aria-label={s.editRecordAria(formatted)}
                      className="min-h-10 flex-1 rounded-lg border border-zinc-300 bg-white px-2 text-sm text-zinc-900 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 dark:bg-indigo-500"
                    >
                      {s.save}
                    </button>
                    <button
                      type="button"
                      className={smallButtonClass}
                      onClick={() => setEditingId(null)}
                    >
                      {s.cancel}
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <time
                        dateTime={record.recordedAt}
                        className="block font-medium tabular-nums text-zinc-900 dark:text-zinc-100"
                      >
                        {formatted}
                      </time>
                      {interval !== null && (
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          {s.sincePrevious(formatInterval(interval, locale))}
                        </span>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <button
                        type="button"
                        className={smallButtonClass}
                        onClick={() => startEdit(record)}
                        aria-label={s.editRecordAria(formatted)}
                      >
                        {s.edit}
                      </button>
                      <button
                        type="button"
                        className={`${smallButtonClass} text-red-600 dark:text-red-400`}
                        onClick={() => handleDelete(record)}
                        aria-label={s.deleteRecordAria(formatted)}
                      >
                        {s.del}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </Modal>
  );
}
