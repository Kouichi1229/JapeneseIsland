'use client';

type Vec3 = [number, number, number];

const THATCH = '#8C7355';
const RIDGE_WOOD = '#4E3824';
const BODY_WOOD = '#4A3525';
const BEAM_WOOD = '#3A281C';
const GABLE_PLASTER = '#F5F2EB';
const SHOJI_GLOW = '#FFE082';
const STONE = '#8E8A80';

function ShojiWindow({ position, rotation = 0, width = 0.28, height = 0.26, night }: {
  position: Vec3;
  rotation?: number;
  width?: number;
  height?: number;
  night: boolean;
}) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0, 0]}><boxGeometry args={[width + 0.06, height + 0.06, 0.03]} /><meshStandardMaterial color={BEAM_WOOD} roughness={0.9} /></mesh>
    <mesh position={[0, 0, 0.022]}><boxGeometry args={[width, height, 0.02]} /><meshStandardMaterial color={SHOJI_GLOW} emissive={SHOJI_GLOW} emissiveIntensity={night ? 1.5 : 0.42} roughness={0.8} /></mesh>
    {[-0.33, 0.33].map((ratio) => <mesh key={`v-${ratio}`} position={[width * ratio, 0, 0.038]}><boxGeometry args={[0.012, height, 0.012]} /><meshStandardMaterial color={BEAM_WOOD} /></mesh>)}
    {[-0.33, 0.33].map((ratio) => <mesh key={`h-${ratio}`} position={[0, height * ratio, 0.038]}><boxGeometry args={[width, 0.012, 0.012]} /><meshStandardMaterial color={BEAM_WOOD} /></mesh>)}
  </group>;
}

function GableWall({ side, depth, roofRadius, roofCenterY, gableScaleY, gableBaseWidth, gableBottomY, gableTopY, night }: {
  side: 1 | -1;
  depth: number;
  roofRadius: number;
  roofCenterY: number;
  gableScaleY: number;
  gableBaseWidth: number;
  gableBottomY: number;
  gableTopY: number;
  night: boolean;
}) {
  const gableHeight = gableTopY - gableBottomY;
  const faceZ = side * (depth / 2 + 0.055);

  return <group>
    {/* 三邊柱體轉 -90° 後 local z 才是世界高度、local y 是厚度，高度縮放必須放第三軸。 */}
    <mesh position={[0, roofCenterY, side * (depth / 2 + 0.02)]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.03, 1, gableScaleY]} castShadow receiveShadow>
      <cylinderGeometry args={[roofRadius, roofRadius, 0.08, 3]} />
      <meshStandardMaterial color={GABLE_PLASTER} roughness={0.96} flatShading />
    </mesh>
    <mesh position={[0, gableBottomY + 0.028, faceZ]}><boxGeometry args={[gableBaseWidth, 0.055, 0.035]} /><meshStandardMaterial color={BEAM_WOOD} roughness={0.9} /></mesh>
    <mesh position={[0, gableBottomY + gableHeight * 0.48, faceZ]}><boxGeometry args={[0.055, gableHeight * 0.9, 0.035]} /><meshStandardMaterial color={BEAM_WOOD} roughness={0.9} /></mesh>
    {[0.3, 0.58].map((ratio) => <mesh key={`beam-${ratio}`} position={[0, gableBottomY + gableHeight * ratio, faceZ]}>
      <boxGeometry args={[gableBaseWidth * (1 - ratio) * 0.96, 0.045, 0.035]} />
      <meshStandardMaterial color={BEAM_WOOD} roughness={0.9} />
    </mesh>)}
    {[0.44, 0.72].map((ratio) => {
      const widthAtRatio = gableBaseWidth * (1 - ratio);
      const windowWidth = Math.min(0.24, widthAtRatio * 0.44);
      const windowHeight = ratio > 0.6 ? 0.14 : 0.17;
      return <group key={`gable-window-${ratio}`} position={[0, gableBottomY + gableHeight * ratio, faceZ]}>
        <mesh position={[0, 0, 0.012]}><boxGeometry args={[windowWidth + 0.05, windowHeight + 0.05, 0.025]} /><meshStandardMaterial color={BEAM_WOOD} roughness={0.9} /></mesh>
        <mesh position={[0, 0, 0.03]}><boxGeometry args={[windowWidth, windowHeight, 0.02]} /><meshStandardMaterial color={SHOJI_GLOW} emissive={SHOJI_GLOW} emissiveIntensity={night ? 1.35 : 0.4} roughness={0.8} /></mesh>
      </group>;
    })}
  </group>;
}

export type ShirakawaHouseProps = {
  position?: Vec3;
  rotation?: number;
  scale?: number;
  snowy?: boolean;
  night?: boolean;
  width?: number;
  depth?: number;
  wallHeight?: number;
};

