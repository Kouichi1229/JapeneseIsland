'use client';

import { GASSHO_HOUSE, SHIRAKAWA_PAVILION_EAVE_Y } from '../../../data/shirakawa/worldProps';
import {
  GASSHO_GABLE_FRONT,
  GASSHO_ROOF,
  ROOF_RIDGE_BEAM,
  SHRINE_ROOF,
  gableMeshScale,
  triangleHalfWidthAt,
} from '../../../features/shirakawa/engine/shirakawaRoofProfile';
import { SHIRAKAWA_MATS as M } from './shirakawaPalette';

const GABLE = GASSHO_ROOF.gable;
/** 山牆網格軸向縮放：`[半底寬, 厚度, 高度]`（見 `GABLE_TRIANGLE_MESH`）。 */
const GABLE_SCALE = gableMeshScale(GABLE);
const GABLE_WINDOW_Y = GASSHO_ROOF.eaveY + GASSHO_ROOF.rise * GASSHO_GABLE_FRONT.windowRatio;

/** 合掌造前後兩端的三角形木板山牆（妻壁）：封死屋頂下方的三角形大中空。 */
function GasshoGable({ side, glow }: { side: 1 | -1; glow: number }) {
  const faceZ = side * (GASSHO_ROOF.depth / 2 + 0.02);
  const windowMaterial = (
    <meshStandardMaterial
      color={GASSHO_GABLE_FRONT.windowGlow}
      emissive={GASSHO_GABLE_FRONT.windowGlow}
      emissiveIntensity={0.45 + glow * 1.05}
      roughness={0.42}
    />
  );
  return <group position={[0, 0, faceZ]}>
    <mesh
      position={[0, GABLE.centerY, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={GABLE_SCALE}
      castShadow
      receiveShadow
    >
      <cylinderGeometry args={[1, 1, 0.16, 3]} />
      <meshStandardMaterial color={GASSHO_GABLE_FRONT.wood} roughness={0.94} flatShading />
    </mesh>
    {/* 閣樓兩條橫向木樑 */}
    {GASSHO_GABLE_FRONT.beamRatios.map((ratio) => {
      const y = GASSHO_ROOF.eaveY + GASSHO_ROOF.rise * ratio;
      return <mesh key={`gable-beam-${ratio}`} position={[0, y, side * 0.1]} castShadow>
        <boxGeometry args={[triangleHalfWidthAt(GABLE, y) * 2 - 0.16, GASSHO_GABLE_FRONT.beamThickness, 0.1]} />
        <meshStandardMaterial color={GASSHO_GABLE_FRONT.wood} roughness={0.9} />
      </mesh>;
    })}
    {/* 兩扇暖黃透光閣樓木格窗 */}
    {GASSHO_GABLE_FRONT.windowOffsets.map((x) => (
      <group key={`gable-window-${x}`} position={[x, GABLE_WINDOW_Y, side * 0.12]}>
        <mesh castShadow>
          <boxGeometry args={[GASSHO_GABLE_FRONT.windowWidth, GASSHO_GABLE_FRONT.windowHeight, 0.06]} />
          <meshStandardMaterial color={GASSHO_GABLE_FRONT.wood} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, side * 0.045]}>
          <planeGeometry args={[GASSHO_GABLE_FRONT.windowWidth - 0.14, GASSHO_GABLE_FRONT.windowHeight - 0.12]} />
          {windowMaterial}
        </mesh>
        {[-0.16, 0.16].map((bar) => (
          <mesh key={`gable-lattice-${bar}`} position={[bar, 0, side * 0.055]}>
            <boxGeometry args={[0.03, GASSHO_GABLE_FRONT.windowHeight - 0.12, 0.02]} />
            <meshStandardMaterial color={GASSHO_GABLE_FRONT.wood} roughness={0.9} />
          </mesh>
        ))}
      </group>
    ))}
  </group>;
}

