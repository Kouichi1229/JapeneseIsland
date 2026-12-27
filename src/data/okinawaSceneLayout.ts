/**
 * 沖繩旅行島的固定造景座標（純資料層）。
 *
 * 五大觀光區的道具都集中在 `data/okinawa/worldProps.ts`；
 * 這裡保留舊呼叫端需要的場景座標與障礙物清單。
 */
import {
  KOKUSAI_DORI_PROPS,
  OKINAWA_NPC_OBSTACLES,
  TAKETOMI_PROPS,
} from './okinawa/worldProps';
import { SENAGA_PLAZA_SIGN } from './okinawa/senagaPlaza';

export type ScenePoint = [number, number, number];

/** 星砂海灘扇區中心（北岬海岸線，`okinawaCoast` 以這裡換算方位角）。 */
const STAR_SAND_SPOT: ScenePoint = [-8.3, 0, -18.6];

/** 學習沙盒的固定道具座標；集中在資料層，方便測試 NPC 互動半徑。 */
export const OKINAWA_SCENE_LAYOUT = {
  starSandSpot: STAR_SAND_SPOT,
  beachPalm: [TAKETOMI_PROPS.palms[0].x, 0, TAKETOMI_PROPS.palms[0].z] as ScenePoint,
  kokusaiArch: [KOKUSAI_DORI_PROPS.arch.x, 0, KOKUSAI_DORI_PROPS.arch.z] as ScenePoint,
  senagaSign: [SENAGA_PLAZA_SIGN.x, 0, SENAGA_PLAZA_SIGN.z] as ScenePoint,
} as const;

export { OKINAWA_NPC_OBSTACLES };
