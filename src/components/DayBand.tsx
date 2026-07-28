"use client";

import { dayPosition } from "@/lib/day";
import { formatElapsed, toTimeValue } from "@/lib/format";
import { useI18n } from "./LocaleProvider";

interface DayBandProps {
  /** 起点(起床など)の記録時刻 */
  anchorAt: Date;
  now: Date;
}

/** 起床からの経過を「1日の中の現在地」として帯で示す */
export default function DayBand({ anchorAt, now }: DayBandProps) {
  const { s, locale } = useI18n();
  const elapsedMs = now.getTime() - anchorAt.getTime();
  const pos = dayPosition(elapsedMs);
  const percent = Math.round(pos.fraction * 100);

  return (
    <section
      aria-label={s.daybandTitle}
      className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
          {s.daybandTitle}
        </h2>
        <span className="text-xs text-zinc-400 dark:text-zinc-500">
          {s.daybandWake(toTimeValue(anchorAt))} ・ {formatElapsed(elapsedMs, false, locale)}
        </span>
      </div>

      <div
        aria-hidden="true"
        className="relative mt-3 h-3.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
      >
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-emerald-400 dark:bg-emerald-500/80"
          style={{ width: `${percent}%` }}
        />
        <div
          className="absolute -inset-y-0.5 w-[3px] rounded bg-zinc-900 dark:bg-zinc-100"
          style={{ left: `calc(${percent}% - 1px)` }}
        />
      </div>
      <div
        aria-hidden="true"
        className="mt-1.5 flex justify-between text-[11px] text-zinc-400 dark:text-zinc-500"
      >
        {s.daybandPhases.map((phase) => (
          <span key={phase}>{phase}</span>
        ))}
      </div>

      <p className="mt-2.5 text-sm text-zinc-800 dark:text-zinc-200">{s.dayLabel(pos)}</p>
    </section>
  );
}