export function ShirakawaHouse({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
  snowy = true,
  night = false,
  width = 1.35,
  depth = 2,
  wallHeight = 0.75,
}: ShirakawaHouseProps) {
  const w = width;
  const d = depth;
  const h = wallHeight;
  const roofWidth = w * 1.16;
  const roofRadius = roofWidth / (Math.sqrt(3) * 1.05);
  const roofScaleY = 1.45;
  const roofHeight = 1.5 * roofRadius * roofScaleY;
  const roofLength = d + 0.3;
  const roofCenterY = h + 0.5 * roofRadius * roofScaleY;
  const apexY = roofCenterY + roofRadius * roofScaleY;
  const roofHalfWidth = 0.8660254 * roofRadius * 1.05;
  const gableScaleY = 1.43;
  const gableBaseWidth = 1.7320508 * roofRadius * 1.03;
  const gableBottomY = roofCenterY - 0.5 * roofRadius * gableScaleY;
  const gableTopY = roofCenterY + roofRadius * gableScaleY;
  const slopeAngle = Math.atan2(roofHeight, roofHalfWidth);
  const slopeLength = Math.hypot(roofHeight, roofHalfWidth);
  const windowEmissive = night ? 1.35 : 0.4;

  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.04, 0]} receiveShadow><boxGeometry args={[w * 1.06, 0.08, d * 1.03]} /><meshStandardMaterial color="#7B766C" roughness={1} flatShading /></mesh>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={BODY_WOOD} roughness={0.98} flatShading /></mesh>

    {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`post-${sx}-${sz}`} position={[sx * (w / 2 + 0.015), h / 2, sz * (d / 2 + 0.015)]} castShadow>
      <boxGeometry args={[0.075, h, 0.075]} />
      <meshStandardMaterial color={BEAM_WOOD} roughness={0.9} />
    </mesh>))}

    {[-1, 1].map((sx) => <group key={`side-frame-${sx}`}>
      {[0.32, 0.68, 0.94].map((ratio) => <mesh key={`side-beam-${ratio}`} position={[sx * (w / 2 + 0.02), h * ratio, 0]}>
        <boxGeometry args={[0.035, 0.045, d * 1.01]} />
        <meshStandardMaterial color={BEAM_WOOD} roughness={0.9} />
      </mesh>)}
      <mesh position={[sx * (w / 2 + 0.02), h * 0.5, 0]}><boxGeometry args={[0.035, h * 0.9, 0.055]} /><meshStandardMaterial color={BEAM_WOOD} roughness={0.9} /></mesh>
      <ShojiWindow position={[sx * (w / 2 + 0.035), h * 0.52, 0.24]} rotation={Math.PI / 2} width={0.24} height={0.2} night={night} />
    </group>)}

    {[-1, 1].map((sz) => <group key={`end-frame-${sz}`}>
      {[0.06, h - 0.06].map((y) => <mesh key={`end-beam-${y}`} position={[0, y, sz * (d / 2 + 0.02)]}>
        <boxGeometry args={[w * 1.01, 0.045, 0.035]} />
        <meshStandardMaterial color={BEAM_WOOD} roughness={0.9} />
      </mesh>)}
      <mesh position={[0, h / 2, sz * (d / 2 + 0.02)]}><boxGeometry args={[0.045, h * 0.9, 0.035]} /><meshStandardMaterial color={BEAM_WOOD} roughness={0.9} /></mesh>
    </group>)}

    <group position={[-0.3, 0, d / 2 + 0.04]}>
      <mesh position={[0, 0.33, 0]}><boxGeometry args={[0.46, 0.64, 0.03]} /><meshStandardMaterial color={BEAM_WOOD} roughness={0.9} /></mesh>
      {[-0.105, 0.105].map((x) => <mesh key={`door-panel-${x}`} position={[x, 0.33, 0.022]}>
        <boxGeometry args={[0.19, 0.54, 0.035]} />
        <meshStandardMaterial color="#5B4030" roughness={0.92} />
      </mesh>)}
      <mesh position={[0, 0.62, 0.04]}><boxGeometry args={[0.32, 0.06, 0.025]} /><meshStandardMaterial color={SHOJI_GLOW} emissive={SHOJI_GLOW} emissiveIntensity={windowEmissive} roughness={0.8} /></mesh>
    </group>
    <ShojiWindow position={[0.36, 0.42, d / 2 + 0.045]} width={0.3} height={0.28} night={night} />
    <mesh position={[-0.3, 0.025, d / 2 + 0.16]} receiveShadow><boxGeometry args={[0.52, 0.05, 0.22]} /><meshStandardMaterial color="#8C8B85" roughness={1} flatShading /></mesh>

    <GableWall side={1} depth={d} roofRadius={roofRadius} roofCenterY={roofCenterY} gableScaleY={gableScaleY} gableBaseWidth={gableBaseWidth} gableBottomY={gableBottomY} gableTopY={gableTopY} night={night} />
    <GableWall side={-1} depth={d} roofRadius={roofRadius} roofCenterY={roofCenterY} gableScaleY={gableScaleY} gableBaseWidth={gableBaseWidth} gableBottomY={gableBottomY} gableTopY={gableTopY} night={night} />

    <mesh position={[0, roofCenterY, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.05, 1, roofScaleY]} castShadow receiveShadow>
      <cylinderGeometry args={[roofRadius, roofRadius, roofLength, 3]} />
      <meshStandardMaterial color={THATCH} roughness={1} flatShading />
    </mesh>

    <mesh position={[0, apexY + 0.025, 0]} castShadow><boxGeometry args={[0.09, 0.08, roofLength + 0.06]} /><meshStandardMaterial color={RIDGE_WOOD} roughness={0.88} /></mesh>
    {[-1, 1].map((side) => <group key={`chigi-${side}`} position={[0, apexY + 0.17, side * (roofLength / 2 - 0.02)]}>
      {[-1, 1].map((direction) => <mesh key={`chigi-blade-${direction}`} rotation={[0, 0, direction * 0.55]} castShadow>
        <boxGeometry args={[0.045, 0.42, 0.045]} />
        <meshStandardMaterial color={RIDGE_WOOD} roughness={0.85} />
      </mesh>)}
      <mesh position={[0, -0.08, 0]}><boxGeometry args={[0.2, 0.05, 0.08]} /><meshStandardMaterial color={RIDGE_WOOD} roughness={0.85} /></mesh>
    </group>)}

    {snowy && [-1, 1].map((side) => {
      const normalX = side * Math.sin(slopeAngle);
      const normalY = Math.cos(slopeAngle);
      const offset = 0.035;
      return <mesh key={`snow-slope-${side}`} position={[side * roofHalfWidth / 2 + normalX * offset, h + roofHeight / 2 + normalY * offset, 0]} rotation={[0, 0, -side * slopeAngle]} castShadow>
        <boxGeometry args={[slopeLength, 0.04, roofLength * 0.97]} />
        <meshStandardMaterial color="#F8FCFF" roughness={0.96} flatShading />
      </mesh>;
    })}
  </group>;
}

