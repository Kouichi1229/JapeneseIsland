'use client';

/**
 * 世界地圖上的「🏯 古剎・除夜鐘島」縮圖模型（低多邊形）。
 *
 * 三件主體一眼認出佛寺文化：朱紅風雷山門（黑瓦頂＋巨型紅燈籠）、黑瓦大本堂
 * 與弁天山鐘樓（青銅梵鐘＋撞木）。與隔壁朱紅鳥居神社島形成「神佛文化雙島」對比。
 */
const VERMILION = '#b83228';
const VERMILION_DARK = '#8a221a';
const TILE = '#26292e';
const TILE_RIDGE = '#1b1e22';
const STONE = '#b8b3a6';
const WOOD = '#4a3525';
const BRONZE = '#7d7f52';

function TileRoof({ y, width, depth, height = 0.5 }: { y: number; width: number; depth: number; height?: number }) {
  return <group position={[0, y, 0]}>
    <mesh castShadow><boxGeometry args={[width, 0.12, depth]} /><meshStandardMaterial color={TILE} roughness={0.85} flatShading /></mesh>
    <mesh position={[0, height * 0.55, 0]} castShadow><boxGeometry args={[width * 0.72, height, depth * 0.62]} /><meshStandardMaterial color={TILE_RIDGE} roughness={0.9} flatShading /></mesh>
    <mesh position={[0, height * 0.55 + 0.06, 0]}><boxGeometry args={[width * 0.78, 0.08, 0.1]} /><meshStandardMaterial color={TILE_RIDGE} roughness={0.9} /></mesh>
  </group>;
}

/** 朱紅風雷山門：雙柱、黑瓦頂與門下巨型紅燈籠。 */
function SanmonGate() {
  return <group position={[0, 0.55, -3.4]}>
    {[-1, 1].map((side) => <mesh key={side} position={[side * 1.05, 0.85, 0]} castShadow>
      <boxGeometry args={[0.24, 1.7, 0.24]} />
      <meshStandardMaterial color={VERMILION} roughness={0.7} flatShading />
    </mesh>)}
    <mesh position={[0, 1.62, 0]} castShadow><boxGeometry args={[2.5, 0.18, 0.3]} /><meshStandardMaterial color={VERMILION_DARK} roughness={0.75} /></mesh>
    <TileRoof y={1.82} width={3.1} depth={0.9} height={0.42} />
    <mesh position={[0, 1.18, 0.05]} castShadow>
      <sphereGeometry args={[0.32, 12, 10]} />
      <meshStandardMaterial color="#e0553f" emissive="#ff7a3c" emissiveIntensity={0.55} roughness={0.6} />
    </mesh>
  </group>;
}

/** 黑瓦大本堂：石基壇、朱紅柱列與煙燻黑瓦大屋頂。 */
function MainHall() {
  return <group position={[1.5, 0.55, 2.4]}>
    <mesh position={[0, 0.16, 0]} receiveShadow castShadow><boxGeometry args={[3.0, 0.32, 2.4]} /><meshStandardMaterial color={STONE} roughness={1} flatShading /></mesh>
    <mesh position={[0, 0.75, 0]} castShadow><boxGeometry args={[2.5, 0.9, 1.9]} /><meshStandardMaterial color="#efe6d4" roughness={0.95} /></mesh>
    {[-1.05, -0.35, 0.35, 1.05].map((x) => <mesh key={x} position={[x, 0.75, 0.98]} castShadow>
      <boxGeometry args={[0.14, 0.9, 0.14]} />
      <meshStandardMaterial color={VERMILION} roughness={0.72} />
    </mesh>)}
    <TileRoof y={1.28} width={3.2} depth={2.5} height={0.62} />
  </group>;
}

/** 弁天山鐘樓：四柱小亭＋青銅梵鐘＋撞木。 */
function BellTower({ night }: { night: boolean }) {
  return <group position={[-1.9, 0.55, 2.6]}>
    <mesh position={[0, 0.14, 0]} receiveShadow castShadow><boxGeometry args={[1.7, 0.28, 1.7]} /><meshStandardMaterial color={STONE} roughness={1} flatShading /></mesh>
    {[[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]].map(([x, z]) => <mesh key={`${x}-${z}`} position={[x, 0.95, z]} castShadow>
      <boxGeometry args={[0.13, 1.6, 0.13]} />
      <meshStandardMaterial color={VERMILION_DARK} roughness={0.8} flatShading />
    </mesh>)}
    <TileRoof y={1.82} width={2.1} depth={2.1} height={0.4} />
    <mesh position={[0, 1.25, 0]} castShadow>
      <cylinderGeometry args={[0.34, 0.46, 0.72, 12]} />
      <meshStandardMaterial color={BRONZE} roughness={0.5} metalness={0.45} flatShading />
    </mesh>
    <mesh position={[0.62, 1.25, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.07, 0.07, 0.9, 8]} />
      <meshStandardMaterial color={WOOD} roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.5, 0]}>
      <sphereGeometry args={[0.12, 8, 6]} />
      <meshStandardMaterial color="#ffcf8a" emissive="#ff9a3c" emissiveIntensity={night ? 1.2 : 0.5} />
    </mesh>
  </group>;
}

/** 世界地圖縮圖：山門、大本堂、鐘樓與參道石燈籠。 */
export function TempleJoyaLandmark({ night = false }: { night?: boolean }) {
  return <group name="temple-joya-landmark">
    <mesh position={[0, 0.5, 0]} receiveShadow><boxGeometry args={[7.4, 0.08, 6.2]} /><meshStandardMaterial color="#cfc7b4" roughness={1} /></mesh>
    <mesh position={[0, 0.545, 0.4]}><boxGeometry args={[1.2, 0.04, 5.4]} /><meshStandardMaterial color="#e4ded0" roughness={1} /></mesh>
    <SanmonGate />
    <MainHall />
    <BellTower night={night} />
    {[[-0.85, -1.5], [0.85, -1.5], [-0.85, 1.9], [0.85, 1.9]].map(([x, z]) => <group key={`lantern-${x}-${z}`} position={[x, 0.55, z]}>
      <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.16, 0.6, 0.16]} /><meshStandardMaterial color={STONE} roughness={1} /></mesh>
      <mesh position={[0, 0.68, 0]}><boxGeometry args={[0.26, 0.22, 0.26]} /><meshStandardMaterial color="#ffcf8a" emissive="#ff9a3c" emissiveIntensity={night ? 1.1 : 0.35} /></mesh>
    </group>)}
  </group>;
}

export default TempleJoyaLandmark;
