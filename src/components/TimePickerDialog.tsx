"use client";

import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import WheelColumn from "./WheelColumn";
import type { Activity } from "@/lib/types";
import { toDateValue } from "@/lib/format";
import { minutesAgo, pastDateError } from "@/lib/validate";
import { useI18n } from "./LocaleProvider";

interface TimePickerDialogProps {
  activity: Activity | null;
  onPick: (date: Date) => void;
  onClose: () => void;
}

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, h) => ({
  value: h,
  label: String(h),
}));
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, m) => ({
  value: m,
  label: String(m).padStart(2, "0"),
}));

/** 「時刻を指定」して記録するダイアログ。時・分はホイールで選ぶ。過去の時刻のみ受け付ける */
export default function TimePickerDialog({
  activity,
  onPick,
  onClose,
}: TimePickerDialogProps) {
  const { s, locale } = useI18n();
  const [mode, setMode] = useState<"presets" | "time" | "datetime">("presets");
  const [hour, setHour] = useState(() => new Date().getHours());
  const [minute, setMinute] = useState(() => new Date().getMinutes());
  const [dateValue, setDateValue] = useState(() => toDateValue(new Date()));
  const [error, setError] = useState<string | null>(null);
  // 連打による重複記録を防ぐ(ダイアログを開くたびにリセット)
  const pickedRef = useRef(false);
  const activityId = activity?.id;
  useEffect(() => {
    if (activityId) pickedRef.current = false;
  }, [activityId]);

  const openMode = (next: "time" | "datetime") => {
    const now = new Date();
    setHour(now.getHours());
    setMinute(now.getMinutes());
    setDateValue(toDateValue(now));
    setError(null);
    setMode(next);
  };

  const close = () => {
    setMode("presets");
    setError(null);
    onClose();
  };

  const submit = (date: Date) => {
    if (pickedRef.current) return;
    const validationError = pastDateError(date);
    if (validationError) {
      setError(validationError === "future" ? s.errorFuture : s.errorInvalid);
      return;
    }
    pickedRef.current = true;
    setError(null);
    onPick(date);
    close();
  };

  const submitToday = () => {
    const d = new Date();
    d.setHours(hour, minute, 0, 0);
    submit(d);
  };

  const submitDateTime = () => {
    const d = new Date(`${dateValue}T00:00`);
    d.setHours(hour, minute, 0, 0);
    submit(d);
  };

  const presetClass =
    "min-h-12 rounded-xl border border-zinc-300 px-4 font-medium text-zinc-800 transition hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";
  const primaryClass =
    "min-h-12 w-full rounded-xl bg-indigo-600 px-4 font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400";

  const wheels = (
    <div className="flex items-center justify-center gap-2">
      <WheelColumn
        options={HOUR_OPTIONS}
        value={hour}
        onChange={setHour}
        ariaLabel={s.hourWheelLabel}
        unit={s.hourWheelLabel}
      />
      <span className="pb-5 text-2xl font-semibold text-zinc-400 dark:text-zinc-500">:</span>
      <WheelColumn
        options={MINUTE_OPTIONS}
        value={minute}
        onChange={setMinute}
        ariaLabel={s.minuteWheelLabel}
        unit={s.minuteWheelLabel}
      />
    </div>
  );

  return (
    <Modal
      open={activity !== null}
      onClose={close}
      title={activity ? s.timePickerTitle(activity.buttonLabel) : ""}
    >
      {mode === "presets" && (
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            className={primaryClass}
            aria-label={activity ? s.recordNowAria(activity.buttonLabel) : s.logNowOption}
            onClick={() => submit(new Date())}
          >
            {s.logNowOption}
          </button>
          <button type="button" className={presetClass} onClick={() => submit(minutesAgo(15))}>
            {s.minutesAgo(15)}
          </button>
          <button type="button" className={presetClass} onClick={() => submit(minutesAgo(30))}>
            {s.minutesAgo(30)}
          </button>
          <button type="button" className={presetClass} onClick={() => submit(minutesAgo(60))}>
            {s.oneHourAgo}
          </button>
          <button type="button" className={presetClass} onClick={() => openMode("time")}>
            {s.enterTodayTime}
          </button>
          <button type="button" className={presetClass} onClick={() => openMode("datetime")}>
            {s.pickDateTime}
          </button>
        </div>
      )}

      {mode === "time" && (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
            {s.todayTimeLabel}
          </p>
          {wheels}
          <button type="button" className={primaryClass} onClick={submitToday}>
            {s.logAtTime}
          </button>
          <button type="button" className={presetClass} onClick={() => setMode("presets")}>
            {s.back}
          </button>
        </div>
      )}

      {mode === "datetime" && (
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
              {s.dateTimeLabel}
            </span>
            <input
              type="date"
              required
              value={dateValue}
              lang={locale}
              onChange={(e) => setDateValue(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-zinc-300 bg-white px-3 text-zinc-900 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </label>
          {wheels}
          <button type="button" className={primaryClass} onClick={submitDateTime}>
            {s.logAtDateTime}
          </button>
          <button type="button" className={presetClass} onClick={() => setMode("presets")}>
            {s.back}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </Modal>
  );
}
