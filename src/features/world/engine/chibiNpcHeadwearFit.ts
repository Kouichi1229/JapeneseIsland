/**
 * 和菓子店主頭巾（ハチマキ）的配戴高度（純計算）。
 *
 * 布帽只包住髮際線以上的頭頂，額前布帶壓在髮際線上緣：
 * 動森 Q 版的大眼睛、粉紅鼻丘與微笑嘴型全部完整露出，不會被布邊遮掉。
 * 尺寸單位與 `ChibiHead` 的頭殼本地座標一致（頭殼半徑 0.42，
 * 外層 `ChibiNpcHead` 再乘上 `CHIBI_NPC_RIG.headScale`）。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

/** 頭殼半徑（與 `ChibiHead` 的 `HEAD_RADIUS` 一致）。 */
export const CHIBI_HEAD_LOCAL_RADIUS = 0.42;

/** 髮際線（瀏海下緣）高度：頭巾下緣一定要停在這裡之上。 */
export const CHIBI_NPC_HAIRLINE_Y = 0.11;

/** 五官層眼睛的最高點：布帽下緣必須高於這條線，眼睛才不會被吃掉。 */
export const CHIBI_NPC_EYE_TOP_Y = 0.07;

export const CHIBI_NPC_HEAD_SCARF = {
  /** 布帽球半徑：略大於頭殼，布料貼在頭髮外層。 */
  radius: 0.46,
  /** 布帽球心高度：與頭心同高，帽體才會貼著頭型。 */
  centerY: 0,
  /** 球冠張角：只蓋住髮際線以上的頭頂（0.39π ≈ 70°）。 */
  polarLength: Math.PI * 0.39,
  /** 額前布帶：壓在布帽下緣的髮際線上。 */
  bandRadius: 0.442,
  bandThickness: 0.032,
  /** 後腦小結的位置。 */
  knotY: 0.14,
  knotZ: -0.45,
} as const;

/** 布帽下緣高度：一定高於髮際線與眼睛，五官完整露出。 */
export const CHIBI_NPC_HEAD_SCARF_EDGE_Y = CHIBI_NPC_HEAD_SCARF.centerY
  + CHIBI_NPC_HEAD_SCARF.radius * Math.cos(CHIBI_NPC_HEAD_SCARF.polarLength);

/** 額前布帶高度：與布帽下緣齊平，視覺上把頭巾收在髮際線上。 */
export const CHIBI_NPC_HEAD_SCARF_BAND_Y = CHIBI_NPC_HEAD_SCARF_EDGE_Y;
