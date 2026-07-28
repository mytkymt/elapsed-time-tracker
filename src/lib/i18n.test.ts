import { describe, expect, it } from "vitest";
import { STRINGS, detectLocale, LOCALE_STORAGE_KEY } from "./i18n";
import { dayPosition } from "./day";
import { formatElapsed, formatLastRecorded, formatMinutes } from "./format";

const HOUR = 3_600_000;
const MIN = 60_000;

describe("英語の経過時間フォーマット", () => {
  it("formatElapsed", () => {
    expect(formatElapsed(48_000, true, "en")).toBe("48s");
    expect(formatElapsed(12 * MIN + 34_000, true, "en")).toBe("12m 34s");
    expect(formatElapsed(12 * MIN, false, "en")).toBe("12m");
    expect(formatElapsed(1 * HOUR + 5 * MIN, false, "en")).toBe("1h 05m");
    expect(formatElapsed(2 * 24 * HOUR + 3 * HOUR, false, "en")).toBe("2d 3h");
    expect(formatElapsed(30_000, false, "en")).toBe("<1m");
  });

  it("formatMinutes", () => {
    expect(formatMinutes(45, "en")).toBe("45m");
    expect(formatMinutes(90, "en")).toBe("1h 30m");
    expect(formatMinutes(120, "en")).toBe("2h");
    expect(formatMinutes(150, "en")).toBe("2h 30m");
  });

  it("formatLastRecorded", () => {
    const now = new Date(2026, 6, 17, 14, 0);
    expect(formatLastRecorded(new Date(2026, 6, 17, 12, 32), now, "en")).toBe(
      "Today 12:32",
    );
    expect(formatLastRecorded(new Date(2026, 6, 16, 23, 59), now, "en")).toBe(
      "Yesterday 23:59",
    );
    expect(formatLastRecorded(new Date(2026, 6, 10, 19, 21), now, "en")).toBe(
      "Jul 10, 19:21",
    );
  });
});

describe("dayLabel", () => {
  it("日本語: 割合+時間帯", () => {
    expect(STRINGS.ja.dayLabel(dayPosition(9.6 * HOUR))).toBe(
      "1日の6割が過ぎました — 夕方に入っています",
    );
    expect(STRINGS.ja.dayLabel(dayPosition(0))).toBe("1日が始まったばかりです");
    expect(STRINGS.ja.dayLabel(dayPosition(18 * HOUR))).toBe(
      "1日ぶんの時間を越えました",
    );
  });

  it("英語: パーセント+時間帯", () => {
    expect(STRINGS.en.dayLabel(dayPosition(9.6 * HOUR))).toBe(
      "60% of your day has passed — heading into evening",
    );
    expect(STRINGS.en.dayLabel(dayPosition(0))).toBe("Your day just started");
  });
});

describe("detectLocale", () => {
  const fakeStorage = (value: string | null): Storage =>
    ({ getItem: () => value }) as unknown as Storage;
  const fakeNav = (language: string): Navigator =>
    ({ language }) as unknown as Navigator;

  it("保存済みロケールを優先する", () => {
    expect(detectLocale(fakeStorage("en"), fakeNav("ja-JP"))).toBe("en");
    expect(detectLocale(fakeStorage("ja"), fakeNav("en-US"))).toBe("ja");
  });

  it("未保存ならブラウザ言語から判定する", () => {
    expect(detectLocale(fakeStorage(null), fakeNav("ja-JP"))).toBe("ja");
    expect(detectLocale(fakeStorage(null), fakeNav("en-US"))).toBe("en");
    expect(detectLocale(fakeStorage(null), fakeNav("fr-FR"))).toBe("en");
  });

  it("ストレージキーが定義されている", () => {
    expect(LOCALE_STORAGE_KEY).toBe("elapsed-tracker:locale");
  });
});
