import type { ActivityInput } from "./types";
import type { Locale } from "./i18n";

/** 初回起動時に候補として表示するテンプレート */
const TEMPLATES: Record<Locale, ActivityInput[]> = {
  ja: [
    { name: "起きてから", buttonLabel: "いま起きた", icon: "☀️", isDayAnchor: true },
    { name: "仕事を始めてから", buttonLabel: "仕事を開始", icon: "💻", thresholdMinutes: 480 },
    { name: "ご飯を食べてから", buttonLabel: "食べた", icon: "🍚", thresholdMinutes: 300 },
    { name: "休憩してから", buttonLabel: "休憩した", icon: "☕", thresholdMinutes: 90 },
    { name: "水を飲んでから", buttonLabel: "飲んだ", icon: "💧", thresholdMinutes: 120 },
    { name: "薬を飲んでから", buttonLabel: "服薬した", icon: "💊", thresholdMinutes: 480 },
  ],
  en: [
    { name: "Since waking up", buttonLabel: "Just woke up", icon: "☀️", isDayAnchor: true },
    { name: "Since starting work", buttonLabel: "Started work", icon: "💻", thresholdMinutes: 480 },
    { name: "Since last meal", buttonLabel: "Just ate", icon: "🍚", thresholdMinutes: 300 },
    { name: "Since last break", buttonLabel: "Took a break", icon: "☕", thresholdMinutes: 90 },
    { name: "Since drinking water", buttonLabel: "Drank water", icon: "💧", thresholdMinutes: 120 },
    { name: "Since last meds", buttonLabel: "Took meds", icon: "💊", thresholdMinutes: 480 },
  ],
};

export function templatesFor(locale: Locale): ActivityInput[] {
  return TEMPLATES[locale];
}

/** 後方互換(既存テスト用)。日本語テンプレート */
export const INITIAL_TEMPLATES = TEMPLATES.ja;
