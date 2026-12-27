'use client';

/**
 * 沖繩旅行島共用白色石長椅。
 *
 * 海邊石椅、中央太陽花鐘噴水池外圈與星砂の浜沙灘石椅共用同一組幾何；
 * 座面高度固定 0.46m，與 `benchSpots` 的 `seatTop` 完全一致，
 * 角色 `pose="sit"` 坐下時不會浮空或陷進石椅。
 */
import { OKINAWA_MATS as M } from './okinawaPalette';

export function StoneBench({
  x = 0,
  z = 0,
  rotation = 0,
  width = 1.5,
  y = 0,
  backless = false,
}: {
  x?: number;
  z?: number;
  rotation?: number;
  width?: number;
  y?: number;
  /** true = 無椅背長條石凳（海邊步道與沙灘休憩用）。 */
  backless?: boolean;
}) {
  const legOffset = Math.max(0.22, width / 2 - 0.22);
  return <group position={[x, y, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.2, 0]} material={M.stone} castShadow receiveShadow>
      <boxGeometry args={[width, 0.08, 0.5]} />
    </mesh>
    <mesh position={[0, 0.42, 0.02]} material={M.stoneLight} castShadow receiveShadow>
      <boxGeometry args={[width, 0.08, 0.46]} />
    </mesh>
    <mesh position={[0, 0.3, 0.215]} material={M.stoneDark}>
      <boxGeometry args={[width - 0.08, 0.16, 0.05]} />
    </mesh>
    {!backless && <mesh position={[0, 0.64, -0.2]} rotation={[-0.12, 0, 0]} material={M.stoneLight} castShadow>
      <boxGeometry args={[width, 0.36, 0.08]} />
    </mesh>}
    {!backless && <mesh position={[0, 0.83, -0.22]} rotation={[-0.12, 0, 0]} material={M.white} castShadow>
      <boxGeometry args={[width + 0.04, 0.06, 0.11]} />
    </mesh>}
    {[-1, 1].map((side) => <mesh
      key={`stone-bench-leg-${side}`}
      position={[side * legOffset, 0.18, 0]}
      material={M.stone}
      castShadow
    >
      <boxGeometry args={[0.16, 0.36, 0.42]} />
    </mesh>)}
    {!backless && [-1, 1].map((side) => <mesh
      key={`stone-bench-arm-${side}`}
      position={[side * (width / 2 - 0.04), 0.52, -0.02]}
      material={M.stoneLight}
      castShadow
    >
      <boxGeometry args={[0.08, 0.12, 0.46]} />
    </mesh>)}
  </group>;
}

export default StoneBench;
