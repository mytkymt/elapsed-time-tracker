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
  /**
   * 目安(しきい値)から作る「枠」のスロット数。
   * 埋まる前から背景に空スロットとして表示され、残りが見える。
   * 目安未設定なら null
   */
  frameSlots: number | null;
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
  const frameSlots =
    thresholdMinutes !== null
      ? Math.min(Math.ceil(thresholdMinutes / BLOCK_MINUTES), MAX_BLOCKS)
      : null;
  return { fullBlocks, partialFraction, overflowing, visible, frameSlots };
}

/** i番目(0始まり)のブロックがしきい値を越えた領域かどうか */
export function isBlockOverThreshold(
  index: number,
  thresholdMinutes: number | null,
): boolean {
  if (thresholdMinutes === null) return false;
  return (index + 1) * BLOCK_MINUTES > thresholdMinutes;
}
