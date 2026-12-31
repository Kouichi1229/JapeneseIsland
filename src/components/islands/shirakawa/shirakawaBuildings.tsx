'use client';

import { GASSHO_HOUSE } from '../../../data/shirakawa/worldProps';
import { SHIRAKAWA_MATS as M } from './shirakawaPalette';

const ROOF_ANGLE = (GASSHO_HOUSE.roofAngleDeg * Math.PI) / 180;
const ROOF_SLOPE = Math.hypot(GASSHO_HOUSE.width / 2, GASSHO_HOUSE.ridgeHeight - GASSHO_HOUSE.eaveHeight);
const ROOF_MID_Y = (GASSHO_HOUSE.ridgeHeight + GASSHO_HOUSE.eaveHeight) / 2;
const SNOW_OFFSET = 0.14;

/** 合掌造：60 度急斜茅葺屋頂、深色木格柵與暖黃窗光（尺寸讀 `GASSHO_HOUSE`）。 */
export function GasshoHouse({
  position,
  rotation = 0,
  scale = 1,
  glow = 1,
}: {
  position: [number, number, number];
  rotation?: number;
  scale?: number;
  glow?: number;
}) {
  const { width, depth, ridgeHeight, eaveHeight } = GASSHO_HOUSE;
  const windowMaterial = (
    <meshStandardMaterial color="#FFB84D" emissive="#FFB84D" emissiveIntensity={0.35 + glow * 1.05} roughness={0.4} />
  );
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, eaveHeight / 2, 0]} material={M.woodDark} castShadow receiveShadow>
      <boxGeometry args={[width, eaveHeight, depth]} />
    </mesh>
    {[-2.3, -1.15, 0, 1.15, 2.3].map((x) => (
      <mesh key={`lattice-${x}`} position={[x, eaveHeight / 2, depth / 2 + 0.03]} material={M.wood} castShadow>
        <boxGeometry args={[0.12, eaveHeight - 0.16, 0.07]} />
      </mesh>
    ))}
    {[-1.7, 1.7].map((x) => (
      <mesh key={`window-${x}`} position={[x, eaveHeight * 0.62, depth / 2 + 0.07]}>
        <planeGeometry args={[1.0, 0.72]} />
        {windowMaterial}
      </mesh>
    ))}
    <mesh position={[0, eaveHeight * 0.34, depth / 2 + 0.07]}>
      <planeGeometry args={[2.2, 0.5]} />
      {windowMaterial}
    </mesh>
    <mesh position={[-width / 4, ROOF_MID_Y, 0]} rotation={[0, 0, ROOF_ANGLE]} material={M.thatch} castShadow>
      <boxGeometry args={[ROOF_SLOPE + 0.55, 0.22, depth + 0.95]} />
    </mesh>
    <mesh position={[width / 4, ROOF_MID_Y, 0]} rotation={[0, 0, -ROOF_ANGLE]} material={M.thatch} castShadow>
      <boxGeometry args={[ROOF_SLOPE + 0.55, 0.22, depth + 0.95]} />
    </mesh>
    <mesh
      position={[-width / 4 - Math.sin(ROOF_ANGLE) * SNOW_OFFSET, ROOF_MID_Y + Math.cos(ROOF_ANGLE) * SNOW_OFFSET, 0]}
      rotation={[0, 0, ROOF_ANGLE]}
      material={M.snow}
      castShadow
    >
      <boxGeometry args={[ROOF_SLOPE + 0.5, 0.16, depth + 0.9]} />
    </mesh>
    <mesh
      position={[width / 4 + Math.sin(ROOF_ANGLE) * SNOW_OFFSET, ROOF_MID_Y + Math.cos(ROOF_ANGLE) * SNOW_OFFSET, 0]}
      rotation={[0, 0, -ROOF_ANGLE]}
      material={M.snow}
      castShadow
    >
      <boxGeometry args={[ROOF_SLOPE + 0.5, 0.16, depth + 0.9]} />
    </mesh>
    <mesh position={[0, ridgeHeight + 0.04, 0]} material={M.snowLight} castShadow>
      <boxGeometry args={[0.46, 0.16, depth + 0.92]} />
    </mesh>
  </group>;
}

