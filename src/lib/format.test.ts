import { describe, expect, it } from "vitest";
import {
  formatElapsed,
  formatFullDateTime,
  formatLastRecorded,
  toDatetimeLocalValue,
} from "./format";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

describe("formatElapsed", () => {
  it("秒表示が有効なら1分未満を秒で表示する", () => {
    expect(formatElapsed(48_000, true)).toBe("48秒");
    expect(formatElapsed(0, true)).toBe("0秒");
  });

  it("秒表示が有効なら1時間未満を分+秒で表示する", () => {
    expect(formatElapsed(12 * MIN + 34_000, true)).toBe("12分34秒");
  });

  it("秒表示が無効なら分単位で表示する", () => {
    expect(formatElapsed(12 * MIN, false)).toBe("12分");
    expect(formatElapsed(36 * MIN + 59_000, false)).toBe("36分");
  });

  it("1分未満(秒表示なし)は「1分未満」", () => {
    expect(formatElapsed(48_000, false)).toBe("1分未満");
  });

  it("1時間以上は「X時間MM分」で分をゼロ埋めする", () => {
    expect(formatElapsed(1 * HOUR + 25 * MIN, false)).toBe("1時間25分");
    expect(formatElapsed(1 * HOUR + 5 * MIN, false)).toBe("1時間05分");
    expect(formatElapsed(2 * HOUR + 18 * MIN, false)).toBe("2時間18分");
  });

  it("1日以上は「X日Y時間」", () => {
    expect(formatElapsed(2 * DAY + 3 * HOUR + 30 * MIN, false)).toBe("2日3時間");
  });

  it("秒表示が有効でも1時間以上は同じ形式", () => {
    expect(formatElapsed(2 * DAY + 3 * HOUR, true)).toBe("2日3時間");
    expect(formatElapsed(1 * HOUR + 5 * MIN, true)).toBe("1時間05分");
  });

  it("未来時刻(負値)は0として扱う", () => {
    expect(formatElapsed(-5_000, true)).toBe("0秒");
    expect(formatElapsed(-5_000, false)).toBe("1分未満");
  });
});

describe("formatFullDateTime", () => {
  it("年月日と時刻を表示する", () => {
    expect(formatFullDateTime(new Date(2026, 6, 17, 12, 32))).toBe(
      "2026年7月17日 12:32",
    );
    expect(formatFullDateTime(new Date(2026, 6, 17, 7, 5))).toBe(
      "2026年7月17日 7:05",
    );
  });
});

describe("formatLastRecorded", () => {
  const now = new Date(2026, 6, 17, 14, 0);

  it("同じ日は「今日」", () => {
    expect(formatLastRecorded(new Date(2026, 6, 17, 12, 32), now)).toBe("今日 12:32");
  });

  it("前日は「昨日」(深夜0時をまたぐ場合も含む)", () => {
    expect(formatLastRecorded(new Date(2026, 6, 16, 23, 59), now)).toBe("昨日 23:59");
  });

  it("同じ年は月日を表示", () => {
    expect(formatLastRecorded(new Date(2026, 6, 10, 19, 21), now)).toBe(
      "7月10日 19:21",
    );
  });

  it("別の年は年も表示", () => {
    expect(formatLastRecorded(new Date(2025, 11, 30, 8, 0), now)).toBe(
      "2025年12月30日 8:00",
    );
  });
});

describe("toDatetimeLocalValue", () => {
  it("datetime-local 形式のローカル時刻文字列を返す", () => {
    expect(toDatetimeLocalValue(new Date(2026, 0, 5, 9, 7))).toBe("2026-01-05T09:07");
  });
});
