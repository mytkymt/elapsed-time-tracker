"use client";

import { useState } from "react";
import Modal from "./Modal";
import type { Activity, ActivityInput } from "@/lib/types";

interface ActivityFormDialogProps {
  open: boolean;
  /** null なら新規追加、指定があれば編集 */
  editing: Activity | null;
  onSubmit: (input: ActivityInput) => void;
  onClose: () => void;
}

const ICON_SUGGESTIONS = ["☀️", "💻", "🍚", "☕", "💧", "💊", "🛁", "🏃", "😴", "📚", "🚬", "⏱️"];

export default function ActivityFormDialog({
  open,
  editing,
  onSubmit,
  onClose,
}: ActivityFormDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={editing ? "項目を編集" : "項目を追加"}>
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
  const [name, setName] = useState(editing?.name ?? "");
  const [buttonLabel, setButtonLabel] = useState(editing?.buttonLabel ?? "");
  const [icon, setIcon] = useState(editing?.icon ?? "⏱️");
  const [showSeconds, setShowSeconds] = useState(editing?.showSeconds ?? false);
  const [thresholdEnabled, setThresholdEnabled] = useState(
    editing?.thresholdMinutes != null,
  );
  const [thresholdMinutes, setThresholdMinutes] = useState(
    editing?.thresholdMinutes ?? 240,
  );
  const [notifyEnabled, setNotifyEnabled] = useState(editing?.notifyEnabled ?? false);
  const [isDayAnchor, setIsDayAnchor] = useState(editing?.isDayAnchor ?? false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({
      name,
      buttonLabel: buttonLabel.trim() || name,
      icon,
      showSeconds,
      thresholdMinutes: thresholdEnabled ? thresholdMinutes : null,
      notifyEnabled: thresholdEnabled && notifyEnabled,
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
        <span className={labelClass}>活動名(必須)</span>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例: ご飯を食べてから"
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>ボタンに表示する文言</span>
        <input
          type="text"
          value={buttonLabel}
          onChange={(e) => setButtonLabel(e.target.value)}
          placeholder="例: 食べた(空欄なら活動名を使用)"
          className={inputClass}
        />
      </label>

      <fieldset className="flex flex-col gap-1.5">
        <legend className={labelClass}>アイコン</legend>
        <div className="flex flex-wrap items-center gap-1.5">
          {ICON_SUGGESTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => setIcon(emoji)}
              aria-label={`アイコン ${emoji} を選択`}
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
            aria-label="アイコン(絵文字を入力)"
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
        <span className={labelClass}>秒単位で表示する</span>
      </label>

      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isDayAnchor}
          onChange={(e) => setIsDayAnchor(e.target.checked)}
          className="mt-0.5 size-5 accent-indigo-600"
        />
        <span className={labelClass}>
          「きょうの現在地」の起点にする
          <span className="block text-xs font-normal text-zinc-500 dark:text-zinc-400">
            起床など、1日の始まりになる項目に設定します(1つだけ)
          </span>
        </span>
      </label>

      <div className="flex flex-col gap-2 rounded-xl border border-zinc-200 p-3 dark:border-zinc-700">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={thresholdEnabled}
            onChange={(e) => setThresholdEnabled(e.target.checked)}
            className="size-5 accent-indigo-600"
          />
          <span className={labelClass}>
            経過時間の目安を設定する
            <span className="block text-xs font-normal text-zinc-500 dark:text-zinc-400">
              目安ぶんの枠が先に表示され、経過とともに埋まります
            </span>
          </span>
        </label>
        {thresholdEnabled && (
          <>
            <label className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={10080}
                value={thresholdMinutes}
                onChange={(e) => setThresholdMinutes(Number(e.target.value))}
                aria-label="目安の分数"
                className={`${inputClass} w-28`}
              />
              <span className="text-sm text-zinc-600 dark:text-zinc-300">
                分を超えたら強調表示
              </span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "90分", value: 90 },
                { label: "2時間", value: 120 },
                { label: "4時間", value: 240 },
                { label: "8時間", value: 480 },
              ].map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setThresholdMinutes(preset.value)}
                  className="rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  {preset.label}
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
              <span className={labelClass}>
                超過時にブラウザ通知(タブを開いている間のみ)
              </span>
            </label>
          </>
        )}
      </div>

      <button
        type="submit"
        className="min-h-12 rounded-xl bg-indigo-600 px-4 font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
      >
        {editing ? "保存" : "追加"}
      </button>
    </form>
  );
}