/** 白川八幡神社的本殿：切妻屋頂、注連繩與雪帽。 */
export function ShrineHall({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 1.5, 0]} material={M.woodDark} castShadow receiveShadow>
      <boxGeometry args={[5, 3, 4]} />
    </mesh>
    <mesh position={[0, 3.35, 0]} rotation={[0, 0, 0.42]} material={M.thatch} castShadow>
      <boxGeometry args={[3.6, 0.24, 4.7]} />
    </mesh>
    <mesh position={[0, 3.35, 0]} rotation={[0, 0, -0.42]} material={M.thatch} castShadow>
      <boxGeometry args={[3.6, 0.24, 4.7]} />
    </mesh>
    <mesh position={[0, 3.95, 0]} material={M.snow} castShadow>
      <boxGeometry args={[0.5, 0.18, 4.8]} />
    </mesh>
    <mesh position={[0, 2.2, 2.05]} material={M.rope}>
      <boxGeometry args={[3.2, 0.14, 0.12]} />
    </mesh>
    <mesh position={[0, 1.35, 2.06]}>
      <planeGeometry args={[1.6, 0.9]} />
      <meshStandardMaterial color="#FFB84D" emissive="#FFB84D" emissiveIntensity={0.8} roughness={0.4} />
    </mesh>
  </group>;
}

/** 山腳雪夜巴士站的木造候車亭：深棕木柱、覆雪斜屋頂與暖黃壁燈。 */
export function BusShelter({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    {[[-2.4, -1.1], [2.4, -1.1], [-2.4, 1.1], [2.4, 1.1]].map(([x, z]) => (
      <mesh key={`post-${x}-${z}`} position={[x, 1.25, z]} material={M.woodDark} castShadow>
        <boxGeometry args={[0.22, 2.5, 0.22]} />
      </mesh>
    ))}
    <mesh position={[0, 2.62, 0]} rotation={[0.12, 0, 0]} material={M.wood} castShadow>
      <boxGeometry args={[5.6, 0.18, 3.1]} />
    </mesh>
    <mesh position={[0, 2.8, 0]} rotation={[0.12, 0, 0]} material={M.snow} castShadow>
      <boxGeometry args={[5.5, 0.2, 3.0]} />
    </mesh>
    <mesh position={[0, 0.55, -0.75]} material={M.woodLight} castShadow>
      <boxGeometry args={[4.4, 0.16, 0.7]} />
    </mesh>
    <mesh position={[0, 0.3, -0.75]} material={M.woodDark}>
      <boxGeometry args={[4.2, 0.5, 0.18]} />
    </mesh>
    <mesh position={[0, 2.2, -1.15]} material={M.lampGlow}>
      <boxGeometry args={[0.5, 0.24, 0.2]} />
    </mesh>
  </group>;
}

/** 雪道旁預留給村長挑戰攤位的木造小亭。 */
export function TimberPavilion({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    {[[-1.3, -1.0], [1.3, -1.0], [-1.3, 1.0], [1.3, 1.0]].map(([x, z]) => (
      <mesh key={`pavilion-post-${x}-${z}`} position={[x, 1.15, z]} material={M.woodDark} castShadow>
        <boxGeometry args={[0.18, 2.3, 0.18]} />
      </mesh>
    ))}
    <mesh position={[0, 2.45, 0]} rotation={[0, Math.PI / 4, 0]} material={M.thatch} castShadow>
      <coneGeometry args={[2.3, 0.9, 4]} />
    </mesh>
    <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} material={M.snow} castShadow>
      <coneGeometry args={[2.1, 0.55, 4]} />
    </mesh>
    <mesh position={[0, 0.75, 0]} material={M.woodLight} castShadow>
      <boxGeometry args={[2.2, 0.14, 1.6]} />
    </mesh>
  </group>;
}

/** 停靠一台復古白川鄉接駁巴士（車頭朝 +z）。 */
export function ShuttleBus({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 1.55, 0]} material={M.busBody} castShadow receiveShadow>
      <boxGeometry args={[2.6, 2.3, 9]} />
    </mesh>
    <mesh position={[0, 1.25, 0]} material={M.busStripe}>
      <boxGeometry args={[2.64, 0.34, 9.02]} />
    </mesh>
    {[-3.0, -1.5, 0, 1.5, 3.0].map((z) => (
      <mesh key={`bus-window-${z}`} position={[0, 1.9, z]} material={M.busWindow}>
        <boxGeometry args={[2.64, 0.78, 1.1]} />
      </mesh>
    ))}
    <mesh position={[0, 2.78, 0]} material={M.snow} castShadow>
      <boxGeometry args={[2.5, 0.18, 8.9]} />
    </mesh>
    {[[-1.1, -3.1], [1.1, -3.1], [-1.1, 3.1], [1.1, 3.1]].map(([x, z]) => (
      <mesh key={`wheel-${x}-${z}`} position={[x, 0.55, z]} rotation={[0, 0, Math.PI / 2]} material={M.wheel} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.3, 14]} />
      </mesh>
    ))}
    <mesh position={[0, 1.15, 4.52]} material={M.lampGlow}>
      <boxGeometry args={[1.9, 0.42, 0.06]} />
    </mesh>
  </group>;
}

