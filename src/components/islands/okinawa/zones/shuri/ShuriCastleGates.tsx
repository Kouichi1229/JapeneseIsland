'use client';

import { SHURI_CASTLE } from '../../../../../data/okinawa/shuriCastle';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { Billboard } from '../okinawaBillboard';

/** 朱紅漆柱＋紅瓦屋頂的琉球城門（守禮門、奉神門共用）。 */
function VermilionGate({
  x,
  z,
  halfWidth,
  height,
  roofWidth,
  plaque,
}: {
  x: number;
  z: number;
  halfWidth: number;
  height: number;
  roofWidth: number;
  plaque: string;
}) {
  return <group position={[x, 0, z]}>
    {[-1, 1].map((side) => <group key={`gate-post-${side}`} position={[side * halfWidth, 0, 0]}>
      <mesh position={[0, 0.24, 0]} material={M.stoneDark} castShadow receiveShadow>
        <boxGeometry args={[0.78, 0.48, 0.78]} />
      </mesh>
      <mesh position={[0, height / 2 + 0.2, 0]} material={M.vermilion} castShadow>
        <cylinderGeometry args={[0.19, 0.22, height, 12]} />
      </mesh>
      <mesh position={[0, height + 0.1, 0]} material={M.gold}>
        <boxGeometry args={[0.5, 0.16, 0.5]} />
      </mesh>
    </group>)}
    {/* 橫樑與屋頂 */}
    <mesh position={[0, height - 0.2, 0]} material={M.vermilion} castShadow>
      <boxGeometry args={[roofWidth, 0.26, 0.42]} />
    </mesh>
    <mesh position={[0, height + 0.42, 0]} material={M.roof} castShadow>
      <boxGeometry args={[roofWidth + 0.8, 0.2, 1.5]} />
    </mesh>
    <mesh position={[0, height + 0.68, 0]} rotation={[0.14, 0, 0]} material={M.roofDark} castShadow>
      <boxGeometry args={[roofWidth + 1.3, 0.16, 2.0]} />
    </mesh>
    <mesh position={[0, height + 0.86, 0]} material={M.roofDark} castShadow>
      <boxGeometry args={[roofWidth + 0.4, 0.12, 0.22]} />
    </mesh>
    <Billboard text={plaque} color="#b3402a" width={2.4} height={0.44} position={[0, height + 0.05, 0.26]} rotation={Math.PI} fontSize={56} />
    <Billboard text={plaque} color="#b3402a" width={2.4} height={0.44} position={[0, height + 0.05, -0.26]} rotation={0} fontSize={56} />
  </group>;
}

/** 守禮門與奉神門：首里城參觀動線的兩道朱紅城門。 */
export function ShuriCastleGates() {
  const { gate, innerGate } = SHURI_CASTLE;
  return <group>
    <VermilionGate x={gate.x} z={gate.z} halfWidth={gate.postInset} height={gate.height} roofWidth={gate.halfWidth * 2} plaque="守礼の邦" />
    <VermilionGate x={innerGate.x} z={innerGate.z} halfWidth={innerGate.postInset} height={innerGate.height} roofWidth={innerGate.halfWidth * 2} plaque="ほうしんもん" />
  </group>;
}
