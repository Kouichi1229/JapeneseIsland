'use client';

/**
 * 竹富島・星砂海灘（世界地圖地標版）。
 *
 * 白沙海灘往海面延伸，外緣是漸層淺藍浪花與白色泡沫；小徑兩側有珊瑚石矮牆、
 * 扶桑花與林投樹，木棧道加裝麻繩護欄，旁邊停著水牛車與觀光木牌。
 */

import { Hibiscus, PalmTree } from '../../../../islands/okinawa/okinawaModels';
import { BeachParasol, BEACH_PALETTE, Shell, StarSandCluster, Starfish } from './taketomi/beachProps';
import { RopeBoardwalk } from './taketomi/boardwalk';
import { BuffaloCart } from './taketomi/buffaloCart';
import { BuffaloCartSign } from './taketomi/buffaloCartSign';
import { CoralStoneWall, PandanusTree } from './taketomi/coralGarden';

const SURF_LAYERS = [
  { radius: 2.3, z: 0.55, y: 0.012, color: BEACH_PALETTE.shallow, opacity: 0.55 },
  { radius: 2.05, z: 0.55, y: 0.018, color: BEACH_PALETTE.surf, opacity: 0.55 },
  { radius: 1.86, z: 0.55, y: 0.024, color: BEACH_PALETTE.foam, opacity: 0.45 },
];

const FOAM_BLOBS: [number, number, number][] = [
  [-1.32, 0.62, 0.2], [-0.86, 0.9, 0.24], [-0.32, 1.02, 0.18], [0.28, 1.0, 0.22],
  [0.82, 0.86, 0.2], [1.28, 0.6, 0.17], [1.5, 0.22, 0.14], [-1.52, 0.24, 0.14],
];

const SHELLS: [number, number][] = [[-0.5, 0.42], [0.36, 0.5], [0.72, 0.12], [-0.86, 0.05]];

export function TaketomiBeachLandmark() {
  return <group>
    {SURF_LAYERS.map((layer) => <mesh
      key={`surf-${layer.radius}`}
      position={[0, layer.y, layer.z]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={2}
      receiveShadow
    >
      <circleGeometry args={[layer.radius, 36]} />
      <meshStandardMaterial
        color={layer.color}
        transparent
        opacity={layer.opacity}
        roughness={0.3}
        metalness={0.05}
        depthWrite={false}
      />
    </mesh>)}

    <mesh position={[0, 0.03, 0.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[1.72, 36]} />
      <meshStandardMaterial color={BEACH_PALETTE.sand} roughness={1} />
    </mesh>
    <mesh position={[0, 0.034, 0.06]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[1.34, 32]} />
      <meshStandardMaterial color={BEACH_PALETTE.drySand} roughness={1} />
    </mesh>

    {FOAM_BLOBS.map(([x, z, size]) => <mesh key={`foam-blob-${x}`} position={[x, 0.04, z]} scale={[size, size * 0.34, size * 0.7]}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial color="#ffffff" transparent opacity={0.7} depthWrite={false} roughness={0.6} />
    </mesh>)}

    <CoralStoneWall position={[-1.12, 0.03, 0.36]} rotation={0.42} length={1.15} height={0.42} />
    <CoralStoneWall position={[1.16, 0.03, 0.24]} rotation={-0.36} length={1.0} height={0.4} />
    <Hibiscus position={[-1.32, 0.03, -0.16]} scale={0.62} />
    <Hibiscus position={[1.18, 0.03, 0.86]} scale={0.55} />
    <PalmTree position={[1.5, 0.03, -0.62]} scale={0.58} />
    <PandanusTree position={[-1.5, 0.03, -0.72]} rotation={0.8} scale={0.5} />

    <RopeBoardwalk position={[0, 0.035, 0.52]} length={1.5} width={0.6} scale={0.9} />
    <BuffaloCart position={[0.82, 0.035, 0.5]} rotation={0.55} scale={0.42} />
    <BuffaloCartSign position={[-0.62, 0.035, 0.92]} rotation={-0.15} scale={0.5} />

    <StarSandCluster position={[-0.42, 0.04, 0.72]} radius={0.34} count={8} seed={5} scale={0.8} />
    <StarSandCluster position={[0.34, 0.04, 0.86]} radius={0.3} count={7} seed={17} scale={0.7} />
    <Starfish position={[-0.15, 0.04, 0.62]} rotation={0.7} scale={0.7} />
    <Starfish position={[0.55, 0.04, 0.3]} rotation={-1.1} scale={0.6} color="#e46f5a" />
    {SHELLS.map(([x, z], index) => <Shell key={`shell-${x}`} position={[x, 0.04, z]} rotation={index * 1.1} scale={0.8} />)}
    <BeachParasol position={[-0.86, 0.035, 0.52]} rotation={0.4} scale={0.55} />
  </group>;
}
