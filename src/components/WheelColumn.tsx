"use client";

import { useEffect, useRef } from "react";

const ITEM_HEIGHT = 40;
const VISIBLE_HEIGHT = 160;
const CENTER_PAD = (VISIBLE_HEIGHT - ITEM_HEIGHT) / 2;

export interface WheelOption {
  value: number;
  label: string;
}

interface WheelColumnProps {
  options: WheelOption[];
  value: number;
  onChange: (value: number) => void;
  ariaLabel: string;
  /** 列の下に添える単位ラベル(時・分など) */
  unit?: string;
}

/**
 * スクロール(ドラム)式の数値ピッカー1列。
 * scroll-snapで中央の値が選択される。クリック/タップでも選べる。
 */
export default function WheelColumn({
  options,
  value,
  onChange,
  ariaLabel,
  unit,
}: WheelColumnProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 外部からの値変更(チップ選択など)をスクロール位置に反映する
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const index = options.findIndex((o) => o.value === value);
    if (index < 0) return;
    const target = index * ITEM_HEIGHT;
    // ユーザーがスナップ整定中の微差では動かさない
    if (Math.abs(el.scrollTop - target) > ITEM_HEIGHT / 2 + 1) {
      el.scrollTo({ top: target });
    }
  }, [value, options]);

  const handleScroll = () => {
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      const el = scrollRef.current;
      if (!el) return;
      const index = Math.min(
        options.length - 1,
        Math.max(0, Math.round(el.scrollTop / ITEM_HEIGHT)),
      );
      if (options[index] && options[index].value !== value) {
        onChange(options[index].value);
      }
    }, 140);
  };

  const scrollToIndex = (index: number) => {
    scrollRef.current?.scrollTo({ top: index * ITEM_HEIGHT, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 rounded-xl bg-indigo-50 dark:bg-indigo-500/15"
          style={{ top: CENTER_PAD, height: ITEM_HEIGHT }}
        />
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          role="listbox"
          aria-label={ariaLabel}
          className="relative snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ height: VISIBLE_HEIGHT, paddingTop: CENTER_PAD, paddingBottom: CENTER_PAD }}
        >
          {options.map((option, index) => {
            const selected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(option.value);
                  scrollToIndex(index);
                }}
                className={`flex w-16 snap-center items-center justify-center text-lg tabular-nums transition-colors ${
                  selected
                    ? "font-semibold text-zinc-900 dark:text-zinc-50"
                    : "text-zinc-400 dark:text-zinc-500"
                }`}
                style={{ height: ITEM_HEIGHT }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
      {unit && (
        <span className="text-xs text-zinc-500 dark:text-zinc-400">{unit}</span>
      )}
    </div>
  );
}
