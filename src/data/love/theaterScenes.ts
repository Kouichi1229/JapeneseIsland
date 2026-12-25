/**
 * haru 與 ren 的「劇場限定專屬約會場景」純資料。
 *
 * 這兩個場景只在心動小劇場演出期間掛載（平時自由探索零常駐 GPU 負擔），
 * 場景座標一律以「兩人約會站位的中點」為原點 (0, 0)，地面高度由
 * `getLoveGroundHeight` 現場計算後整組平移，因此不會浮空也不會陷地。
 * 幾何與材質的建立／釋放放在 components/world/love/theater/。
 */
import type { LoveNpcId } from '../../features/love/types';

export type LoveTheaterSceneKind = 'flower-gazebo' | 'wind-chime-workshop';

export type LoveTheaterPropKind =
  | 'gazebo'
  | 'garden-bench'
  | 'tea-table'
  | 'tea-set'
  | 'flower-field'
  | 'stone-lantern'
  | 'floor'
  | 'wall'
  | 'beam'
  | 'workbench'
  | 'tool-rack'
  | 'chime-row'
  | 'tanzaku'
  | 'paper-lantern';

export type LoveTheaterProp = {
  id: string;
  kind: LoveTheaterPropKind;
  /** 相對場景中心的位置（y 以場景地板為 0）。 */
  position: [number, number, number];
  rotation?: number;
  scale?: number;
};

export type LoveTheaterSceneSpec = {
  kind: LoveTheaterSceneKind;
  npcId: LoveNpcId;
  nameZh: string;
  nameEn: string;
  /** 場景地面半徑（戶外花田）或室內尺寸（工坊）。 */
  groundRadius: number;
  /** 室內場景需要的牆面高度；戶外為 0。 */
  wallHeight: number;
  props: LoveTheaterProp[];
};

const FLOWER_GAZEBO: LoveTheaterSceneSpec = {
  kind: 'flower-gazebo',
  npcId: 'haru',
  nameZh: '花田涼亭／花海長椅區',
  nameEn: 'Chamomile gazebo',
  groundRadius: 15,
  wallHeight: 0,
  props: [
    { id: 'gazebo', kind: 'gazebo', position: [0, 0, -0.2] },
    { id: 'tea-table', kind: 'tea-table', position: [0, 0, 0] },
    { id: 'tea-set', kind: 'tea-set', position: [0, 0.74, 0] },
    { id: 'bench-main', kind: 'garden-bench', position: [0, 0, -3.4] },
    { id: 'bench-side', kind: 'garden-bench', position: [-3.9, 0, 1.4], rotation: Math.PI * 0.32 },
    { id: 'flower-field', kind: 'flower-field', position: [0, 0, 0] },
    { id: 'lantern-left', kind: 'stone-lantern', position: [-3.1, 0, 3.4] },
    { id: 'lantern-right', kind: 'stone-lantern', position: [3.1, 0, 3.4] },
  ],
};

const WIND_CHIME_WORKSHOP: LoveTheaterSceneSpec = {
  kind: 'wind-chime-workshop',
  npcId: 'ren',
  nameZh: '風鈴工坊室內場景',
  nameEn: 'Wind-chime workshop',
  groundRadius: 8,
  wallHeight: 3.6,
  props: [
    { id: 'floor', kind: 'floor', position: [0, 0, 0] },
    { id: 'wall-back', kind: 'wall', position: [0, 0, -5.6] },
    { id: 'wall-left', kind: 'wall', position: [-6.6, 0, 0], rotation: Math.PI / 2 },
    { id: 'wall-right', kind: 'wall', position: [6.6, 0, 0], rotation: Math.PI / 2 },
    { id: 'beam-front', kind: 'beam', position: [0, 3.15, 1.4] },
    { id: 'beam-mid', kind: 'beam', position: [0, 3.15, -1.9] },
    { id: 'workbench', kind: 'workbench', position: [0, 0, -4.1] },
    { id: 'tool-rack', kind: 'tool-rack', position: [-3.9, 0, -5.3] },
    { id: 'chime-row', kind: 'chime-row', position: [0, 0, -1.9] },
    { id: 'tanzaku-row', kind: 'tanzaku', position: [0, 0, 1.4] },
    { id: 'lantern-left', kind: 'paper-lantern', position: [-2.4, 3.0, 1.4] },
    { id: 'lantern-right', kind: 'paper-lantern', position: [2.4, 3.0, 1.4] },
  ],
};

export const LOVE_THEATER_SCENES: Record<LoveTheaterSceneKind, LoveTheaterSceneSpec> = {
  'flower-gazebo': FLOWER_GAZEBO,
  'wind-chime-workshop': WIND_CHIME_WORKSHOP,
};

/** 只有 haru 與 ren 擁有劇場限定場景；其餘四位角色沿用戀愛島實景。 */
export const LOVE_THEATER_NPC_IDS: LoveNpcId[] = ['haru', 'ren'];
