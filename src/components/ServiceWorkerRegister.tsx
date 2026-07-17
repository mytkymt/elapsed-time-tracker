"use client";

import { useEffect } from "react";

/** 本番ビルドでのみ Service Worker を登録する(開発時は HMR と干渉するため) */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // 登録失敗時もアプリ本体は動作する
    });
  }, []);
  return null;
}
