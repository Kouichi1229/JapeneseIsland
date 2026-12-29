import type { HandPropIconId } from '../../svg/HandPropIcons';

export interface HandPropOption {
  id: HandPropIconId;
  /** 中文原文；顯示時一律經過 t() 翻譯。 */
  label: string;
  /** 旅行島關卡提示的中文原文；'none' 使用目前裝備文案。 */
  rewardHint: string | null;
  level: number;
}

export const HAND_PROP_OPTIONS: HandPropOption[] = [
  { id: 'none', label: '空手（卸下）', rewardHint: null, level: 0 },
  { id: 'yui_rail', label: 'ゆいレール列車', rewardHint: '旅行島第 {level} 關獎勵', level: 2 },
  { id: 'sanshin', label: '迷你三線琴', rewardHint: '旅行島第 {level} 關獎勵', level: 3 },
  { id: 'blue_seal_icecream', label: '雙球冰淇淋', rewardHint: '旅行島第 {level} 關獎勵', level: 4 },
  { id: 'shisa_figurine', label: 'Q版石獅子', rewardHint: '旅行島第 {level} 關獎勵', level: 6 },
];
