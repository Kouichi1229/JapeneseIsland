'use client';

/**
 * 白川鄉冬夜 NPC 的手持道具（純幾何）。
 *
 * 指揮棒與印章、木製手杖、木托盤與熱茶、交疊的雙手、單眼相機與三腳架、
 * 五角木繪馬與兩杯冒熱氣紙杯；全部貼在雙手高度，跟著身體微動作一起動。
 */
import type { ShirakawaNpc } from '../../../../data/shirakawa/npcs';
import {
  SHIRAKAWA_TRIPOD,
  shirakawaTripodLegs,
} from '../../../../features/shirakawa/engine/shirakawaTripod';

function Steam({ position }: { position: [number, number, number] }) {
  return <mesh position={position}>
    <coneGeometry args={[0.045, 0.13, 6]} />
    <meshBasicMaterial color="#FFFFFF" transparent opacity={0.26} depthWrite={false} />
  </mesh>;
}

/**
 * 攝影師大叔身旁的黑色三腳架：三隻腳的腳尖貼地張開、頂端收束成一點，
 * 水平雲台在上方撐住單眼相機。姿態全部來自 `shirakawaTripodLegs()`。
 */
export function NpcTripod() {
  const legs = shirakawaTripodLegs();
  const { offset, apexY, legRadius, headY, headWidth, headDepth, cameraY, lensLength } = SHIRAKAWA_TRIPOD;
  return <group position={[offset.x, 0, offset.z]}>
    {legs.map((leg) => <mesh
      key={`tripod-leg-${leg.index}`}
      position={leg.center}
      quaternion={leg.quaternion}
      castShadow
    >
      <cylinderGeometry args={[legRadius, legRadius * 0.8, leg.length, 6]} />
      <meshStandardMaterial color="#1F2124" roughness={0.7} metalness={0.25} />
    </mesh>)}
    {/* 三隻腳收束的頂端套筒與水平雲台 */}
    <mesh position={[0, apexY, 0]}>
      <cylinderGeometry args={[0.05, 0.045, 0.07, 10]} />
      <meshStandardMaterial color="#2A2D31" roughness={0.6} metalness={0.3} />
    </mesh>
    <mesh position={[0, headY, 0]} castShadow>
      <boxGeometry args={[headWidth, 0.04, headDepth]} />
      <meshStandardMaterial color="#2A2D31" roughness={0.5} metalness={0.35} />
    </mesh>
    {/* 雲台上的單眼相機：機身在上、鏡頭朝前 */}
    <mesh position={[0, cameraY, 0]} castShadow>
      <boxGeometry args={[0.2, 0.12, 0.12]} />
      <meshStandardMaterial color="#1B1D20" roughness={0.55} metalness={0.3} />
    </mesh>
    <mesh position={[0, cameraY, headDepth / 2 + lensLength / 2]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.045, 0.045, lensLength, 12]} />
      <meshStandardMaterial color="#4D5A66" metalness={0.55} roughness={0.28} />
    </mesh>
  </group>;
}

export default function ShirakawaNpcProps({ npc }: { npc: ShirakawaNpc }) {
  switch (npc.prop) {
    case 'baton':
      return <group>
        <mesh position={[0.24, 0.66, 0.22]} rotation={[0, 0, 0.42]}>
          <cylinderGeometry args={[0.02, 0.02, 0.4, 8]} />
          <meshStandardMaterial color="#FFE6A8" emissive="#FFB84D" emissiveIntensity={1.5} roughness={0.4} />
        </mesh>
        <mesh position={[-0.16, 0.6, 0.24]}>
          <boxGeometry args={[0.075, 0.075, 0.05]} />
          <meshStandardMaterial color="#B6402C" roughness={0.6} />
        </mesh>
      </group>;
    case 'cane':
      return <group>
        <mesh position={[0.28, 0.32, 0.14]}>
          <cylinderGeometry args={[0.02, 0.028, 0.64, 7]} />
          <meshStandardMaterial color="#5A3D28" roughness={0.94} />
        </mesh>
        <mesh position={[0.28, 0.65, 0.14]}>
          <sphereGeometry args={[0.035, 10, 8]} />
          <meshStandardMaterial color="#5A3D28" roughness={0.94} />
        </mesh>
      </group>;
    case 'tray':
      return <group position={[0, 0.6, 0.28]}>
        <mesh castShadow>
          <boxGeometry args={[0.34, 0.03, 0.24]} />
          <meshStandardMaterial color="#6B4A2F" roughness={0.9} />
        </mesh>
        <mesh position={[0.08, 0.06, 0]}>
          <cylinderGeometry args={[0.045, 0.037, 0.08, 12]} />
          <meshStandardMaterial color="#F6EFE6" roughness={0.85} />
        </mesh>
        <Steam position={[0.08, 0.14, 0]} />
      </group>;
    case 'folded':
      return <group position={[0, 0.58, 0.26]}>
        <mesh>
          <sphereGeometry args={[0.058, 10, 8]} />
          <meshStandardMaterial color={npc.look.skin} roughness={0.78} />
        </mesh>
        <mesh position={[0, -0.04, 0.03]} scale={[1.2, 0.7, 0.9]}>
          <sphereGeometry args={[0.054, 10, 8]} />
          <meshStandardMaterial color={npc.look.skin} roughness={0.78} />
        </mesh>
      </group>;
    case 'camera':
      return <group position={[0, 0.6, 0.26]}>
        <mesh castShadow>
          <boxGeometry args={[0.18, 0.11, 0.08]} />
          <meshStandardMaterial color="#26282C" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.052]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.04, 14]} />
          <meshStandardMaterial color="#4D5A66" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[0.075, 0.025, 0.065]} />
          <meshStandardMaterial color="#33373C" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.13, -0.02]} rotation={[0.3, 0, 0]}>
          <boxGeometry args={[0.24, 0.018, 0.018]} />
          <meshStandardMaterial color="#2B2118" roughness={0.8} />
        </mesh>
      </group>;
    case 'ema':
      return <group position={[0, 0.6, 0.28]} rotation={[0.22, 0, 0.12]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.115, 0.115, 0.02, 5]} />
          <meshStandardMaterial color="#D8C39A" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[0.085, 0.085, 0.01]} />
          <meshStandardMaterial color="#8C2F2F" roughness={0.8} />
        </mesh>
      </group>;
    case 'cups':
      return <group position={[0, 0.6, 0.27]}>
        {[-0.085, 0.085].map((dx) => <group key={`cup-${dx}`} position={[dx, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.048, 0.04, 0.1, 12]} />
            <meshStandardMaterial color="#F6EFE6" roughness={0.85} />
          </mesh>
          <Steam position={[0, 0.12, 0]} />
        </group>)}
      </group>;
    default:
      return null;
  }
}
