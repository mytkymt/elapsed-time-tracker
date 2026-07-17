import { describe, expect, it } from "vitest";
import { dayPosition } from "./day";

const HOUR = 3_600_000;

describe("dayPosition (1日=16時間)", () => {
  it("起きた直後は朝で、始まったばかりの文言", () => {
    const p = dayPosition(0);
    expect(p.phase).toBe("朝");
    expect(p.fraction).toBe(0);
    expect(p.label).toBe("1日が始まったばかりです");
  });

  it("4時間未満は朝、4〜8時間は昼", () => {
    expect(dayPosition(3 * HOUR).phase).toBe("朝");
    expect(dayPosition(5 * HOUR).phase).toBe("昼");
  });

  it("9.6時間(6割)は夕方で、割合の文言を出す", () => {
    const p = dayPosition(9.6 * HOUR);
    expect(p.phase).toBe("夕方");
    expect(p.label).toBe("1日の6割が過ぎました — 夕方に入っています");
  });

  it("13時間は夜", () => {
    expect(dayPosition(13 * HOUR).phase).toBe("夜");
  });

  it("16時間を超えたら超過扱いで、帯は満タンで止まる", () => {
    const p = dayPosition(18 * HOUR);
    expect(p.phase).toBe("超過");
    expect(p.fraction).toBe(1);
    expect(p.label).toBe("1日ぶんの時間を越えました");
  });

  it("日の長さは変更できる", () => {
    expect(dayPosition(5 * HOUR, 8).phase).toBe("夕方");
  });
});
