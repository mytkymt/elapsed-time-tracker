"use client";

import { useState } from "react";
import Modal from "./Modal";
import WheelColumn from "./WheelColumn";
import type { Activity, ActivityInput } from "@/lib/types";
import { thresholdChips } from "@/lib/i18n";
import { useI18n } from "./LocaleProvider";

interface ActivityFormDialogProps {
  open: boolean;
  /** null なら新規追加、指定があれば編集 */
  editing: Activity | null;
  onSubmit: (input: ActivityInput) => void;
  onClose: () => void;
}

const ICON_SUGGESTIONS = ["☀️", "💻", "🍚", "☕", "💧", "💊", "🛁", "🏃", "😴", "📚", "🚬", "⏱️"];

const THRESHOLD_HOUR_OPTIONS = Array.from({ length: 25 }, (_, h) => ({
  value: h,
  label: String(h),
}));
const THRESHOLD_MINUTE_OPTIONS = [0, 15, 30, 45].map((m) => ({
  value: m,
  label: String(m).padStart(2, "0"),
}));

export default function ActivityFormDialog({
  open,
  editing,
  onSubmit,
  onClose,
}: ActivityFormDialogProps) {
  return (
    <ModalWithForm open={open} editing={editing} onSubmit={onSubmit} onClose={onClose} />
  );
}

function ModalWithForm({ open, editing, onSubmit, onClose }: ActivityFormDialogProps) {
  const { s } = useI18n();
  return (
    <Modal open={open} onClose={onClose} title={editing ? s.formEditTitle : s.formAddTitle}>
      {open && (
        // key で開くたびに再マウントし、編集対象の値でフォームを初期化する
        <ActivityFormFields
          key={editing?.id ?? "new"}
          editing={editing}
          onSubmit={onSubmit}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function ActivityFormFields({
  editing,
  onSubmit,
  onClose,
}: Omit<ActivityFormDialogProps, "open">) {
  const { s, locale } = useI18n();
  const [name, setName] = useState(editing?.name ?? "");
  const [buttonLabel, setButtonLabel] = useState(editing?.buttonLabel ?? "");
  const [icon, setIcon] = useState(editing?.icon ?? "⏱️");
  const [showSeconds, setShowSeconds] = useState(editing?.showSeconds ?? false);
  const [thresholdEnabled, setThresholdEnabled] = useState(
    editing?.thresholdMinutes != null,
  );
  const initialThreshold = editing?.thresholdMinutes ?? 240;
  const [thresholdHours, setThresholdHours] = useState(Math.floor(initialThreshold / 60));
  const [thresholdMins, setThresholdMins] = useState(
    (Math.round((initialThreshold % 60) / 15) * 15) % 60,
  );
  const [notifyEnabled, setNotifyEnabled] = useState(editing?.notifyEnabled ?? false);
  const [isDayAnchor, setIsDayAnchor] = useState(editing?.isDayAnchor ?? false);

  const thresholdTotal = thresholdHours * 60 + thresholdMins;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({
      name,
      buttonLabel: buttonLabel.trim() || name,
      icon,
      showSeconds,
      thresholdMinutes: thresholdEnabled && thresholdTotal > 0 ? thresholdTotal : null,
      notifyEnabled: thresholdEnabled && thresholdTotal > 0 && notifyEnabled,
      isDayAnchor,
    });
    onClose();
  };

  const requestNotify = async (checked: boolean) => {
    setNotifyEnabled(checked);
    if (checked && typeof Notification !== "undefined" && Notification.permission === "default") {
      await Notification.requestPermission();
    }
  };

  const inputClass =
    "min-h-12 w-full rounded-xl border border-zinc-300 bg-white px-3 text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500";
  const labelClass = "text-sm font-medium text-zinc-600 dark:text-zinc-300";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>{s.formName}</span>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={s.formNamePlaceholder}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>{s.formButtonLabel}</span>
        <input
          type="text"
          value={buttonLabel}
          onChange={(e) => setButtonLabel(e.target.value)}
          placeholder={s.formButtonLabelPlaceholder}
          className={inputClass}
        />
      </label>

      <fieldset className="flex flex-col gap-1.5">
        <legend className={labelClass}>{s.formIcon}</legend>
        <div className="flex flex-wrap items-center gap-1.5">
          {ICON_SUGGESTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => setIcon(emoji)}
              aria-label={s.formIconPick(emoji)}
              aria-pressed={icon === emoji}
              className={`grid size-10 place-items-center rounded-xl border text-xl transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                icon === emoji
                  ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500 dark:bg-indigo-500/15"
                  : "border-zinc-200 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              }`}
            >
              {emoji}
            </button>
          ))}
          <input
            type="text"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            aria-label={s.formIconInputAria}
            className={`${inputClass} w-16 min-h-10 text-center text-xl`}
          />
        </div>
      </fieldset>

      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={showSeconds}
          onChange={(e) => setShowSeconds(e.target.checked)}
          className="size-5 accent-indigo-600"
        />
        <span className={labelClass}>{s.formSeconds}</span>
      </label>

      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isDayAnchor}
          onChange={(e) => setIsDayAnchor(e.target.checked)}
          className="mt-0.5 size-5 accent-indigo-600"
        />
        <span className={labelClass}>
          {s.formDayAnchor}
          <span className="block text-xs font-normal text-zinc-500 dark:text-zinc-400">
            {s.formDayAnchorDesc}
          </span>
        </span>
      </label>

      <div className="flex flex-col gap-2 rounded-xl border border-zinc-200 p-3 dark:border-zinc-700">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={thresholdEnabled}
            onChange={(e) => setThresholdEnabled(e.target.checked)}
            className="mt-0.5 size-5 accent-indigo-600"
          />
          <span className={labelClass}>
            {s.formThreshold}
            <span className="block text-xs font-normal text-zinc-500 dark:text-zinc-400">
              {s.formThresholdDesc}
            </span>
          </span>
        </label>
        {thresholdEnabled && (
          <>
            <div className="flex items-center justify-center gap-2">
              <WheelColumn
                options={THRESHOLD_HOUR_OPTIONS}
                value={thresholdHours}
                onChange={setThresholdHours}
                ariaLabel={s.hourWheelLabel}
                unit={s.hourWheelLabel}
              />
              <span className="pb-5 text-2xl font-semibold text-zinc-400 dark:text-zinc-500">:</span>
              <WheelColumn
                options={THRESHOLD_MINUTE_OPTIONS}
                value={thresholdMins}
                onChange={setThresholdMins}
                ariaLabel={s.minuteWheelLabel}
                unit={s.minuteWheelLabel}
              />
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {thresholdChips(locale).map((chip) => (
                <button
                  key={chip.value}
                  type="button"
                  onClick={() => {
                    setThresholdHours(Math.floor(chip.value / 60));
                    setThresholdMins(chip.value % 60);
                  }}
                  className="rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={notifyEnabled}
                onChange={(e) => requestNotify(e.target.checked)}
                className="size-5 accent-indigo-600"
              />
              <span className={labelClass}>{s.formNotify}</span>
            </label>
          </>
        )}
      </div>

      <button
        type="submit"
        className="min-h-12 rounded-xl bg-indigo-600 px-4 font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
      >
        {editing ? s.formSubmitSave : s.formSubmitAdd}
      </button>
    </form>
  );
}
