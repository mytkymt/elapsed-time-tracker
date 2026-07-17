/** 過去の時刻のみ許可する。問題があればエラーメッセージを返す */
export function pastDateError(date: Date): string | null {
  if (Number.isNaN(date.getTime())) return "時刻を正しく入力してください";
  if (date.getTime() > Date.now()) return "未来の時刻は指定できません";
  return null;
}

export function minutesAgo(minutes: number): Date {
  return new Date(Date.now() - minutes * 60_000);
}
