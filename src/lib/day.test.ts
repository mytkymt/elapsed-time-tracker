import { describe, expect, it } from "vitest";
import { dayPosition } from "./day";

const HOUR = 3_600_000;

describe("dayPosition (1日=16時間)", () => {
  it("起きた直後は朝で、割合0", () => {
    const p = dayPosition(0);
    expect(p.phase).toBe("morning");
    expect(p.fraction).toBe(0);
    expect(p.tenths).toBe(0);
  });

  it("4時間未満は朝、4〜8時間は昼", () => {
    expect(dayPosition(3 * HOUR).phase).toBe("morning");
    expect(dayPosition(5 * HOUR).phase).toBe("midday");
  });

  it("9.6時間(6割)は夕方", () => {
    const p = dayPosition(9.6 * HOUR);
    expect(p.phase).toBe("evening");
    expect(p.tenths).toBe(6);
  });

  it("13時間は夜", () => {
    expect(dayPosition(13 * HOUR).phase).toBe("night");
  });

  it("16時間を超えたら超過扱いで、帯は満タンで止まる", () => {
    const p = dayPosition(18 * HOUR);
    expect(p.phase).toBe("over");
    expect(p.fraction).toBe(1);
  });

  it("日の長さは変更できる", () => {
    expect(dayPosition(5 * HOUR, 8).phase).toBe("evening");
  });
});
