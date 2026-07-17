/** 経過時間を30分ブロックの積み上げとして表現するための計算 */

export const BLOCK_MINUTES = 30;
/** 表示するブロックの上限(16時間ぶん)。超えたら「+」で示す */
export const MAX_BLOCKS = 32;
/** これ以上経過したらブロック表示自体をやめる(数字表示に任せる) */
export const BLOCK_DISPLAY_LIMIT_MS = 24 * 60 * 60 * 1000;

const BLOCK_MS = BLOCK_MINUTES * 60_000;

export interface BlockView {
  /** 満たされたブロックの数 */
  fullBlocks: number;
  /** 進行中ブロックの充填率 (0〜1)。上限到達時は 0 */
  partialFraction: number;
  /** 上限を超えて省略しているか */
  overflowing: boolean;
  /** ブロック表示をするか(24時間未満のみ) */
  visible: boolean;
  /** しきい値の線を置く位置(このブロック数の直後)。30分の倍数でなければ null */
  tickAfter: number | null;
}

export function blockView(
  elapsedMs: number,
  thresholdMinutes: number | null = null,
): BlockView {
  const ms = Math.max(0, elapsedMs);
  const visible = ms < BLOCK_DISPLAY_LIMIT_MS;
  let fullBlocks = Math.floor(ms / BLOCK_MS);
  let partialFraction = (ms % BLOCK_MS) / BLOCK_MS;
  let overflowing = false;
  if (fullBlocks >= MAX_BLOCKS) {
    fullBlocks = MAX_BLOCKS;
    partialFraction = 0;
    overflowing = true;
  }
  const tickAfter =
    thresholdMinutes !== null &&
    thresholdMinutes % BLOCK_MINUTES === 0 &&
    thresholdMinutes / BLOCK_MINUTES <= MAX_BLOCKS
      ? thresholdMinutes / BLOCK_MINUTES
      : null;
  return { fullBlocks, partialFraction, overflowing, visible, tickAfter };
}

/** i番目(0始まり)のブロックがしきい値を越えた領域かどうか */
export function isBlockOverThreshold(
  index: number,
  thresholdMinutes: number | null,
): boolean {
  if (thresholdMinutes === null) return false;
  return (index + 1) * BLOCK_MINUTES > thresholdMinutes;
}
