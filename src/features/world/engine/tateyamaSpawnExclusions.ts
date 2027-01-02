/**
 * 立山黑部・雪之大谷的彩蛋 NPC「禁止生成區」（純計算，禁 three／React）。
 *
 * 雪壁狹縫是整座島最窄、最容易被誤判成空地的位置：兩側雪壁之間只剩一條
 * 0.8m 寬的步道，若只靠「障礙物碰撞圓」過濾，角色仍有機會被生在雪簷、
 * 雪壁縫隙甚至步道正中央。
 *
 * 這裡把「雪壁狹縫」明確列成一塊立體排除區，交給 `npcSafeSpawn` 一起過濾：
 * 這塊區域從雪面下方一路封到雪壁頂端之上，因此不管高度函式回傳什麼，
 * 都不會有任何彩蛋角色卡進雪壁縫裡。
 */
import { TATEYAMA_SNOW_CORRIDOR as SNOW } from '../../../data/world/tateyamaLayout';
import type { SpawnExclusion } from './npcSafeSpawn';

/** 排除區的下緣（比雪面再深 2m）與上緣（比雪壁頂端再高 2m）。 */
const EXCLUSION_BELOW = 2;
const EXCLUSION_ABOVE = 2;

/** 雪壁總高（四層層理疊起來的高度）。 */
export function tateyamaSnowWallHeight(): number {
  return SNOW.tiers.reduce((sum, tier) => sum + tier.height, 0);
}

/**
 * 雪之大谷的禁止生成區（座標為打卡點本地座標，`originX`／`originZ` 換成島內座標）。
 *
 * `snow-corridor-gap`：兩側雪壁之間的整條狹縫（含步道正中央）。
 */
export function tateyamaSnowCorridorExclusions(
  originX = 0,
  originZ = 0,
  groundY = 0,
): SpawnExclusion[] {
  const minY = groundY - EXCLUSION_BELOW;
  const maxY = groundY + tateyamaSnowWallHeight() + EXCLUSION_ABOVE;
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
  ];
}
