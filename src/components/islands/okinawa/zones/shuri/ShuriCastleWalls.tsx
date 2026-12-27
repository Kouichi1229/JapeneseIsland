'use client';

import { SHURI_CASTLE_RAMPARTS } from '../../../../../data/okinawa/shuriCastle';
import { OKINAWA_MATS as M } from '../okinawaPalette';

const LAYERS = [
  { inset: 0, height: 1.4 },
  { inset: 0.16, height: 1.7 },
  { inset: 0.34, height: 2.0 },
];

/** 琉球石灰岩城壁：層層收分的石垣與白色壓頂石。 */
function Rampart({ minX, maxX, minZ, maxZ }: { minX: number; maxX: number; minZ: number; maxZ: number }) {
  const centerX = (minX + maxX) / 2;
  const centerZ = (minZ + maxZ) / 2;
  const width = maxX - minX;
  const depth = maxZ - minZ;
  return <group>
    {LAYERS.map((layer) => <mesh
      key={`rampart-layer-${layer.height}`}
      position={[centerX, layer.height / 2, centerZ]}
      material={layer.height > 1.6 ? M.castleWall : M.stoneDark}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[width - layer.inset * 2, layer.height, depth - layer.inset * 2]} />
    </mesh>)}
    <mesh position={[centerX, 2.06, centerZ]} material={M.stoneLight} castShadow>
      <boxGeometry args={[width + 0.06, 0.12, depth + 0.06]} />
    </mesh>
  </group>;
}

/** 御庭兩側的琉球石灰岩城壁。 */
export function ShuriCastleWalls() {
  return <group>
    {SHURI_CASTLE_RAMPARTS.map((box, index) => <Rampart key={`rampart-${index}`} {...box} />)}
  </group>;
}
