'use client';

/**
 * 白川鄉冬夜 NPC 的手持道具（純幾何）。
 *
 * 指揮棒與印章、木製手杖、木托盤與熱茶、交疊的雙手、單眼相機與三腳架、
 * 五角木繪馬與兩杯冒熱氣紙杯；全部貼在雙手高度，跟著身體微動作一起動。
 */
import type { ShirakawaNpc } from '../../../../data/shirakawa/npcs';

function Steam({ position }: { position: [number, number, number] }) {
  return <mesh position={position}>
    <coneGeometry args={[0.045, 0.13, 6]} />
    <meshBasicMaterial color="#FFFFFF" transparent opacity={0.26} depthWrite={false} />
  </mesh>;
}

/** 攝影師大叔身旁的黑色三腳架。 */
export function NpcTripod() {
  return <group position={[0.62, 0, 0.12]}>
    {[0, 1, 2].map((index) => {
      const angle = (index / 3) * Math.PI * 2;
      return <mesh key={`tripod-leg-${index}`} position={[Math.cos(angle) * 0.16, 0.44, Math.sin(angle) * 0.16]}
        rotation={[Math.sin(angle) * 0.32, 0, -Math.cos(angle) * 0.32]}>
        <cylinderGeometry args={[0.014, 0.014, 0.92, 6]} />
        <meshStandardMaterial color="#1F2124" roughness={0.7} metalness={0.25} />
      </mesh>;
    })}
    <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.05, 0.05, 0.05, 10]} /><meshStandardMaterial color="#2A2D31" roughness={0.6} metalness={0.3} /></mesh>
    <mesh position={[0, 1.02, 0]}><boxGeometry args={[0.2, 0.13, 0.12]} /><meshStandardMaterial color="#1B1D20" roughness={0.55} metalness={0.3} /></mesh>
    <mesh position={[0, 1.02, 0.09]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.08, 12]} /><meshStandardMaterial color="#4D5A66" metalness={0.55} roughness={0.28} /></mesh>
  </group>;
}

export default function ShirakawaNpcProps({ npc }: { npc: ShirakawaNpc }) {
  switch (npc.prop) {
    case 'baton':
      return <group>
        <mesh position={[0.26, 0.98, 0.18]} rotation={[0, 0, 0.42]}>
          <cylinderGeometry args={[0.022, 0.022, 0.44, 8]} />
          <meshStandardMaterial color="#FFE6A8" emissive="#FFB84D" emissiveIntensity={1.5} roughness={0.4} />
        </mesh>
        <mesh position={[-0.2, 0.8, 0.22]}>
          <boxGeometry args={[0.085, 0.085, 0.06]} />
          <meshStandardMaterial color="#B6402C" roughness={0.6} />
        </mesh>
      </group>;
    case 'cane':
      return <mesh position={[0.3, 0.55, 0.14]}>
        <cylinderGeometry args={[0.022, 0.03, 1.1, 7]} />
        <meshStandardMaterial color="#5A3D28" roughness={0.94} />
      </mesh>;
    case 'tray':
      return <group position={[0, 0.92, 0.26]}>
        <mesh castShadow><boxGeometry args={[0.42, 0.032, 0.3]} /><meshStandardMaterial color="#6B4A2F" roughness={0.9} /></mesh>
        <mesh position={[0.1, 0.07, 0]}><cylinderGeometry args={[0.052, 0.042, 0.09, 12]} /><meshStandardMaterial color="#F6EFE6" roughness={0.85} /></mesh>
        <Steam position={[0.1, 0.16, 0]} />
      </group>;
    case 'folded':
      return <group position={[0, 0.82, 0.2]}>
        <mesh><sphereGeometry args={[0.075, 10, 8]} /><meshStandardMaterial color={npc.look.skin} roughness={0.78} /></mesh>
        <mesh position={[0, -0.05, 0.03]} scale={[1.2, 0.7, 0.9]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color={npc.look.skin} roughness={0.78} /></mesh>
      </group>;
    case 'camera':
      return <group position={[0, 1.0, 0.24]}>
        <mesh castShadow><boxGeometry args={[0.21, 0.13, 0.1]} /><meshStandardMaterial color="#26282C" roughness={0.6} /></mesh>
        <mesh position={[0, 0, 0.062]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.048, 0.048, 0.05, 14]} /><meshStandardMaterial color="#4D5A66" metalness={0.55} roughness={0.28} /></mesh>
        <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.09, 0.03, 0.08]} /><meshStandardMaterial color="#33373C" roughness={0.6} /></mesh>
        <mesh position={[0, 0.16, -0.02]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.3, 0.022, 0.022]} /><meshStandardMaterial color="#2B2118" roughness={0.8} /></mesh>
      </group>;
    case 'ema':
      return <group position={[0, 0.88, 0.24]} rotation={[0.22, 0, 0.12]}>
        <mesh castShadow><cylinderGeometry args={[0.135, 0.135, 0.022, 5]} /><meshStandardMaterial color="#D8C39A" roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.04, 0]}><boxGeometry args={[0.1, 0.1, 0.012]} /><meshStandardMaterial color="#8C2F2F" roughness={0.8} /></mesh>
      </group>;
    case 'cups':
      return <group position={[0, 0.86, 0.24]}>
        {[-0.1, 0.1].map((dx) => <group key={`cup-${dx}`} position={[dx, 0, 0]}>
          <mesh><cylinderGeometry args={[0.055, 0.045, 0.11, 12]} /><meshStandardMaterial color="#F6EFE6" roughness={0.85} /></mesh>
          <Steam position={[0, 0.14, 0]} />
        </group>)}
      </group>;
    default:
      return null;
  }
}
