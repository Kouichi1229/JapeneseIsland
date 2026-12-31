/**
 * 金澤茶街・懸浮金色向下箭頭（▼）的純幾何與節奏。
 *
 * 箭頭只出現在「見習進度」對應的那一間店面門前光圈正上方，
 * 上下平滑緩慢浮動；浮動曲線與高度集中在這裡，3D 元件只貼數值。
 */
import { TEA_STREET_STATIONS, type TeaStreetStationId } from './teaStreetLayout';

export const TEA_STREET_GUIDE_ARROW = {
  /** 光圈正上方的最低／最高點。 */
  baseY: 1.62,
  bobAmplitude: 0.17,
  bobSeconds: 2.6,
  /** 箭頭本體：倒立的四角錐，正面看就是 ▼。 */
  radius: 0.24,
  height: 0.42,
  shaftRadius: 0.055,
  shaftHeight: 0.22,
  color: '#f5c451',
  emissive: '#b57b18',
  emissiveIntensity: 1.35,
} as const;

/** 0 → 1 → 0 的平滑上下浮動，週期 bobSeconds，起點在最低點。 */
export function guideArrowOffset(elapsed: number): number {
  const { bobAmplitude, bobSeconds } = TEA_STREET_GUIDE_ARROW;
  const phase = (elapsed / bobSeconds) * Math.PI * 2;
  return (1 - Math.cos(phase)) * 0.5 * bobAmplitude;
}

/** 箭頭中心的世界座標：站點光圈正上方。 */
export function guideArrowAnchor(stationId: TeaStreetStationId): [number, number, number] {
  const station = TEA_STREET_STATIONS.find((entry) => entry.id === stationId);
  const [x, z] = station?.marker ?? [0, 0];
  return [x, TEA_STREET_GUIDE_ARROW.baseY, z];
}

/** 只有當前目標店舖要顯示箭頭；河岸佈告板與已完成站點都不顯示。 */
export function guideArrowStation(
  target: TeaStreetStationId | null,
): TeaStreetStationId | null {
  if (!target || target === 'board') return null;
  return target;
}
