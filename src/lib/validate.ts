export type DateError = "invalid" | "future";

/** 過去の時刻のみ許可する。問題があればエラー種別を返す(文言はi18n側で解決) */
export function pastDateError(date: Date): DateError | null {
  if (Number.isNaN(date.getTime())) return "invalid";
  if (date.getTime() > Date.now()) return "future";
  return null;
}

export function minutesAgo(minutes: number): Date {
  return new Date(Date.now() - minutes * 60_000);
}
