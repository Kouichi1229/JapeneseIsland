'use client';

/**
 * 接駁巴士車廂內裝：白色弧形車頂、灰色冷氣出風口、車頂握把橫桿、
 * 駕駛座與前擋風玻璃框；地板與腰板從內側補面，車窗保持開口讓風景流動。
 */
import { OKINAWA_MATS as M } from '../zones/okinawaPalette';

export const SHUTTLE_INTERIOR = {
  halfWidth: 1.05,
  floorY: 0.08,
  ceilingY: 1.98,
  windowBottom: 0.86,
  windowTop: 1.56,
  halfLength: 2.4,
  cameraZ: -1.72,
} as const;

function SidePanel({
  side,
  positionY,
  height,
  material = M.stoneLight,
}: {
  side: 1 | -1;
  positionY: number;
  height: number;
  material?: typeof M.stoneLight;
}) {
  return <mesh
    position={[side * SHUTTLE_INTERIOR.halfWidth, positionY, 0]}
    rotation={[0, -side * Math.PI / 2, 0]}
    material={material}
  >
    <planeGeometry args={[SHUTTLE_INTERIOR.halfLength * 2, height]} />
  </mesh>;
}

export function SenagaShuttleBusShell() {
  const { halfWidth, floorY, ceilingY, windowBottom, windowTop, halfLength } = SHUTTLE_INTERIOR;
  return <group>
    <mesh position={[0, floorY, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight}>
      <planeGeometry args={[halfWidth * 2, halfLength * 2]} />
    </mesh>
    <mesh position={[0, floorY + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.aegean}>
      <planeGeometry args={[halfWidth * 2 - 0.1, halfLength * 2 - 0.1]} />
    </mesh>
    {[-1, 1].map((side) => <group key={`shell-side-${side}`}>
      <SidePanel side={side as 1 | -1} positionY={windowBottom / 2} height={windowBottom} />
      <SidePanel side={side as 1 | -1} positionY={(windowTop + ceilingY) / 2} height={ceilingY - windowTop} />
      {[-1.8, -0.6, 0.6, 1.8].map((z) => <mesh
        key={`shell-mullion-${side}-${z}`}
        position={[side * halfWidth, (windowBottom + windowTop) / 2, z]}
        rotation={[0, -side * Math.PI / 2, 0]}
        material={M.white}
      >
        <planeGeometry args={[0.08, windowTop - windowBottom]} />
      </mesh>)}
    </group>)}

    {/* 白色弧形車頂：中央平頂＋兩側微傾斜板 */}
    <mesh position={[0, ceilingY, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.white}>
      <planeGeometry args={[1.1, halfLength * 2]} />
    </mesh>
    {[-1, 1].map((side) => <mesh
      key={`shell-roof-curve-${side}`}
      position={[side * 0.78, ceilingY - 0.05, 0]}
      rotation={[Math.PI / 2, 0, side * 0.22]}
      material={M.white}
    >
      <planeGeometry args={[0.62, halfLength * 2]} />
    </mesh>)}

    {/* 前擋風玻璃框與儀表板 */}
    <mesh position={[0, 0.55, halfLength - 0.08]} material={M.stoneLight}>
      <boxGeometry args={[halfWidth * 2, 0.94, 0.12]} />
    </mesh>
    <mesh position={[0, windowTop + 0.22, halfLength - 0.08]} material={M.white}>
      <boxGeometry args={[halfWidth * 2, 0.46, 0.14]} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`shell-a-pillar-${side}`} position={[side * halfWidth, 1.35, halfLength - 0.1]} material={M.white}>
      <boxGeometry args={[0.08, 1.2, 0.08]} />
    </mesh>)}
    <mesh position={[0.48, 0.98, halfLength - 0.32]} material={M.dark}>
      <boxGeometry args={[0.9, 0.24, 0.5]} />
    </mesh>
    <mesh position={[0.48, 1.12, halfLength - 0.5]} rotation={[0.55, 0, 0]} material={M.metal}>
      <torusGeometry args={[0.15, 0.03, 6, 16]} />
    </mesh>
    <mesh position={[-0.55, 0.52, halfLength - 0.42]} material={M.clothBlue}>
      <boxGeometry args={[0.42, 0.62, 0.4]} />
    </mesh>

    {/* 後牆 */}
    <mesh position={[0, 1.05, -halfLength + 0.04]} rotation={[0, Math.PI, 0]} material={M.stoneLight}>
      <planeGeometry args={[halfWidth * 2, 1.9]} />
    </mesh>

    {/* 兩側灰色冷氣出風口與車頂握把橫桿 */}
    {[-1, 1].map((side) => <group key={`shell-vent-${side}`}>
      {[-1.6, -0.5, 0.6, 1.7].map((z) => <group key={`vent-${side}-${z}`} position={[side * 0.78, ceilingY - 0.1, z]}>
        <mesh material={M.metal}><boxGeometry args={[0.24, 0.1, 0.3]} /></mesh>
        {[-0.04, 0, 0.04].map((x) => <mesh key={`vent-slat-${side}-${z}-${x}`} position={[x, -0.055, 0]} material={M.stoneDark}>
          <boxGeometry args={[0.02, 0.012, 0.28]} />
        </mesh>)}
      </group>)}
      <mesh
        position={[side * 0.8, windowTop + 0.12, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={M.metal}
      >
        <cylinderGeometry args={[0.018, 0.018, halfLength * 2 - 0.3, 6]} />
      </mesh>
      {[-1.2, -0.3, 0.6, 1.5].map((z) => <mesh key={`strap-${side}-${z}`} position={[side * 0.8, windowTop + 0.02, z]} material={M.stoneLight}>
        <torusGeometry args={[0.07, 0.012, 5, 10, Math.PI]} />
      </mesh>)}
    </group>)}
    <pointLight position={[0, ceilingY - 0.16, 0.2]} intensity={0.34} distance={4.6} color="#fff4d6" />
  </group>;
}

export default SenagaShuttleBusShell;