/** 合掌造：60 度急斜茅葺屋頂、前後封閉山牆、深色木格柵與暖黃窗光（尺寸讀 `GASSHO_HOUSE`）。 */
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
    {GASSHO_ROOF.panels.map((panel) => (
      <group key={`gassho-roof-${panel.side}`}>
        <mesh position={[panel.x, panel.y, 0]} rotation={[0, 0, panel.rotationZ]} material={M.thatch} castShadow>
          <boxGeometry args={[panel.slopeLength + 0.55, 0.22, depth + 0.95]} />
        </mesh>
        <mesh position={[panel.snowX, panel.snowY, 0]} rotation={[0, 0, panel.rotationZ]} material={M.snow} castShadow>
          <boxGeometry args={[panel.slopeLength + 0.5, 0.16, depth + 0.9]} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, ridgeHeight + ROOF_RIDGE_BEAM.lift, 0]} material={M.woodDark} castShadow>
      <boxGeometry args={[ROOF_RIDGE_BEAM.width, ROOF_RIDGE_BEAM.thickness, depth + 0.92]} />
    </mesh>
    <mesh position={[0, ridgeHeight + ROOF_RIDGE_BEAM.lift + 0.1, 0]} material={M.snowLight} castShadow>
      <boxGeometry args={[ROOF_RIDGE_BEAM.snowWidth, ROOF_RIDGE_BEAM.snowThickness, depth + 0.94]} />
    </mesh>
    <GasshoGable side={1} glow={glow} />
    <GasshoGable side={-1} glow={glow} />
  </group>;
}

/** 白川八幡神社的本殿：倒 V 人字屋頂（中央屋脊最高）、封閉山牆、注連繩與雪帽。 */
export function ShrineHall({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 1.5, 0]} material={M.woodDark} castShadow receiveShadow>
      <boxGeometry args={[5, 3, 4]} />
    </mesh>
    {SHRINE_ROOF.panels.map((panel) => (
      <group key={`shrine-roof-${panel.side}`}>
        <mesh position={[panel.x, panel.y, 0]} rotation={[0, 0, panel.rotationZ]} material={M.thatch} castShadow>
          <boxGeometry args={[panel.slopeLength + 0.12, 0.24, SHRINE_ROOF.depth]} />
        </mesh>
        <mesh position={[panel.snowX, panel.snowY, 0]} rotation={[0, 0, panel.rotationZ]} material={M.snow} castShadow>
          <boxGeometry args={[panel.slopeLength + 0.06, 0.16, SHRINE_ROOF.depth - 0.06]} />
        </mesh>
      </group>
    ))}
    {/* 棟木壓在屋脊最高處，厚雪緊貼其上 */}
    <mesh position={[0, SHRINE_ROOF.ridgeY + 0.03, 0]} material={M.woodDark} castShadow>
      <boxGeometry args={[0.5, 0.18, SHRINE_ROOF.depth + 0.1]} />
    </mesh>
    <mesh position={[0, SHRINE_ROOF.ridgeY + 0.19, 0]} material={M.snow} castShadow>
      <boxGeometry args={[0.58, 0.14, SHRINE_ROOF.depth + 0.16]} />
    </mesh>
    {/* 前後三角形山牆，封住屋頂下方的中空 */}
    {[-1, 1].map((side) => (
      <mesh
        key={`shrine-gable-${side}`}
        position={[0, SHRINE_ROOF.gable.centerY, side * 2.02]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={gableMeshScale(SHRINE_ROOF.gable)}
        material={M.woodDark}
        castShadow
      >
        <cylinderGeometry args={[1, 1, 0.12, 3]} />
      </mesh>
    ))}
    <mesh position={[0, 2.2, 2.12]} material={M.rope}>
      <boxGeometry args={[3.2, 0.14, 0.12]} />
    </mesh>
    <mesh position={[0, 1.35, 2.1]}>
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

/** 雪道旁預留給村長挑戰攤位的木造小亭：四坡屋面的屋簷下緣釘在 `SHIRAKAWA_PAVILION_EAVE_Y`。 */
export function TimberPavilion({ position }: { position: [number, number, number] }) {
  const eaveY = SHIRAKAWA_PAVILION_EAVE_Y;
  return <group position={position}>
    {[[-1.3, -1.0], [1.3, -1.0], [-1.3, 1.0], [1.3, 1.0]].map(([x, z]) => (
      <mesh key={`pavilion-post-${x}-${z}`} position={[x, 1.15, z]} material={M.woodDark} castShadow>
        <boxGeometry args={[0.18, 2.3, 0.18]} />
      </mesh>
    ))}
    <mesh position={[0, eaveY + 0.45, 0]} rotation={[0, Math.PI / 4, 0]} material={M.thatch} castShadow>
      <coneGeometry args={[2.3, 0.9, 4]} />
    </mesh>
    <mesh position={[0, eaveY + 0.75, 0]} rotation={[0, Math.PI / 4, 0]} material={M.snow} castShadow>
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
