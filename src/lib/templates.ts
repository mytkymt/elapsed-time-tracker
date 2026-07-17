import type { ActivityInput } from "./types";

/** 初回起動時に候補として表示するテンプレート */
export const INITIAL_TEMPLATES: ActivityInput[] = [
  { name: "起きてから", buttonLabel: "いま起きた", icon: "☀️", isDayAnchor: true },
  { name: "仕事を始めてから", buttonLabel: "仕事を開始", icon: "💻", thresholdMinutes: 480 },
  { name: "ご飯を食べてから", buttonLabel: "食べた", icon: "🍚", thresholdMinutes: 300 },
  { name: "休憩してから", buttonLabel: "休憩した", icon: "☕", thresholdMinutes: 90 },
  { name: "水を飲んでから", buttonLabel: "飲んだ", icon: "💧", thresholdMinutes: 120 },
  { name: "薬を飲んでから", buttonLabel: "服薬した", icon: "💊", thresholdMinutes: 480 },
];
