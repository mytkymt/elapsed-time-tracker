import type { DayPosition } from "./day";
import { formatMinutes, type TimeLocale } from "./format";

export type Locale = TimeLocale;

export const LOCALE_STORAGE_KEY = "elapsed-tracker:locale";

/** UI文字列カタログ。関数エントリは引数から文を組み立てる */
export interface Strings {
  appTitle: string;
  add: string;
  addItem: string;
  noItems: string;
  loading: string;
  share: string;
  shareCopied: string;
  languageToggleAria: string;

  recordNow: (buttonLabel: string) => string;
  recordNowAria: (buttonLabel: string) => string;
  justRecorded: string;
  pickTime: string;
  pickTimeAria: (buttonLabel: string) => string;
  noRecordBig: string;
  noRecordYet: string;
  lastRecorded: (formatted: string) => string;
  exceededBadge: (formattedThreshold: string) => string;
  menuAria: (name: string) => string;
  menuOpsAria: (name: string) => string;
  menuHistory: string;
  menuEdit: string;
  menuUp: string;
  menuDown: string;
  menuDelete: string;

  hourOrdinal: (hour: number) => string;
  guide: (formattedThreshold: string) => string;
  overflowLabel: string;

  daybandTitle: string;
  daybandWake: (time: string) => string;
  daybandPhases: [string, string, string, string];
  dayLabel: (pos: DayPosition) => string;

  undoMessage: (buttonLabel: string) => string;
  undoButton: string;

  deleteActivityConfirm: (name: string, count: number) => string;
  deleteRecordConfirm: (formatted: string) => string;

  historyTitle: (name: string) => string;
  historyEmpty: string;
  sincePrevious: (interval: string) => string;
  edit: string;
  del: string;
  save: string;
  cancel: string;
  editRecordAria: (formatted: string) => string;
  deleteRecordAria: (formatted: string) => string;

  timePickerTitle: (buttonLabel: string) => string;
  logNowOption: string;
  minutesAgo: (minutes: number) => string;
  oneHourAgo: string;
  enterTodayTime: string;
  pickDateTime: string;
  back: string;
  logAtTime: string;
  logAtDateTime: string;
  todayTimeLabel: string;
  dateTimeLabel: string;
  hourWheelLabel: string;
  minuteWheelLabel: string;
  errorFuture: string;
  errorInvalid: string;

  formAddTitle: string;
  formEditTitle: string;
  formName: string;
  formNamePlaceholder: string;
  formButtonLabel: string;
  formButtonLabelPlaceholder: string;
  formIcon: string;
  formIconPick: (emoji: string) => string;
  formIconInputAria: string;
  formSeconds: string;
  formDayAnchor: string;
  formDayAnchorDesc: string;
  formThreshold: string;
  formThresholdDesc: string;
  formNotify: string;
  formSubmitAdd: string;
  formSubmitSave: string;

  templateTitle: string;
  templateTagline1: string;
  templateTagline2: string;
  templateLegend: string;
  startWithSelected: (count: number) => string;
  startEmpty: string;
}

