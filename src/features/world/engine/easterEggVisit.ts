/**
 * 彩蛋 NPC 的「單次進島抽籤」狀態機（純計算）。
 *
 * 抽籤只在「進入島嶼」那一刻發生一次：
 * ① 先以 `EASTER_EGG_VISIT_CHANCE`（預設 50%）決定本趟造訪是否有彩蛋角色潛藏；
 * ② 有角色時才抽出 1～2 位角色，並把角色、台詞與座標一起鎖進同一份結果。
 *
 * 造訪期間（同一趟 `key`）重複呼叫 `enter()` 一律回傳同一個物件，
 * 玩家靠近、離開、再靠近都只會顯示對話泡泡，**絕不重抽角色或換座標**。
 * 只有換島或重新掛載（＝新的一趟造訪）才會重新抽籤。
 *
 * 站位本身由 `npcSafeSpawn` 依當下地形與碰撞算好傳入，這裡只負責鎖定，
 * 不含任何寫死座標。本檔禁止引入 three／React／瀏覽器 API。
 */

import {
  EASTER_EGG_CHARACTERS,
  pickIslandEasterEggs,
  type EasterEggCharacter,
} from '../../../data/easterEggNpcs';
import type { SafeSpawnPoint } from './npcSafeSpawn';

/** 本趟造訪出現彩蛋角色的機率（50% 出現、50% 全島無彩蛋）。 */
export const EASTER_EGG_VISIT_CHANCE = 0.5;
/** 每趟造訪最多同時登場的彩蛋角色數。 */
export const EASTER_EGG_VISIT_MAX_NPCS = 2;

export type EasterEggVisitRoll = {
  /** 造訪鍵（島嶼 id）：同一個鍵代表同一趟造訪。 */
  key: string;
  /** 本趟造訪是否出現彩蛋角色。 */
  present: boolean;
  /** 鎖定的角色（含外觀與台詞）；未出現時為空陣列。 */
  characters: EasterEggCharacter[];
  /** 鎖定的站位（世界座標＋腳底高度）；與 `characters` 一對一。 */
  slots: SafeSpawnPoint[];
};

export type EasterEggVisitOptions = {
  /** 造訪鍵：換島或重新登島就換一個新的鍵。 */
  key: string;
  /** 由 `npcSafeSpawn` 算出的安全生成點（世界座標）。 */
  spawnPoints?: readonly SafeSpawnPoint[];
  random?: () => number;
  chance?: number;
  maxNpcs?: number;
  /** 角色池（測試或活動限定陣容用；缺省為全站 8 位致敬角色）。 */
  pool?: readonly EasterEggCharacter[];
};

const EMPTY_ROLL = (key: string): EasterEggVisitRoll => ({ key, present: false, characters: [], slots: [] });

/**
 * 擲一次骰子決定本趟造訪的彩蛋陣容。
 * 純函式：同樣的 `random` 序列一定得到同樣結果，方便測試與重播。
 */
export function rollEasterEggVisit({
  key,
  spawnPoints = [],
  random = Math.random,
  chance = EASTER_EGG_VISIT_CHANCE,
  maxNpcs = EASTER_EGG_VISIT_MAX_NPCS,
  pool = EASTER_EGG_CHARACTERS,
}: EasterEggVisitOptions): EasterEggVisitRoll {
  if (!spawnPoints.length || maxNpcs <= 0) return EMPTY_ROLL(key);
  if (random() >= chance) return EMPTY_ROLL(key);
  const picked = pickIslandEasterEggs(key, random, pool);
  // 角色與站位一對一：生得出幾個安全點就登場幾位，絕不兩個角色疊在同一格。
  const count = Math.min(picked.length, maxNpcs, spawnPoints.length);
  const characters = picked.slice(0, count);
  return {
    key,
    present: characters.length > 0,
    characters,
    slots: spawnPoints.slice(0, characters.length).map((point) => ({ x: point.x, z: point.z, y: point.y })),
  };
}

export type EasterEggVisitSession = {
  /** 進入造訪：同一個 `key` 只抽一次籤，之後一律回傳鎖定的那一份結果。 */
  enter: (options: EasterEggVisitOptions) => EasterEggVisitRoll;
  /** 目前鎖定的結果（尚未抽籤時為 null）。 */
  peek: () => EasterEggVisitRoll | null;
  /** 離島：清掉鎖定，下一趟造訪重新抽籤。 */
  leave: () => void;
};

/** 一趟造訪一份 session：掛載時建立，離島卸載即作廢。 */
export function createEasterEggVisitSession(): EasterEggVisitSession {
  let locked: EasterEggVisitRoll | null = null;
  return {
    enter(options) {
      if (locked && locked.key === options.key) return locked;
      locked = rollEasterEggVisit(options);
      return locked;
    },
    peek: () => locked,
    leave: () => {
      locked = null;
    },
  };
}
