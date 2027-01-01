/**
 * 四大古剎「專屬文化體驗」的純資料（施工單 1/2 任務 C）。
 *
 * 淺草・金龍古寺維持基礎五步參拜（山門 → 常香爐 → 108 除夜鐘 → 大本堂 → 納經所）；
 * 另外三座古剎各有招牌互動，玩家走過一次基礎流程後，切換到京都／奈良／鎌倉
 * 只要完成該寺的招牌互動就能在納經所直接領印，不必重跑同一套五步。
 *
 * 3D 地標的位置集中在 `TEMPLE_SIGNATURE_LAYOUT`，場景元件與守門測試共用，
 * 元件內不得硬寫座標。本檔不得引入 React、Three.js 或瀏覽器 API。
 */
import type { TempleGoshuinId } from './templeGoshuin';

/** 專屬體驗種類；`none` 代表這座古剎沒有額外互動（淺草走基礎五步）。 */
export type TempleSignatureKind = 'none' | 'otowa-springs' | 'daibutsu-pillar' | 'hase-buddha';

/** 音羽三泉的三道泉水。 */
export type TempleSpringId = 'health' | 'study' | 'match';

export interface TempleSpring {
  id: TempleSpringId;
  /** 泉名（日文漢字，印在石瓢旁）。 */
  nameJa: string;
  color: string;
}

export const TEMPLE_SPRINGS: readonly TempleSpring[] = [
  { id: 'health', nameJa: '健康', color: '#6fa8c8' },
  { id: 'study', nameJa: '学業', color: '#8fc0a0' },
  { id: 'match', nameJa: '良縁', color: '#c49ac0' },
];

/** 每座古剎對應的專屬體驗。 */
export const TEMPLE_SIGNATURE_KINDS: Record<TempleGoshuinId, TempleSignatureKind> = {
  'asakusa-kinryu': 'none',
  'kyoto-otowa': 'otowa-springs',
  'nara-daibutsu': 'daibutsu-pillar',
  'kamakura-hase': 'hase-buddha',
  'joya-108-bell': 'none',
};

export function templeSignatureKind(templeId: string): TempleSignatureKind {
  return (TEMPLE_SIGNATURE_KINDS as Record<string, TempleSignatureKind>)[templeId] ?? 'none';
}

/** 這座古剎是否有「專屬體驗一鍵直達領印」。 */
export function templeHasSignature(templeId: string): boolean {
  return templeSignatureKind(templeId) !== 'none';
}

/**
 * 專屬地標的擺位（島嶼本地座標，單位公尺）。
 *
 * 全部落在「大本堂正面」：南側空地放立像與泉水，正面上方懸出清水舞台。
 * 這些是觀賞用的量體，不新增碰撞箱——它們都貼在大本堂基壇與鐘樓石階旁的
 * 空地，玩家走的石板參道與石階淨寬不受影響。
 */
export const TEMPLE_SIGNATURE_LAYOUT = {
  /**
   * 清水舞台：從大本堂正面懸出、架在參道南側坡地上的木造平台。
   *
   * 平台底面高於角色頭頂（`deckY` = 3.25m），下方就是音羽三泉；
   * 四根巨型木柱從島面撐起整座舞台，玩家走的石板參道淨寬完全不受影響。
   * 舞台刻意收在納經所招牌（`x` 31.65～33.15）的左側：右側兩根懸造柱退到
   * 牌面左緣之外，招牌三個字從任何角度看都不會被柱子切掉。
   */
  otowaStage: {
    x: 29.7, z: 1.9, deckY: 3.25, halfWidth: 1.55, halfDepth: 1.45,
    thickness: 0.2, railHeight: 0.52, pillarRadius: 0.12,
  },
  /** 音羽三泉：大本堂正面南側的三個石泉（整組收在舞台底板正下方）。 */
  otowaSprings: [
    { id: 'health' as TempleSpringId, x: 29.35, z: 1.05 },
    { id: 'study' as TempleSpringId, x: 30.05, z: 0.95 },
    { id: 'match' as TempleSpringId, x: 30.75, z: 1.05 },
  ],
  /** 奈良・大佛古寺：青銅大佛像與大佛鼻孔木柱。 */
  daibutsu: { x: 30.7, z: 1.9, baseRadius: 0.52, height: 2.5 },
  pillar: { x: 29.95, z: 1.35, radius: 0.22, height: 1.55 },
  /** 鎌倉・長谷古寺：露天青銅大佛（坐像）與參道兩側的紫陽花叢。 */
  haseBuddha: { x: 30.7, z: 1.95, baseHalfWidth: 0.72, baseHalfDepth: 0.52, height: 2.2 },
  hydrangeas: [
    { x: 19.8, z: 1.9, scale: 1 },
    { x: 21.4, z: 2.1, scale: 0.86 },
    { x: 23.2, z: 1.9, scale: 1.08 },
    { x: 25.0, z: 2.1, scale: 0.9 },
    { x: 26.6, z: 1.9, scale: 1 },
    { x: 19.8, z: 8.1, scale: 0.94 },
    { x: 21.6, z: 7.9, scale: 1.06 },
    { x: 23.4, z: 8.1, scale: 0.88 },
    { x: 25.2, z: 7.9, scale: 1 },
    { x: 26.8, z: 8.1, scale: 0.92 },
  ],
} as const;

/** 紫陽花的藍紫色系（鎌倉六月花季）。 */
export const TEMPLE_HYDRANGEA_COLORS: readonly string[] = ['#7b8fd4', '#9a86d0', '#6f9ed6', '#b58ad2'];
