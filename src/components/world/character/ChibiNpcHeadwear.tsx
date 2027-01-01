'use client';

/**
 * NPC 頭飾與髮型配件（純幾何，掛在 `ChibiHead` 的頭殼座標內）。
 *
 * 這裡的尺寸單位是頭殼半徑 0.42 的本地座標；外層 `ChibiNpcHead` 會再乘上
 * `CHIBI_NPC_RIG.headScale`，因此帽子、髮帶與眉毛都會跟著頭一起轉。
 */
import {
  CHIBI_NPC_HEAD_SCARF,
  CHIBI_NPC_HEAD_SCARF_BAND_Y,
} from '@/features/world/engine/chibiNpcHeadwearFit';

/** 大盤帽：深藍帽體＋金色帽帶＋前帽簷＋帽徽。 */
export function PeakedCap({ cap, band, badge }: { cap: string; band: string; badge: string }) {
  return <group position={[0, 0.19, 0]}>
    <mesh position={[0, 0.05, 0]} castShadow>
      <cylinderGeometry args={[0.44, 0.43, 0.2, 20]} />
      <meshStandardMaterial color={cap} roughness={0.82} />
    </mesh>
    <mesh position={[0, 0.15, 0]} scale={[1, 0.42, 1]} castShadow>
      <sphereGeometry args={[0.44, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
      <meshStandardMaterial color={cap} roughness={0.82} />
    </mesh>
    <mesh position={[0, -0.05, 0]}>
      <cylinderGeometry args={[0.445, 0.445, 0.05, 20]} />
      <meshStandardMaterial color={band} roughness={0.7} />
    </mesh>
    <mesh position={[0, -0.06, 0.3]} rotation={[0.12, 0, 0]} castShadow>
      <boxGeometry args={[0.52, 0.03, 0.22]} />
      <meshStandardMaterial color={band} roughness={0.72} />
    </mesh>
    <mesh position={[0, 0.05, 0.36]}>
      <boxGeometry args={[0.1, 0.05, 0.02]} />
      <meshStandardMaterial color={badge} metalness={0.5} roughness={0.35} />
    </mesh>
  </group>;
}

/** 簡約反摺毛帽（Beanie）：直筒帽體＋圓頂＋一圈反摺帽緣。 */
export function NpcBeanie({ color, brim }: { color: string; brim: string }) {
  return <group position={[0, 0.15, 0]}>
    <mesh position={[0, 0.12, 0]} castShadow>
      <cylinderGeometry args={[0.45, 0.46, 0.3, 20]} />
      <meshStandardMaterial color={color} roughness={0.96} />
    </mesh>
    <mesh position={[0, 0.27, 0]} scale={[1, 0.38, 1]}>
      <sphereGeometry args={[0.45, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
      <meshStandardMaterial color={color} roughness={0.96} />
    </mesh>
    <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.452, 0.056, 8, 24]} />
      <meshStandardMaterial color={brim} roughness={0.96} />
    </mesh>
  </group>;
}

/**
 * 和菓子店頭巾：布帽只包住髮際線以上的頭頂＋額前布帶＋後腦小結。
 *
 * 帽緣高度由 `CHIBI_NPC_HEAD_SCARF_EDGE_Y` 決定（高於髮際線與眼睛），
 * 動森 Q 版的大眼睛、粉紅鼻丘與微笑嘴型全部完整露出。
 */
export function NpcHeadscarf({ cloth, band }: { cloth: string; band: string }) {
  const scarf = CHIBI_NPC_HEAD_SCARF;
  return <group position={[0, scarf.centerY, 0]}>
    <mesh scale={[1.02, 1, 1.02]} castShadow>
      <sphereGeometry args={[scarf.radius, 20, 14, 0, Math.PI * 2, 0, scarf.polarLength]} />
      <meshStandardMaterial color={cloth} roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0, CHIBI_NPC_HEAD_SCARF_BAND_Y - scarf.centerY, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[scarf.bandRadius, scarf.bandThickness, 6, 22]} />
      <meshStandardMaterial color={band} roughness={0.92} />
    </mesh>
    <mesh position={[0, scarf.knotY - scarf.centerY, scarf.knotZ]} rotation={[0.35, 0, 0]} castShadow>
      <boxGeometry args={[0.15, 0.1, 0.07]} />
      <meshStandardMaterial color={cloth} roughness={0.95} />
    </mesh>
  </group>;
}

/** 低馬尾：綁在後腦下緣、垂向背後的髮束＋髮圈。 */
export function NpcLowPonytail({ color, tie }: { color: string; tie: string }) {
  return <group position={[0, -0.1, -0.44]} rotation={[0.55, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.085, 0.048, 0.36, 10]} />
      <meshStandardMaterial color={color} roughness={0.94} flatShading />
    </mesh>
    <mesh position={[0, 0.17, 0]}>
      <torusGeometry args={[0.083, 0.02, 6, 14]} />
      <meshStandardMaterial color={tie} roughness={0.8} />
    </mesh>
  </group>;
}

/** 白眉：村長與老爺爺的粗眉毛，貼在五官層上方。 */
export function NpcSnowBrows({ color }: { color: string }) {
  return <>
    {[-1, 1].map((side) => <mesh key={`brow-${side}`} position={[side * 0.135, 0.135, 0.386]} rotation={[0, side * -0.18, side * -0.14]}>
      <boxGeometry args={[0.17, 0.03, 0.02]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>)}
  </>;
}
