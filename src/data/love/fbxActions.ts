/**
 * 戀愛心動島 Mixamo FBX 動作清單（純資料層）。
 *
 * 主模型使用帶 Skin 的基礎 Idle 動作 FBX；其餘 `.fbx` 只取 `animations[0]`
 * 合併進同一個 AnimationMixer。`file` 必須與 public/models/love/ 內的實際檔名
 * 完全一致（含空白與大小寫）。
 */
import type { LoveNpcId } from '../../features/love/types';

export type LoveFbxActionKind = 'idle' | 'daily' | 'wave' | 'special';

export type LoveFbxActionSpec = {
  /** 狀態機使用的動作鍵，例如 waving、thinking、sitting。 */
  key: string;
  /** public/models/love/ 內的實際檔名。 */
  file: string;
  /** 除錯與 UI 提示用的日文標籤。 */
  labelJa: string;
  kind: LoveFbxActionKind;
};

export type LoveFbxCharacterSpec = {
  npcId: LoveNpcId;
  /** 帶 Skin 的基礎模型／Idle 動作檔。 */
  baseFile: string;
  actions: LoveFbxActionSpec[];
};

export const LOVE_FBX_CHARACTERS: Partial<Record<LoveNpcId, LoveFbxCharacterSpec>> = {
  haru: {
    npcId: 'haru',
    baseFile: 'haru_Idle.fbx',
    actions: [
      { key: 'armStretching', file: 'haru_Arm Stretching.fbx', labelJa: '腕を伸ばす', kind: 'daily' },
      { key: 'neckStretching', file: 'haru_Neck Stretching.fbx', labelJa: '首を回す', kind: 'daily' },
      { key: 'walking', file: 'haru_Walking.fbx', labelJa: '歩く', kind: 'daily' },
      { key: 'waving', file: 'haru_Waving.fbx', labelJa: '手を振る', kind: 'wave' },
    ],
  },
  momo: {
    npcId: 'momo',
    baseFile: 'momo_Idle.fbx',
    actions: [
      { key: 'idle2', file: 'momo_Idle2.fbx', labelJa: 'のんびり', kind: 'daily' },
      { key: 'thinking', file: 'momo_Thinking.fbx', labelJa: '考え中', kind: 'daily' },
      { key: 'waving', file: 'momo_Waving.fbx', labelJa: '手を振る', kind: 'wave' },
    ],
  },
  ren: {
    npcId: 'ren',
    baseFile: 'ren_Breathing Idle.fbx',
    actions: [
      { key: 'neutralIdle', file: 'ren_Neutral Idle.fbx', labelJa: 'ひと休み', kind: 'daily' },
      { key: 'sitting', file: 'ren_Sitting.fbx', labelJa: '腰かける', kind: 'daily' },
      { key: 'sitting2', file: 'ren_Sitting 2.fbx', labelJa: '座って休憩', kind: 'daily' },
      { key: 'sittingDrinking', file: 'ren_Sitting Drinking.fbx', labelJa: 'お茶を飲む', kind: 'special' },
      { key: 'dropping', file: 'ren_Dropping .fbx', labelJa: '小物を落とす', kind: 'daily' },
      { key: 'waving', file: 'ren_Waving.fbx', labelJa: '手を振る', kind: 'wave' },
    ],
  },
  shion: {
    npcId: 'shion',
    baseFile: 'shion_Idle.fbx',
    actions: [
      { key: 'sittingIdle', file: 'shion_Sitting Idle.fbx', labelJa: '茶席で一服', kind: 'daily' },
      { key: 'walkBriefcase', file: 'shion_Walk With Briefcase.fbx', labelJa: '鞄で歩く', kind: 'daily' },
      { key: 'walkingTurn', file: 'shion_Walking Turn 180.fbx', labelJa: '振り返る', kind: 'daily' },
      { key: 'dropping', file: 'shion_Dropping.fbx', labelJa: '小物を落とす', kind: 'daily' },
      { key: 'waving', file: 'shion_Waving.fbx', labelJa: '手を振る', kind: 'wave' },
    ],
  },
  reina: {
    npcId: 'reina',
    baseFile: 'reina_Idle.fbx',
    actions: [
      { key: 'idle2', file: 'reina_Idle 2.fbx', labelJa: 'ステージ待機', kind: 'daily' },
      { key: 'dwarfIdle', file: 'reina_Dwarf Idle.fbx', labelJa: 'いたずらっぽく', kind: 'daily' },
      { key: 'sitting', file: 'reina_Sitting.fbx', labelJa: '座って休憩', kind: 'daily' },
      { key: 'sittingTalking', file: 'reina_Sitting Talking.fbx', labelJa: '座っておしゃべり', kind: 'special' },
      { key: 'startWalking', file: 'reina_Female Start Walking.fbx', labelJa: '歩き出す', kind: 'daily' },
      { key: 'stopWalking', file: 'reina_Female Stop Walking.fbx', labelJa: '立ち止まる', kind: 'daily' },
      { key: 'dance', file: 'reina_Arms Hip Hop Dance.fbx', labelJa: 'ダンス', kind: 'special' },
      { key: 'waving', file: 'reina_Waving.fbx', labelJa: '手を振る', kind: 'wave' },
      { key: 'waving2', file: 'reina_Waving 2.fbx', labelJa: 'もう一度手を振る', kind: 'daily' },
    ],
  },
};

export const LOVE_FBX_BY_ID = new Map(
  Object.values(LOVE_FBX_CHARACTERS)
    .filter((spec): spec is LoveFbxCharacterSpec => Boolean(spec))
    .map((spec) => [spec.npcId, spec]),
);

export function loveFbxActionKeys(npcId: LoveNpcId, kind: LoveFbxActionKind): string[] {
  const spec = LOVE_FBX_CHARACTERS[npcId];
  if (!spec) return [];
  return spec.actions.filter((action) => action.kind === kind).map((action) => action.key);
}
