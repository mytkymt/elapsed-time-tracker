"use client";

import { blockView, isBlockOverThreshold } from "@/lib/blocks";

interface ElapsedBlocksProps {
  elapsedMs: number;
  thresholdMinutes: number | null;
}

/**
 * 経過時間を30分ブロックの積み上げとして表示する。
 * 数値表示の補助となる視覚表現のため、スクリーンリーダーには公開しない。
 */
export default function ElapsedBlocks({ elapsedMs, thresholdMinutes }: ElapsedBlocksProps) {
  const view = blockView(elapsedMs, thresholdMinutes);
  if (!view.visible) return null;

  const hours = Math.floor(elapsedMs / 3_600_000);

  const blocks = [];
  for (let i = 0; i < view.fullBlocks; i++) {
    blocks.push(
      <span
        key={i}
        className={`h-5 w-3.5 rounded-[3px] ${
          isBlockOverThreshold(i, thresholdMinutes)
            ? "bg-amber-400 dark:bg-amber-500/80"
            : "bg-indigo-400 dark:bg-indigo-500/80"
        } ${i % 2 === 1 ? "mr-1.5" : "mr-0.5"}`}
      />,
    );
    if (view.tickAfter === i + 1) {
      blocks.push(
        <span key={`tick-${i}`} className="mr-1.5 -ml-1 h-7 w-0.5 rounded bg-amber-600 dark:bg-amber-400" />,
      );
    }
  }
  if (!view.overflowing) {
    blocks.push(
      <span
        key="partial"
        className="relative mr-0.5 h-5 w-3.5 overflow-hidden rounded-[3px] bg-zinc-200 dark:bg-zinc-800"
      >
        <span
          className={`absolute inset-y-0 left-0 ${
            isBlockOverThreshold(view.fullBlocks, thresholdMinutes)
              ? "bg-amber-300 dark:bg-amber-500/50"
              : "bg-indigo-300 dark:bg-indigo-500/50"
          }`}
          style={{ width: `${Math.round(view.partialFraction * 100)}%` }}
        />
      </span>,
    );
  }

  return (
    <div aria-hidden="true" className="mt-2.5 flex flex-wrap items-center gap-y-1">
      {blocks}
      {view.overflowing && (
        <span className="ml-1 text-xs text-zinc-400 dark:text-zinc-500">+16時間ぶん以上</span>
      )}
      {!view.overflowing && hours >= 1 && (
        <span className="ml-1.5 text-xs text-zinc-400 dark:text-zinc-500">
          {hours + 1}時間目
        </span>
      )}
    </div>
  );
}
