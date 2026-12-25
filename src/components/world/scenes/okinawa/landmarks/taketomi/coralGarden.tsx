'use client';

/**
 * 竹富島的珊瑚石聚落意象：多孔質米白珊瑚石矮牆（石垣）與林投樹。
 *
 * 石垣採錯縫砌法，每塊石頭都有大小與角度微差，並在正面留下珊瑚孔洞，
 * 遠看是整齊的矮牆，近看仍保有手工砌石的粗糙感。
 */

const CORAL_STONES = ['#e6ddc7', '#d9cfb5', '#efe8d6', '#d2c8ae'] as const;
const CORAL_PIT = '#b8ab90';

export function CoralStoneWall({
  position = [0, 0, 0],
  rotation = 0,
  length = 1.6,
  height = 0.6,
  rows = 2,
}: {
  position?: [number, number, number];
  rotation?: number;
  length?: number;
  height?: number;
  rows?: number;
}) {
  const columns = Math.max(2, Math.round(length / 0.38));
  const cell = length / columns;
  const rowHeight = height / rows;

  return <group position={position} rotation={[0, rotation, 0]}>
    {Array.from({ length: rows }, (_, row) => {
      const count = row % 2 === 0 ? columns : Math.max(1, columns - 1);
      return Array.from({ length: count }, (_, column) => {
        const x = row % 2 === 0
          ? -length / 2 + cell * (column + 0.5)
          : -length / 2 + cell * (column + 1);
        const jitter = (((column * 7 + row * 13) % 5) / 5 - 0.5) * 0.5;
        const stoneIndex = (column + row * 3) % CORAL_STONES.length;
        return <group key={`coral-${row}-${column}`} position={[x, 0, 0]}>
          <mesh position={[0, rowHeight * (row + 0.5), 0]} rotation={[0, 0, jitter * 0.06]} castShadow receiveShadow>
            <boxGeometry args={[cell * 0.92, rowHeight * 0.94, 0.26 + jitter * 0.02]} />
            <meshStandardMaterial color={CORAL_STONES[stoneIndex]} roughness={1} flatShading />
          </mesh>
          {row === rows - 1 && <mesh position={[jitter * 0.06, rowHeight * (row + 0.55), 0.135]}>
            <dodecahedronGeometry args={[0.028, 0]} />
            <meshStandardMaterial color={CORAL_PIT} roughness={1} flatShading />
          </mesh>}
        </group>;
      });
    })}

    <mesh position={[0, height + 0.035, 0]} castShadow receiveShadow>
      <boxGeometry args={[length + 0.06, 0.07, 0.31]} />
      <meshStandardMaterial color="#c7bda3" roughness={1} flatShading />
    </mesh>
  </group>;
}

/** 林投樹：支柱根、分節樹幹與放射狀的劍形長葉。 */
export function PandanusTree({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
}: {
  position?: [number, number, number];
  rotation?: number;
  scale?: number;
}) {
  const leaves = Array.from({ length: 13 }, (_, index) => {
    const angle = (index / 13) * Math.PI * 2;
    return { angle, tilt: 0.42 + (index % 3) * 0.16, length: 0.95 - (index % 4) * 0.07 };
  });

  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {[0, 2.1, 4.2].map((angle) => <mesh key={`prop-root-${angle}`} position={[Math.cos(angle) * 0.16, 0.24, Math.sin(angle) * 0.16]} rotation={[Math.sin(angle) * 0.42, 0, -Math.cos(angle) * 0.42]} castShadow>
      <cylinderGeometry args={[0.028, 0.042, 0.52, 5]} />
      <meshStandardMaterial color="#7d6248" roughness={0.95} flatShading />
    </mesh>)}

    <mesh position={[0, 0.78, 0]} castShadow>
      <cylinderGeometry args={[0.075, 0.105, 1.15, 7]} />
      <meshStandardMaterial color="#8a6b4c" roughness={0.95} flatShading />
    </mesh>
    {[0.45, 0.85, 1.2].map((y) => <mesh key={`pandanus-ring-${y}`} position={[0, y, 0]}>
      <torusGeometry args={[0.1, 0.012, 4, 9]} />
      <meshStandardMaterial color="#6f533a" roughness={0.95} />
    </mesh>)}

    {leaves.map(({ angle, tilt, length: leafLength }, index) => <mesh
      key={`pandanus-leaf-${index}`}
      position={[Math.cos(angle) * leafLength * 0.42, 1.34 + (index % 3) * 0.03, Math.sin(angle) * leafLength * 0.42]}
      rotation={[tilt * Math.sin(angle), -angle, -tilt * Math.cos(angle)]}
      castShadow
    >
      <boxGeometry args={[leafLength, 0.022, 0.1]} />
      <meshStandardMaterial color={index % 2 ? '#4f7a3c' : '#628f47'} roughness={0.9} flatShading />
    </mesh>)}

    {[[-0.12, 1.14, 0.06], [0.14, 1.08, -0.05]].map(([x, y, z]) => <mesh key={`pandanus-fruit-${x}`} position={[x, y, z]} castShadow>
      <sphereGeometry args={[0.07, 9, 7]} />
      <meshStandardMaterial color="#c98a3c" roughness={0.85} flatShading />
    </mesh>)}
  </group>;
}
