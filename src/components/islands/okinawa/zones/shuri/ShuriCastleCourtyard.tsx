'use client';

import { SHURI_CASTLE, SHURI_COURTYARD_STRIPES } from '../../../../../data/okinawa/shuriCastle';
import { OKINAWA_MATS as M } from '../okinawaPalette';

/** 御庭：紅白條紋地磚廣場，臣子依官階列隊的地方。 */
export function ShuriCastleCourtyard() {
  const { courtyard } = SHURI_CASTLE;
  const centerX = (courtyard.minX + courtyard.maxX) / 2;
  const centerZ = (courtyard.minZ + courtyard.maxZ) / 2;
  const width = courtyard.maxX - courtyard.minX;
  const depth = courtyard.maxZ - courtyard.minZ;
  const stripeDepth = depth / SHURI_COURTYARD_STRIPES;
  return <group>
    <mesh position={[centerX, 0.008, centerZ]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight} receiveShadow>
      <planeGeometry args={[width, depth]} />
    </mesh>
    {Array.from({ length: SHURI_COURTYARD_STRIPES }, (_, index) => index).map((index) => <mesh
      key={`courtyard-stripe-${index}`}
      position={[centerX, 0.014, courtyard.maxZ - (index + 0.5) * stripeDepth]}
      rotation={[-Math.PI / 2, 0, 0]}
      material={index % 2 === 0 ? M.plaster : M.red}
    >
      <planeGeometry args={[width - 0.4, stripeDepth - 0.05]} />
    </mesh>)}
    <mesh position={[centerX, 0.02, centerZ]} material={M.stoneDark}>
      <boxGeometry args={[0.18, 0.02, depth]} />
    </mesh>
  </group>;
}
