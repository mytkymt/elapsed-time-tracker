/** 起床時刻を起点に「1日の中の現在地」を計算する */

export const DEFAULT_DAY_LENGTH_HOURS = 16;

export type DayPhase = "朝" | "昼" | "夕方" | "夜" | "超過";

export interface DayPosition {
  /** 1日(起床〜就寝目安)に対する経過割合。表示用に 0〜1 にクランプ */
  fraction: number;
  phase: DayPhase;
  /** 「1日の6割が過ぎました — 夕方に入っています」のような文 */
  label: string;
}

const PHASE_LABELS: Record<Exclude<DayPhase, "超過">, string> = {
  朝: "まだ朝の時間帯です",
  昼: "昼の時間帯です",
  夕方: "夕方に入っています",
  夜: "夜に入っています",
};

export function dayPosition(
  elapsedMs: number,
  dayLengthHours: number = DEFAULT_DAY_LENGTH_HOURS,
): DayPosition {
  const raw = Math.max(0, elapsedMs) / (dayLengthHours * 3_600_000);
  const phase: DayPhase =
    raw > 1 ? "超過" : raw < 0.25 ? "朝" : raw < 0.5 ? "昼" : raw < 0.75 ? "夕方" : "夜";
  const tenths = Math.min(10, Math.round(raw * 10));

  let label: string;
  if (phase === "超過") {
    label = "1日ぶんの時間を越えました";
  } else if (tenths === 0) {
    label = "1日が始まったばかりです";
  } else {
    label = `1日の${tenths}割が過ぎました — ${PHASE_LABELS[phase]}`;
  }

  return { fraction: Math.min(1, raw), phase, label };
}
