/** 起床時刻を起点に「1日の中の現在地」を計算する */

export const DEFAULT_DAY_LENGTH_HOURS = 16;

export type DayPhase = "morning" | "midday" | "evening" | "night" | "over";

export interface DayPosition {
  /** 1日(起床〜就寝目安)に対する経過割合。表示用に 0〜1 にクランプ */
  fraction: number;
  phase: DayPhase;
  /** 経過割合(10分率、0〜10)。文言生成用 */
  tenths: number;
}

export function dayPosition(
  elapsedMs: number,
  dayLengthHours: number = DEFAULT_DAY_LENGTH_HOURS,
): DayPosition {
  const raw = Math.max(0, elapsedMs) / (dayLengthHours * 3_600_000);
  const phase: DayPhase =
    raw > 1
      ? "over"
      : raw < 0.25
        ? "morning"
        : raw < 0.5
          ? "midday"
          : raw < 0.75
            ? "evening"
            : "night";
  const tenths = Math.min(10, Math.round(raw * 10));
  return { fraction: Math.min(1, raw), phase, tenths };
}
