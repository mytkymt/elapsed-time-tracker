"use client";

import { useState } from "react";
import Modal from "./Modal";
import type { Activity } from "@/lib/types";
import { toDatetimeLocalValue, toTimeValue } from "@/lib/format";
import { minutesAgo, pastDateError } from "@/lib/validate";

interface TimePickerDialogProps {
  activity: Activity | null;
  onPick: (date: Date) => void;
  onClose: () => void;
}

/** 「時刻を指定」して記録するダイアログ。過去の時刻のみ受け付ける */
export default function TimePickerDialog({
  activity,
  onPick,
  onClose,
}: TimePickerDialogProps) {
  const [mode, setMode] = useState<"presets" | "time" | "datetime">("presets");
  const [timeValue, setTimeValue] = useState(() => toTimeValue(new Date()));
  const [datetimeValue, setDatetimeValue] = useState(() =>
    toDatetimeLocalValue(new Date()),
  );
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setMode("presets");
    setError(null);
    onClose();
  };

  const submit = (date: Date) => {
    const validationError = pastDateError(date);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onPick(date);
    close();
  };

  const pickMinutesAgo = (minutes: number) => submit(minutesAgo(minutes));

  const pickTodayTime = () => {
    const [h, m] = timeValue.split(":").map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    submit(d);
  };

  const presetClass =
    "min-h-12 rounded-xl border border-zinc-300 px-4 font-medium text-zinc-800 transition hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";
  const inputClass =
    "min-h-12 w-full rounded-xl border border-zinc-300 bg-white px-3 text-zinc-900 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100";
  const primaryClass =
    "min-h-12 w-full rounded-xl bg-indigo-600 px-4 font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400";

  return (
    <Modal
      open={activity !== null}
      onClose={close}
      title={activity ? `「${activity.buttonLabel}」の時刻を指定` : ""}
    >
      {mode === "presets" && (
        <div className="grid grid-cols-1 gap-2">
          <button type="button" className={presetClass} onClick={() => pickMinutesAgo(15)}>
            15分前
          </button>
          <button type="button" className={presetClass} onClick={() => pickMinutesAgo(30)}>
            30分前
          </button>
          <button type="button" className={presetClass} onClick={() => pickMinutesAgo(60)}>
            1時間前
          </button>
          <button type="button" className={presetClass} onClick={() => setMode("time")}>
            今日の時刻を入力…
          </button>
          <button type="button" className={presetClass} onClick={() => setMode("datetime")}>
            日付と時刻を指定…
          </button>
        </div>
      )}

      {mode === "time" && (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            pickTodayTime();
          }}
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
              今日の時刻
            </span>
            <input
              type="time"
              required
              value={timeValue}
              onChange={(e) => setTimeValue(e.target.value)}
              className={inputClass}
            />
          </label>
          <button type="submit" className={primaryClass}>
            この時刻で記録
          </button>
          <button type="button" className={presetClass} onClick={() => setMode("presets")}>
            戻る
          </button>
        </form>
      )}

      {mode === "datetime" && (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit(new Date(datetimeValue));
          }}
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
              日付と時刻
            </span>
            <input
              type="datetime-local"
              required
              value={datetimeValue}
              onChange={(e) => setDatetimeValue(e.target.value)}
              className={inputClass}
            />
          </label>
          <button type="submit" className={primaryClass}>
            この日時で記録
          </button>
          <button type="button" className={presetClass} onClick={() => setMode("presets")}>
            戻る
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </Modal>
  );
}
