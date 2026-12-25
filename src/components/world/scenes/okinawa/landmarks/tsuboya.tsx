'use client';

import { SHISA_HALF_TURN_Y } from '../../../../../features/okinawa/engine/shisaFacing';
import { ShisaGatePair } from '../ShisaGate';

/** 壺屋通工房門墩沿著立面微微斜放的角度。 */
const TSUBOYA_GATE_YAW = 0.1;

/** 壺屋通・陶藝工房：窯爐、やちむん展示架，以及鎮守入口的成對門柱石獅子。 */
export function TsuboyaWorkshopLandmark() {
  return <group>
    <mesh position={[0, 0.05, 0]} receiveShadow>
      <boxGeometry args={[2.7, 0.1, 1.9]} />
      <meshStandardMaterial color="#cdbda1" roughness={0.98} />
    </mesh>

    {/* 陶藝窯爐 */}
    <group position={[-0.82, 0.05, -0.32]}>
      <mesh position={[0, 0.52, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.52, 1.0, 10]} />
        <meshStandardMaterial color="#8d5b3e" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, 1.06, 0]} castShadow>
        <coneGeometry args={[0.44, 0.42, 10]} />
        <meshStandardMaterial color="#6f4630" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0.02, 1.42, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, 0.5, 6]} />
        <meshStandardMaterial color="#7a5138" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.3, 0.44]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.18, 12]} />
        <meshStandardMaterial color="#3a2418" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.3, 0.46]}>
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshStandardMaterial color="#e07a3f" emissive="#c1572f" emissiveIntensity={0.6} roughness={0.6} />
      </mesh>
    </group>

    {/* やちむん展示架：只擺陶器，石獅子全部退到入口門柱上 */}
    <group position={[0.62, 0.05, -0.15]}>
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 0.08, 0.42]} />
        <meshStandardMaterial color="#6b4a35" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.92, 0.06, 0.36]} />
        <meshStandardMaterial color="#7a5a3a" roughness={0.9} />
      </mesh>
      {[-0.42, 0.42].map((dx) => <mesh key={`shelf-leg-${dx}`} position={[dx, 0.32, 0]} castShadow>
        <boxGeometry args={[0.06, 0.6, 0.06]} />
        <meshStandardMaterial color="#5a3a24" roughness={0.9} />
      </mesh>)}

      {[-0.32, 0.02, 0.34].map((dx, index) => <group key={`jar-${dx}`} position={[dx, 0.645, 0]}>
        <mesh position={[0, 0.1, 0]} castShadow>
          <sphereGeometry args={[0.085 - index * 0.008, 12, 10]} />
          <meshStandardMaterial color={index % 2 ? '#a9552f' : '#5c6f7a'} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.19, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.045, 0.07, 10]} />
          <meshStandardMaterial color={index % 2 ? '#8f4526' : '#4a5b66'} roughness={0.7} />
        </mesh>
      </group>)}

      {[-0.3, 0, 0.3].map((dx, index) => <mesh key={`bowl-${dx}`} position={[dx, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.055, 0.06, 14]} />
        <meshStandardMaterial color={index % 2 ? '#e8dcc0' : '#7f8f74'} roughness={0.6} />
      </mesh>)}
    </group>

    {/* 工房門口：僅保留這一對門柱石獅子，左閉口招福、右張口驅邪。
        群島總覽（進入學習模式前）的鏡頭與步道入口都在 +Z，舊版整組多轉了 180 度，
        尾巴與後腦捲毛朝向鏡頭；再補 180 度後臉、眼與表情才正面迎賓。 */}
    <ShisaGatePair position={[0.42, 0, 0.68]} rotation={TSUBOYA_GATE_YAW + SHISA_HALF_TURN_Y + Math.PI} scale={0.62} spacing={2.5} statueScale={0.7} />
  </group>;
}