function Cedar({ position, scale = 1, snowy = true }: { position: Vec3; scale?: number; snowy?: boolean }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.06, 0.1, 0.5, 5]} /><meshStandardMaterial color="#4B3A2A" roughness={1} /></mesh>
    {[0.55, 0.82, 1.06].map((y, index) => <mesh key={`cedar-${y}`} position={[0, y, 0]} castShadow>
      <coneGeometry args={[0.38 - index * 0.08, 0.5 - index * 0.05, 7]} />
      <meshStandardMaterial color={index === 0 ? '#2F5138' : '#3C6244'} roughness={0.95} flatShading />
    </mesh>)}
    {snowy && <mesh position={[0, 1.25, 0]}><coneGeometry args={[0.16, 0.22, 6]} /><meshStandardMaterial color="#F8FCFF" roughness={0.95} flatShading /></mesh>}
  </group>;
}

function StoneLantern({ position, night }: { position: Vec3; night: boolean }) {
  return <group position={position}>
    <mesh position={[0, 0.18, 0]} castShadow><cylinderGeometry args={[0.11, 0.14, 0.36, 6]} /><meshStandardMaterial color={STONE} roughness={1} flatShading /></mesh>
    <mesh position={[0, 0.42, 0]} castShadow><boxGeometry args={[0.26, 0.18, 0.26]} /><meshStandardMaterial color={STONE} roughness={1} flatShading /></mesh>
    <mesh position={[0, 0.42, 0]}><boxGeometry args={[0.18, 0.12, 0.18]} /><meshStandardMaterial color={SHOJI_GLOW} emissive={SHOJI_GLOW} emissiveIntensity={night ? 1.4 : 0.35} roughness={0.8} /></mesh>
    <mesh position={[0, 0.56, 0]} castShadow><coneGeometry args={[0.2, 0.14, 4]} /><meshStandardMaterial color="#77736A" roughness={1} flatShading /></mesh>
  </group>;
}

export function ShirakawaVillage({ night, snowy }: { night: boolean; snowy: boolean }) {
  return <group>
    <ShirakawaHouse position={[-2.35, 0.58, 0.7]} rotation={0.14} scale={1.03} snowy={snowy} night={night} />
    <ShirakawaHouse position={[0.05, 0.58, -1.15]} rotation={-0.2} scale={0.82} snowy={snowy} night={night} width={1.3} depth={1.9} />
    <ShirakawaHouse position={[2.4, 0.58, 0.55]} rotation={0.24} scale={0.92} snowy={snowy} night={night} />
    <ShirakawaHouse position={[0.9, 0.58, 2.5]} rotation={-0.32} scale={0.68} snowy={snowy} night={night} width={1.25} depth={1.8} />
    <Cedar position={[-4.0, 0.58, -0.8]} scale={1.25} snowy={snowy} />
    <Cedar position={[4.05, 0.58, -0.4]} scale={1.1} snowy={snowy} />
    <Cedar position={[-3.6, 0.58, 2.4]} scale={0.95} snowy={snowy} />
    <Cedar position={[3.65, 0.58, 2.5]} scale={1.05} snowy={snowy} />
    <StoneLantern position={[-1.25, 0.58, 2.55]} night={night} />
    <StoneLantern position={[2.0, 0.58, 2.75]} night={night} />
  </group>;
}
