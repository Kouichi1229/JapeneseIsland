/**
 * 六位角色的專屬定情信物資料（純資料層）。
 *
 * 每件信物在 Lv.5 滿溢紅心告白事件結束時解鎖，寫進 `jli-love-island` 的
 * `unlockedKeepsakes`；玩家可在衣櫃「✨ 裝飾品」分頁試穿，裝備狀態存於
 * `jli-character`／`jli-progress` 的外觀欄位 `equippedKeepsake`。
 * 3D 程序化模型在 `components/world/keepsakeModels.tsx`，本檔不碰 Three.js。
 */
import type { LoveNpcId } from './types';

/** 信物在角色身上的掛載位置。 */
export type LoveKeepsakeSlot = 'head' | 'hair' | 'waist-right' | 'waist-left' | 'neck' | 'chest';

export type LoveKeepsakeSpec = {
  /** 等於角色 ID，方便與 `LoveNpcId` 直接對應。 */
  id: LoveNpcId;
  emoji: string;
  nameZh: string;
  nameJa: string;
  nameEn: string;
  slot: LoveKeepsakeSlot;
  slotZh: string;
  descZh: string;
  descEn: string;
  /** 3D 模型的主要點綴色。 */
  accent: string;
  /** 解鎖所需親密度等級。 */
  unlockLevel: 5;
};

export const LOVE_KEEPSAKES: LoveKeepsakeSpec[] = [
  {
    id: 'haru',
    emoji: '🌼',
    nameZh: '洋甘菊花冠',
    nameJa: 'カモミールの花冠',
    nameEn: 'Chamomile flower crown',
    slot: 'head',
    slotZh: '頭頂花冠',
    descZh: '花田涼亭編成的洋甘菊花冠，隨微風輕輕晃動。',
    descEn: 'A chamomile crown woven at the flower gazebo, swaying in the breeze.',
    accent: '#f6d98a',
    unlockLevel: 5,
  },
  {
    id: 'momo',
    emoji: '🍓',
    nameZh: '草莓雙星髮夾',
    nameJa: 'いちごの双星ヘアピン',
    nameEn: 'Strawberry twin-star hairpin',
    slot: 'hair',
    slotZh: '瀏海側邊',
    descZh: '跨運河紅橋上收到的草莓雙星髮夾，會微微發光。',
    descEn: 'A strawberry twin-star hairpin from the red canal bridge, faintly glowing.',
    accent: '#f07b96',
    unlockLevel: 5,
  },
  {
    id: 'ren',
    emoji: '🎐',
    nameZh: '小太陽玻璃風鈴吊飾',
    nameJa: '小さな太陽のガラス風鈴',
    nameEn: 'Little sun glass wind chime',
    slot: 'waist-right',
    slotZh: '腰間右側',
    descZh: '風鈴工坊吹製的琥珀金小太陽玻璃風鈴，移動時淡金短冊會物理鐘擺搖晃。',
    descEn: 'An amber-gold glass sun chime blown at the workshop; its pale-gold strip swings as you walk.',
    accent: '#f7b733',
    unlockLevel: 5,
  },
  {
    id: 'kotoha',
    emoji: '🎀',
    nameZh: '紅結姻緣御守掛飾',
    nameJa: '紅結びの縁結び御守',
    nameEn: 'Red-knot matchmaking charm',
    slot: 'waist-left',
    slotZh: '腰間左側',
    descZh: '紅結神社的巫女親手縫製的御守，走動時會輕輕擺盪。',
    descEn: 'A charm sewn by the shrine maiden, swinging gently as you walk.',
    accent: '#d9484f',
    unlockLevel: 5,
  },
  {
    id: 'reina',
    emoji: '🎧',
    nameZh: '夜海星光頸掛耳機',
    nameJa: '夜海の星ライト・ヘッドホン',
    nameEn: 'Night-sea starlight headphones',
    slot: 'neck',
    slotZh: '頸部胸前',
    descZh: '星光舞台歌姬的頸掛耳機，耳罩外圈流轉著紫星光。',
    descEn: 'Headphones from the starlight stage, violet starlight circling the cups.',
    accent: '#8f7be8',
    unlockLevel: 5,
  },
  {
    id: 'shion',
    emoji: '🪶',
    nameZh: '銀羽書籤領結胸針',
    nameJa: '銀の羽の栞ブローチ',
    nameEn: 'Silver feather bookmark brooch',
    slot: 'chest',
    slotZh: '左胸衣領',
    descZh: '海邊長椅收到的銀羽書籤胸針，高光澤銀羽配書本徽章。',
    descEn: 'A silver feather bookmark brooch from the seaside bench, with a book badge.',
    accent: '#cfd8e6',
    unlockLevel: 5,
  },
];

export const LOVE_KEEPSAKE_BY_ID = new Map(LOVE_KEEPSAKES.map((keepsake) => [keepsake.id, keepsake]));

export function loveKeepsakeFor(npcId: LoveNpcId): LoveKeepsakeSpec {
  return LOVE_KEEPSAKE_BY_ID.get(npcId) ?? LOVE_KEEPSAKES[0];
}

/** 衣櫃未解鎖卡片顯示的解鎖條件。 */
export function loveKeepsakeUnlockHintZh(characterName: string): string {
  return `與${characterName}達成 Lv.5 滿溢紅心告白事件解鎖`;
}
