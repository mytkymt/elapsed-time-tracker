"use client";

import { useEffect, useState } from "react";

/**
 * 現在時刻を intervalMs ごとに更新して返す。
 * 表示更新は画面上のみで行い、サーバー通信は発生しない。
 */
export function useNow(intervalMs: number): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs);
    // タブ復帰時は即座に再計算する(スリープ中は setInterval が止まるため)
    const onVisible = () => {
      if (document.visibilityState === "visible") setNow(new Date());
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [intervalMs]);

  return now;
}
