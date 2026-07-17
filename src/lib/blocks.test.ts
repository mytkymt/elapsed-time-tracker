import { describe, expect, it } from "vitest";
import { blockView, isBlockOverThreshold, MAX_BLOCKS } from "./blocks";

const MIN = 60_000;

describe("blockView", () => {
  it("経過0はブロック0個+空の進行中ブロック", () => {
    const v = blockView(0);
    expect(v.fullBlocks).toBe(0);
    expect(v.partialFraction).toBe(0);
    expect(v.visible).toBe(true);
    expect(v.overflowing).toBe(false);
  });

  it("45分は満ブロック1個+半分進行中", () => {
    const v = blockView(45 * MIN);
    expect(v.fullBlocks).toBe(1);
    expect(v.partialFraction).toBeCloseTo(0.5);
  });

  it("3時間41分は満ブロック7個+進行中", () => {
    const v = blockView((3 * 60 + 41) * MIN);
    expect(v.fullBlocks).toBe(7);
    expect(v.partialFraction).toBeCloseTo(11 / 30);
  });

  it("16時間で上限に達し、超過分は省略表示になる", () => {
    const v = blockView(17 * 60 * MIN);
    expect(v.fullBlocks).toBe(MAX_BLOCKS);
    expect(v.partialFraction).toBe(0);
    expect(v.overflowing).toBe(true);
    expect(v.visible).toBe(true);
  });

  it("24時間以上はブロック表示しない", () => {
    expect(blockView(24 * 60 * MIN).visible).toBe(false);
    expect(blockView(23 * 60 * MIN).visible).toBe(true);
  });

  it("しきい値が30分の倍数なら線の位置を返す", () => {
    expect(blockView(60 * MIN, 240).tickAfter).toBe(8);
    expect(blockView(60 * MIN, 90).tickAfter).toBe(3);
    expect(blockView(60 * MIN, 100).tickAfter).toBeNull();
    expect(blockView(60 * MIN, null).tickAfter).toBeNull();
  });
});

describe("isBlockOverThreshold", () => {
  it("しきい値を越えた領域のブロックだけ true", () => {
    expect(isBlockOverThreshold(7, 240)).toBe(false); // 3.5〜4時間目のブロック
    expect(isBlockOverThreshold(8, 240)).toBe(true); // 4〜4.5時間目のブロック
    expect(isBlockOverThreshold(0, null)).toBe(false);
  });
});
