import { SHRINE_PLATEAU, TEMPLE_APPROACH } from "@/data/culture/templeIsland";

/** 參道兩側不可種樹的走道寬度（含碎石邊）。 */
const APPROACH_HALF_WIDTH = 4.3;

export interface ForestInstance {
  x: number;
  z: number;
  scale: number;
  rotation: number;
}

function blockedByStructure(x: number, z: number): boolean {
  if (Math.abs(x) < APPROACH_HALF_WIDTH) return true;
  if (Math.abs(x) < 5.8 && z > -10.2 && z < -2.4) return true; // 拜殿
  if (Math.abs(x + 4.6) < 3.2 && Math.abs(z - 4) < 2.9) return true; // 手水舍
  if (Math.abs(x - 5) < 3.6 && Math.abs(z + 16) < 3.4) return true; // 社務所
  if (Math.abs(x - 4.4) < 2.6 && Math.abs(z + 4.2) < 2.2) return true; // 繪馬掛所
  // 東側引道與連通橋橋頭：不種樹，玩家才走得過去古寺區。
  if (x > SHRINE_PLATEAU.maxX - 2.2) return true;
  if (x > TEMPLE_APPROACH.paving.x0 - 0.9
    && z > TEMPLE_APPROACH.paving.z0 - 1.1
    && z < TEMPLE_APPROACH.paving.z1 + 1.1) return true;
  return false;
}

/** 固定種子的森林配置，避免每次 render 重新洗牌造成樹木跳動。 */
export function buildForestLayout(): { trees: ForestInstance[]; shrubs: ForestInstance[] } {
  let seed = 20261217;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const trees: ForestInstance[] = [];
  for (let row = 0; row < 14; row += 1) {
    for (let column = 0; column < 12; column += 1) {
      const side = column % 2 === 0 ? -1 : 1;
      const depth = Math.floor(column / 2);
      const x = side * (5 + depth * 1.45 + random() * 1.1);
      const z = 19.5 - row * 3.4 - random() * 1.6;
      if (Math.abs(x) > 16.5 || z < -26) continue;
      if (blockedByStructure(x, z)) continue;
      trees.push({ x, z, scale: 0.8 + random() * 0.55, rotation: random() * Math.PI });
    }
  }
  for (let index = 0; index < 22; index += 1) {
    const side = index % 2 === 0 ? -1 : 1;
    const x = side * (13 + random() * 4);
    const z = 20 - index * 2.2 - random();
    if (!blockedByStructure(x, z)) trees.push({ x, z, scale: 1.05 + random() * 0.4, rotation: random() * Math.PI });
  }

  const shrubs: ForestInstance[] = [];
  for (let index = 0; index < 30; index += 1) {
    const side = index % 2 === 0 ? -1 : 1;
    const z = 17 - Math.floor(index / 2) * 2.6 - random() * 0.7;
    const x = side * (4.85 + random() * 0.55);
    if (Math.abs(x - 5) < 3.6 && Math.abs(z + 16) < 3.2) continue;
    shrubs.push({ x, z, scale: 0.62 + random() * 0.5, rotation: random() * Math.PI });
  }
  return { trees, shrubs };
}

export const FOREST_LAYOUT = buildForestLayout();
