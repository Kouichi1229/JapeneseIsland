/**
 * 立山黑部・雪之大谷的彩蛋 NPC「禁止生成區」（純計算，禁 three／React）。
 *
 * 雪壁狹縫是整座島最窄、最容易被誤判成空地的位置：兩側雪壁之間只剩一條
 * 0.8m 寬的步道，而紅白觀光巴士就停在步道上。若只靠「障礙物碰撞圓」過濾，
 * 角色仍有機會被生在巴士車頂、雪簷或雪壁縫隙裡。
 *
 * 這裡把「雪壁狹縫」與「觀光巴士包圍盒（含車頂上方）」明確列成兩塊立體排除區，
 * 交給 `npcSafeSpawn` 一起過濾：兩塊區域從雪面下方一路封到雪壁頂端之上，
 * 因此不管高度函式回傳什麼，都不會有任何彩蛋角色站在車頂或卡進雪壁。
 */
import { TATEYAMA_BUS, TATEYAMA_SNOW_CORRIDOR as SNOW } from '../../../data/world/tateyamaLayout';
import type { SpawnExclusion } from './npcSafeSpawn';
import { tateyamaBusFootprint } from './tateyamaSnowParts';

/** 巴士包圍盒再往外留的安全緩衝（＝NPC 半徑 1.2 之外的額外淨空）。 */
export const TATEYAMA_BUS_EXCLUSION_PAD = 0.35;
/** 排除區的下緣（比雪面再深 2m）與上緣（比雪壁頂端再高 2m，明確涵蓋車頂上方）。 */
const EXCLUSION_BELOW = 2;
const EXCLUSION_ABOVE = 2;

/** 雪壁總高（四層層理疊起來的高度）。 */
export function tateyamaSnowWallHeight(): number {
  return SNOW.tiers.reduce((sum, tier) => sum + tier.height, 0);
}

/**
 * 雪之大谷的禁止生成區（座標為打卡點本地座標，`originX`／`originZ` 換成島內座標）。
 *
 * ① `snow-corridor-gap`：兩側雪壁之間的整條狹縫。
 * ② `sightseeing-bus`：觀光巴士的軸向包圍盒，高度從底盤下緣一路封到車頂上方。
 */
export function tateyamaSnowCorridorExclusions(
  originX = 0,
  originZ = 0,
  groundY = 0,
): SpawnExclusion[] {
  const minY = groundY - EXCLUSION_BELOW;
  const wallTopY = groundY + Math.max(tateyamaSnowWallHeight(), TATEYAMA_BUS.wheelRadius + TATEYAMA_BUS.bodyHeight);
  const maxY = wallTopY + EXCLUSION_ABOVE;
  const bus = tateyamaBusFootprint();
  return [
    {
      label: 'snow-corridor-gap',
      minX: originX - SNOW.wallInnerX,
      maxX: originX + SNOW.wallInnerX,
      minZ: originZ - SNOW.halfLength,
      maxZ: originZ + SNOW.halfLength,
      minY,
      maxY,
    },
    {
      label: 'sightseeing-bus',
      minX: originX + bus.minX - TATEYAMA_BUS_EXCLUSION_PAD,
      maxX: originX + bus.maxX + TATEYAMA_BUS_EXCLUSION_PAD,
      minZ: originZ + bus.minZ - TATEYAMA_BUS_EXCLUSION_PAD,
      maxZ: originZ + bus.maxZ + TATEYAMA_BUS_EXCLUSION_PAD,
      minY,
      maxY,
    },
  ];
}