/** 橫跨莊川的木造索道吊橋：木扶手、鋼索覆雪與兩座橋塔。 */
export function SuspensionBridge({ position }: { position: [number, number, number] }) {
  const railPosts = Array.from({ length: 9 }, (_, index) => -6 + index * 1.5);
  return <group position={position}>
    <mesh position={[0, 0.5, 0]} material={M.wood} castShadow receiveShadow>
      <boxGeometry args={[3.2, 0.24, 13]} />
    </mesh>
    <mesh position={[0, 0.66, 0]} material={M.snow} castShadow>
      <boxGeometry args={[3.1, 0.08, 12.8]} />
    </mesh>
    {railPosts.map((z) => [-1.55, 1.55].map((x) => (
      <mesh key={`rail-post-${z}-${x}`} position={[x, 1.05, z]} material={M.woodDark} castShadow>
        <boxGeometry args={[0.1, 1.1, 0.1]} />
      </mesh>
    )))}
    {[-1.55, 1.55].map((x) => (
      <group key={`rail-${x}`}>
        <mesh position={[x, 1.6, 0]} material={M.woodLight} castShadow>
          <boxGeometry args={[0.12, 0.12, 13]} />
        </mesh>
        <mesh position={[x, 1.72, 0]} material={M.snow} castShadow>
          <boxGeometry args={[0.16, 0.08, 13]} />
        </mesh>
        <mesh position={[x, 2.05, 0]} material={M.steel}>
          <boxGeometry args={[0.06, 0.06, 13]} />
        </mesh>
      </group>
    ))}
    {[-5.8, 5.8].map((z) => (
      <group key={`tower-${z}`}>
        {[-1.75, 1.75].map((x) => (
          <mesh key={`tower-post-${x}`} position={[x, 1.9, z]} material={M.woodDark} castShadow>
            <boxGeometry args={[0.24, 3.8, 0.24]} />
          </mesh>
        ))}
        <mesh position={[0, 3.6, z]} material={M.woodDark} castShadow>
          <boxGeometry args={[4.0, 0.22, 0.3]} />
        </mesh>
        <mesh position={[0, 3.8, z]} material={M.snow} castShadow>
          <boxGeometry args={[4.0, 0.16, 0.36]} />
        </mesh>
      </group>
    ))}
  </group>;
}
