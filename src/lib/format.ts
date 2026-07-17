const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * 経過ミリ秒を「48秒」「12分」「1時間05分」「2日3時間」の形式にする。
 * showSeconds が有効な場合のみ、1時間未満で秒を表示する。
 * 未来時刻(負値)は 0 として扱う。
 */
export function formatElapsed(ms: number, showSeconds = false): string {
  const elapsed = Math.max(0, ms);
  const days = Math.floor(elapsed / DAY);
  const hours = Math.floor((elapsed % DAY) / HOUR);
  const minutes = Math.floor((elapsed % HOUR) / MINUTE);
  const seconds = Math.floor((elapsed % MINUTE) / 1000);

  if (days > 0) return `${days}日${hours}時間`;
  if (hours > 0) return `${hours}時間${pad2(minutes)}分`;
  if (showSeconds) {
    if (minutes > 0) return `${minutes}分${pad2(seconds)}秒`;
    return `${seconds}秒`;
  }
  if (minutes > 0) return `${minutes}分`;
  return "1分未満";
}

/** 分数を「90分」「2時間」「2時間30分」のように簡潔に表す(設定値の表示用) */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}分`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}時間` : `${h}時間${m}分`;
}

/** 「2026年7月17日 12:32」形式 */
export function formatFullDateTime(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${pad2(date.getMinutes())}`;
}

/** 一覧用の短い表記。「今日 12:32」「昨日 19:21」「7月16日 19:21」「2025年12月30日 8:00」 */
export function formatLastRecorded(date: Date, now: Date): string {
  const time = `${date.getHours()}:${pad2(date.getMinutes())}`;
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayDiff = Math.round((startOfDay(now) - startOfDay(date)) / DAY);

  if (dayDiff === 0) return `今日 ${time}`;
  if (dayDiff === 1) return `昨日 ${time}`;
  if (date.getFullYear() === now.getFullYear()) {
    return `${date.getMonth() + 1}月${date.getDate()}日 ${time}`;
  }
  return formatFullDateTime(date);
}

/** 履歴の間隔表示用。「4時間12分」「2日3時間」 */
export function formatInterval(ms: number): string {
  return formatElapsed(ms, true);
}

/** datetime-local input 用のローカル時刻文字列 (YYYY-MM-DDTHH:mm) */
export function toDatetimeLocalValue(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** time input 用 (HH:mm) */
export function toTimeValue(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}
