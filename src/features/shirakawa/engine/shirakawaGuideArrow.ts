/**
 * 白川鄉主線「懸浮金色向下箭頭（▼）」的高度與浮動節奏（純計算）。
 *
 * 箭頭只出現在當前主線站點的 NPC 頭頂正上方，上下平滑緩慢浮動；
 * 浮動曲線、箭頭尺寸與錨點集中在這裡，3D 元件只貼數值。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { ShirakawaNpc } from '../../../data/shirakawa/npcs';
import { shirakawaNpcGroundY } from './shirakawaNpcPlacement';

export const SHIRAKAWA_GUIDE_ARROW = {
  /** 箭頭中心離頭頂的距離。 */
  baseOffsetY: 0.52,
  bobAmplitude: 0.16,
  bobSeconds: 2.6,
  /** 倒立四角錐：正面看就是 ▼。 */
  radius: 0.22,
  height: 0.4,
  shaftRadius: 0.05,
  shaftHeight: 0.2,
  color: '#f5c451',
  emissive: '#b57b18',
  emissiveIntensity: 1.35,
} as const;

/** 0 → 1 → 0 的平滑上下浮動，週期 bobSeconds，起點在最低點。 */
export function shirakawaGuideArrowOffset(elapsed: number): number {
  const { bobAmplitude, bobSeconds } = SHIRAKAWA_GUIDE_ARROW;
  const phase = (elapsed / bobSeconds) * Math.PI * 2;
  return (1 - Math.cos(phase)) * 0.5 * bobAmplitude;
}

/** 箭頭中心的世界座標：NPC 頭頂正上方。 */
export function shirakawaGuideArrowAnchor(npc: ShirakawaNpc): [number, number, number] {
  const ground = shirakawaNpcGroundY(npc);
  return [npc.x, ground + npc.height + SHIRAKAWA_GUIDE_ARROW.baseOffsetY, npc.z];
}

/** 箭頭是否要顯示：只有當前主線站點的 NPC 才掛箭頭。 */
export function shirakawaGuideArrowTarget(
  npc: ShirakawaNpc | null,
  currentStation: number,
): ShirakawaNpc | null {
  if (!npc || npc.station === null) return null;
  return npc.station === currentStation ? npc : null;
}