export const STRINGS: Record<Locale, Strings> = {
  ja: {
    appTitle: "経過時間トラッカー",
    add: "追加",
    addItem: "＋ 項目を追加",
    noItems: "まだ項目がありません。\n右上の「追加」から作成できます。",
    loading: "読み込み中",
    share: "このアプリをシェア",
    shareCopied: "リンクをコピーしました",
    languageToggleAria: "Switch to English",

    recordNow: (label) => label,
    recordNowAria: (label) => `いま「${label}」を記録`,
    justRecorded: "記録しました",
    pickTime: "時刻を指定",
    pickTimeAria: (label) => `「${label}」を時刻を指定して記録`,
    noRecordBig: "記録なし",
    noRecordYet: "まだ記録がありません",
    lastRecorded: (formatted) => `最終記録: ${formatted}`,
    exceededBadge: (t) => `${t}を超過`,
    menuAria: (name) => `${name} のメニュー`,
    menuOpsAria: (name) => `${name} の操作`,
    menuHistory: "履歴を見る",
    menuEdit: "編集",
    menuUp: "上へ移動",
    menuDown: "下へ移動",
    menuDelete: "削除…",

    hourOrdinal: (hour) => `${hour}時間目`,
    guide: (t) => `目安${t}`,
    overflowLabel: "+16時間ぶん以上",

    daybandTitle: "きょうの現在地",
    daybandWake: (time) => `起床 ${time}`,
    daybandPhases: ["朝", "昼", "夕方", "夜"],
    dayLabel: (pos) => {
      if (pos.phase === "over") return "1日ぶんの時間を越えました";
      if (pos.tenths === 0) return "1日が始まったばかりです";
      const phrase = {
        morning: "まだ朝の時間帯です",
        midday: "昼の時間帯です",
        evening: "夕方に入っています",
        night: "夜に入っています",
      }[pos.phase];
      return `1日の${pos.tenths}割が過ぎました — ${phrase}`;
    },

    undoMessage: (label) => `「${label}」を記録しました`,
    undoButton: "元に戻す",

    deleteActivityConfirm: (name, count) =>
      `「${name}」を削除しますか?\n記録履歴 ${count} 件もすべて削除されます。この操作は元に戻せません。`,
    deleteRecordConfirm: (formatted) => `${formatted} の記録を削除しますか?`,

    historyTitle: (name) => `${name} の履歴`,
    historyEmpty: "まだ記録がありません。",
    sincePrevious: (interval) => `前回から ${interval}`,
    edit: "修正",
    del: "削除",
    save: "保存",
    cancel: "取消",
    editRecordAria: (formatted) => `${formatted} の記録を修正`,
    deleteRecordAria: (formatted) => `${formatted} の記録を削除`,

    timePickerTitle: (label) => `「${label}」を記録`,
    logNowOption: "今すぐ",
    minutesAgo: (minutes) => `${minutes}分前`,
    oneHourAgo: "1時間前",
    enterTodayTime: "今日の時刻を入力…",
    pickDateTime: "日付と時刻を指定…",
    back: "戻る",
    logAtTime: "この時刻で記録",
    logAtDateTime: "この日時で記録",
    todayTimeLabel: "今日の時刻",
    dateTimeLabel: "日付",
    hourWheelLabel: "時",
    minuteWheelLabel: "分",
    errorFuture: "未来の時刻は指定できません",
    errorInvalid: "時刻を正しく入力してください",

    formAddTitle: "項目を追加",
    formEditTitle: "項目を編集",
    formName: "活動名(必須)",
    formNamePlaceholder: "例: ご飯を食べてから",
    formButtonLabel: "ボタンに表示する文言",
    formButtonLabelPlaceholder: "例: 食べた(空欄なら活動名を使用)",
    formIcon: "アイコン",
    formIconPick: (emoji) => `アイコン ${emoji} を選択`,
    formIconInputAria: "アイコン(絵文字を入力)",
    formSeconds: "秒単位で表示する",
    formDayAnchor: "「きょうの現在地」の起点にする",
    formDayAnchorDesc: "起床など、1日の始まりになる項目に設定します(1つだけ)",
    formThreshold: "経過時間の目安を設定する",
    formThresholdDesc: "目安ぶんの枠が先に表示され、経過とともに埋まります",
    formNotify: "超過時にブラウザ通知(タブを開いている間のみ)",
    formSubmitAdd: "追加",
    formSubmitSave: "保存",

    templateTitle: "経過時間トラッカー",
    templateTagline1: "「最後に◯◯してから何時間?」をひと目で。",
    templateTagline2: "まずは記録したい項目を選んでください。あとから追加・編集できます。",
    templateLegend: "記録する項目を選択",
    startWithSelected: (count) => `選んだ${count}件で始める`,
    startEmpty: "空の状態で始める",
  },

  en: {
    appTitle: "Elapsed Time Tracker",
    add: "Add",
    addItem: "+ Add item",
    noItems: "No items yet.\nUse “Add” in the top right to create one.",
    loading: "Loading",
    share: "Share this app",
    shareCopied: "Link copied",
    languageToggleAria: "日本語に切り替える",

    recordNow: (label) => label,
    recordNowAria: (label) => `Log “${label}” now`,
    justRecorded: "Logged",
    pickTime: "Pick a time",
    pickTimeAria: (label) => `Log “${label}” at a chosen time`,
    noRecordBig: "No record",
    noRecordYet: "Nothing logged yet",
    lastRecorded: (formatted) => `Last: ${formatted}`,
    exceededBadge: (t) => `${t} over`,
    menuAria: (name) => `Menu for ${name}`,
    menuOpsAria: (name) => `Actions for ${name}`,
    menuHistory: "History",
    menuEdit: "Edit",
    menuUp: "Move up",
    menuDown: "Move down",
    menuDelete: "Delete…",

    hourOrdinal: (hour) => `hour ${hour}`,
    guide: (t) => `target ${t}`,
    overflowLabel: "+16h or more",

    daybandTitle: "Today so far",
    daybandWake: (time) => `Woke ${time}`,
    daybandPhases: ["Morning", "Midday", "Evening", "Night"],
    dayLabel: (pos) => {
      if (pos.phase === "over") return "Past a full day’s length";
      if (pos.tenths === 0) return "Your day just started";
      const phrase = {
        morning: "still morning",
        midday: "midday now",
        evening: "heading into evening",
        night: "into the night",
      }[pos.phase];
      return `${pos.tenths * 10}% of your day has passed — ${phrase}`;
    },

    undoMessage: (label) => `Logged “${label}”`,
    undoButton: "Undo",

    deleteActivityConfirm: (name, count) =>
      `Delete “${name}”?\nAll ${count} logged records will also be deleted. This cannot be undone.`,
    deleteRecordConfirm: (formatted) => `Delete the record from ${formatted}?`,

    historyTitle: (name) => `History of ${name}`,
    historyEmpty: "Nothing logged yet.",
    sincePrevious: (interval) => `${interval} since previous`,
    edit: "Edit",
    del: "Delete",
    save: "Save",
    cancel: "Cancel",
    editRecordAria: (formatted) => `Edit the record from ${formatted}`,
    deleteRecordAria: (formatted) => `Delete the record from ${formatted}`,

    timePickerTitle: (label) => `Log “${label}”`,
    logNowOption: "Now",
    minutesAgo: (minutes) => `${minutes} min ago`,
    oneHourAgo: "1 hour ago",
    enterTodayTime: "Enter today’s time…",
    pickDateTime: "Pick date and time…",
    back: "Back",
    logAtTime: "Log at this time",
    logAtDateTime: "Log at this date",
    todayTimeLabel: "Today at",
    dateTimeLabel: "Date",
    hourWheelLabel: "h",
    minuteWheelLabel: "min",
    errorFuture: "Time can’t be in the future",
    errorInvalid: "Enter a valid time",

    formAddTitle: "Add item",
    formEditTitle: "Edit item",
    formName: "Activity name (required)",
    formNamePlaceholder: "e.g. Since last meal",
    formButtonLabel: "Button label",
    formButtonLabelPlaceholder: "e.g. Just ate (defaults to the name)",
    formIcon: "Icon",
    formIconPick: (emoji) => `Choose icon ${emoji}`,
    formIconInputAria: "Icon (type an emoji)",
    formSeconds: "Show seconds",
    formDayAnchor: "Use as the “Today so far” anchor",
    formDayAnchorDesc: "For the item that starts your day, like waking up (only one)",
    formThreshold: "Set a target duration",
    formThresholdDesc: "The target appears as an empty frame that fills up as time passes",
    formNotify: "Notify when over target (only while the tab is open)",
    formSubmitAdd: "Add",
    formSubmitSave: "Save",

    templateTitle: "Elapsed Time Tracker",
    templateTagline1: "See at a glance how long it’s been since anything.",
    templateTagline2: "Pick what you want to track — you can add and edit items later.",
    templateLegend: "Choose items to track",
    startWithSelected: (count) => `Start with ${count} selected`,
    startEmpty: "Start empty",
  },
};

/** 保存済みロケール、なければブラウザ言語から判定 */
export function detectLocale(storage?: Storage, nav?: Navigator): Locale {
  try {
    const stored = (storage ?? localStorage).getItem(LOCALE_STORAGE_KEY);
    if (stored === "ja" || stored === "en") return stored;
  } catch {
    // ignore
  }
  const lang = (nav ?? navigator).language ?? "ja";
  return lang.toLowerCase().startsWith("ja") ? "ja" : "en";
}

/** 目安のクイック選択チップ(共通) */
export function thresholdChips(locale: Locale): { label: string; value: number }[] {
  return [90, 120, 240, 480].map((value) => ({
    value,
    label: formatMinutes(value, locale),
  }));
}
