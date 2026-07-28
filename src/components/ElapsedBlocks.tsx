"use client";

import { blockView, isBlockOverThreshold } from "@/lib/blocks";
import { formatMinutes } from "@/lib/format";
import { useI18n } from "./LocaleProvider";

interface ElapsedBlocksProps {
  elapsedMs: number;
  thresholdMinutes: number | null;
}

/**
 * 経過時間を30分ブロックで表示する。
 * 目安が設定されていれば、その長さぶんの空スロット(枠)を先に描き、
 * 経過とともに埋まっていく。枠を越えた分は琥珀色で外側に伸びる。
 * 数値表示の補助となる視覚表現のため、スクリーンリーダーには公開しない。
 */
export default function ElapsedBlocks({ elapsedMs, thresholdMinutes }: ElapsedBlocksProps) {
  const { s, locale } = useI18n();
  const view = blockView(elapsedMs, thresholdMinutes);
  if (!view.visible) return null;

  const hours = Math.floor(elapsedMs / 3_600_000);
  const frame = view.frameSlots ?? 0;
  const partialIndex = view.overflowing ? -1 : view.fullBlocks;
  // 枠は空でも描く。枠の外は埋まった(埋まりつつある)スロットだけ描く
  const total = Math.max(frame, partialIndex + 1);

  const slots = [];
  for (let i = 0; i < total; i++) {
    const inFrame = i < frame;
    const filled = i < view.fullBlocks;
    const isPartial = i === partialIndex;
    if (!inFrame && !filled && !isPartial) break;

    const over = isBlockOverThreshold(i, thresholdMinutes);
    const fillColor = over
      ? "bg-amber-400 dark:bg-amber-500/80"
      : "bg-indigo-400 dark:bg-indigo-500/80";
    const gap = i % 2 === 1 ? "mr-1.5" : "mr-0.5";

    if (filled) {
      slots.push(<span key={i} className={`h-5 w-3.5 rounded-[3px] ${fillColor} ${gap}`} />);
    } else if (isPartial) {
      slots.push(
        <span
          key={i}
          className={`relative h-5 w-3.5 overflow-hidden rounded-[3px] ${gap} ${
            inFrame
              ? "border border-zinc-300 bg-transparent dark:border-zinc-700"
              : "bg-zinc-200 dark:bg-zinc-800"
          }`}
        >
          <span
            className={`absolute inset-y-0 left-0 ${
              over
                ? "bg-amber-300 dark:bg-amber-500/60"
                : "bg-indigo-300 dark:bg-indigo-500/60"
            }`}
            style={{ width: `${Math.round(view.partialFraction * 100)}%` }}
          />
        </span>,
      );
    } else {
      // まだ埋まっていない枠のスロット
      slots.push(
        <span
          key={i}
          className={`h-5 w-3.5 rounded-[3px] border border-zinc-300 dark:border-zinc-700 ${gap}`}
        />,
      );
    }
  }

  return (
    <div aria-hidden="true" className="mt-2.5 flex flex-wrap items-center gap-y-1">
      {slots}
      {view.overflowing && (
        <span className="ml-1 text-xs text-zinc-400 dark:text-zinc-500">{s.overflowLabel}</span>
      )}
      {!view.overflowing && (hours >= 1 || frame > 0) && (
        <span className="ml-1.5 text-xs text-zinc-400 dark:text-zinc-500">
          {hours >= 1 && s.hourOrdinal(hours + 1)}
          {hours >= 1 && thresholdMinutes !== null && "・"}
          {thresholdMinutes !== null && s.guide(formatMinutes(thresholdMinutes, locale))}
        </span>
      )}
    </div>
  );
}
