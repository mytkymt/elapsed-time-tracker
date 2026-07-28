export type TimeLocale = "ja" | "en";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const EN_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * 経過ミリ秒を「48秒」「12分」「1時間05分」「2日3時間」(ja)、
 * "48s" "12m" "1h 05m" "2d 3h" (en) の形式にする。
 * showSeconds が有効な場合のみ、1時間未満で秒を表示する。
 * 未来時刻(負値)は 0 として扱う。
 */
export function formatElapsed(
  ms: number,
  showSeconds = false,
  locale: TimeLocale = "ja",
): string {
  const elapsed = Math.max(0, ms);
  const days = Math.floor(elapsed / DAY);
  const hours = Math.floor((elapsed % DAY) / HOUR);
  const minutes = Math.floor((elapsed % HOUR) / MINUTE);
  const seconds = Math.floor((elapsed % MINUTE) / 1000);

  if (locale === "en") {
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${pad2(minutes)}m`;
    if (showSeconds) {
      if (minutes > 0) return `${minutes}m ${pad2(seconds)}s`;
      return `${seconds}s`;
    }
    if (minutes > 0) return `${minutes}m`;
    return "<1m";
  }

  if (days > 0) return `${days}日${hours}時間`;
  if (hours > 0) return `${hours}時間${pad2(minutes)}分`;
  if (showSeconds) {
    if (minutes > 0) return `${minutes}分${pad2(seconds)}秒`;
    return `${seconds}秒`;
  }
  if (minutes > 0) return `${minutes}分`;
  return "1分未満";
}

/** 分数を「90分」「2時間」「2時間30分」/ "90m" "2h" "2h 30m" と簡潔に表す */
export function formatMinutes(minutes: number, locale: TimeLocale = "ja"): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (locale === "en") {
    if (minutes < 60) return `${minutes}m`;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }
  if (minutes < 60) return `${minutes}分`;
  return m === 0 ? `${h}時間` : `${h}時間${m}分`;
}

/** 「2026年7月17日 12:32」 / "Jul 17, 2026, 12:32" */
export function formatFullDateTime(date: Date, locale: TimeLocale = "ja"): string {
  const time = `${date.getHours()}:${pad2(date.getMinutes())}`;
  if (locale === "en") {
    return `${EN_MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}, ${time}`;
  }
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${time}`;
}

/** 一覧用の短い表記。「今日 12:32」「昨日 19:21」「7月16日 19:21」 / "Today 12:32" 等 */
export function formatLastRecorded(
  date: Date,
  now: Date,
  locale: TimeLocale = "ja",
): string {
  const time = `${date.getHours()}:${pad2(date.getMinutes())}`;
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayDiff = Math.round((startOfDay(now) - startOfDay(date)) / DAY);

  if (locale === "en") {
    if (dayDiff === 0) return `Today ${time}`;
    if (dayDiff === 1) return `Yesterday ${time}`;
    if (date.getFullYear() === now.getFullYear()) {
      return `${EN_MONTHS[date.getMonth()]} ${date.getDate()}, ${time}`;
    }
    return formatFullDateTime(date, locale);
  }

  if (dayDiff === 0) return `今日 ${time}`;
  if (dayDiff === 1) return `昨日 ${time}`;
  if (date.getFullYear() === now.getFullYear()) {
    return `${date.getMonth() + 1}月${date.getDate()}日 ${time}`;
  }
  return formatFullDateTime(date, locale);
}

/** 履歴の間隔表示用 */
export function formatInterval(ms: number, locale: TimeLocale = "ja"): string {
  return formatElapsed(ms, true, locale);
}

/** datetime-local input 用のローカル時刻文字列 (YYYY-MM-DDTHH:mm) */
export function toDatetimeLocalValue(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** date input 用 (YYYY-MM-DD) */
export function toDateValue(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** time input 用 (HH:mm) */
export function toTimeValue(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}
