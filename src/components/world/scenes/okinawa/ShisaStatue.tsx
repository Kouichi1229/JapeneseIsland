'use client';

/**
 * 精緻版沖繩守護石獅子（シーサー）。
 *
 * 以 Three.js 內建幾何體拼裝：多層球體捲毛、立體耳廓、粗眉與雙層眼珠、
 * 立體鼻頭與獠牙、蹲坐前肢與肉球、捲曲尾巴，以及刻有波浪紋的石造底座。
 * 左側閉口招福、右側張口驅邪，由 `ShisaGuardianPair` 成對擺放。
 */

const BODY = '#c85a32';
const BODY_DARK = '#a8462a';
const BELLY = '#e8b27a';
const MANE = '#e0a23e';
const MANE_LIGHT = '#f2c46a';
const STONE = '#b9b1a3';
const STONE_DARK = '#8f9aa3';
const MOUTH = '#3a1a12';
const TONGUE = '#e0473c';
const TOOTH = '#f7f1e3';
const EYE_WHITE = '#fff6e0';

export type ShisaVariant = 'closed' | 'open';

interface ShisaStatueProps {
  position?: [number, number, number];
  rotation?: number;
  scale?: number;
  variant?: ShisaVariant;
  bodyColor?: string;
  maneColor?: string;
}

function ManeCurls({ maneColor }: { maneColor: string }) {
  const outer = Array.from({ length: 12 }, (_, index) => (index / 12) * Math.PI * 2);
  const inner = Array.from({ length: 9 }, (_, index) => (index / 9) * Math.PI * 2 + 0.24);
  return <>
    {outer.map((angle, index) => {
      // 臉部正前方留空，捲毛只環繞後腦與兩頰。
      if (Math.cos(angle) > 0.72 && Math.abs(Math.sin(angle)) < 0.6) return null;
      return <mesh key={`mane-outer-${index}`} position={[Math.sin(angle) * 0.3, 0.74 + (index % 2) * 0.03, Math.cos(angle) * 0.24 + 0.02]} scale={[1, 0.86, 1]}>
        <sphereGeometry args={[0.095, 10, 8]} />
        <meshStandardMaterial color={index % 2 ? maneColor : MANE_LIGHT} roughness={0.72} />
      </mesh>;
    })}
    {inner.map((angle, index) => {
      if (Math.cos(angle) > 0.55) return null;
      return <mesh key={`mane-inner-${index}`} position={[Math.sin(angle) * 0.25, 0.9 + (index % 3) * 0.02, Math.cos(angle) * 0.2 - 0.01]}>
        <sphereGeometry args={[0.072, 9, 7]} />
        <meshStandardMaterial color={index % 2 ? MANE_LIGHT : maneColor} roughness={0.7} />
      </mesh>;
    })}
  </>;
}

function Paw({ x }: { x: number }) {
  return <group position={[x, 0.1, 0.29]}>
    <mesh castShadow>
      <sphereGeometry args={[0.105, 10, 8]} />
      <meshStandardMaterial color={BODY_DARK} roughness={0.78} />
    </mesh>
    {[-0.05, 0, 0.05].map((toe) => <mesh key={`toe-${x}-${toe}`} position={[toe, 0.02, 0.07]}>
      <sphereGeometry args={[0.032, 8, 6]} />
      <meshStandardMaterial color={BELLY} roughness={0.68} />
    </mesh>)}
  </group>;
}

export function ShisaStatue({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
  variant = 'closed',
  bodyColor = BODY,
  maneColor = MANE,
}: ShisaStatueProps) {
  const open = variant === 'open';
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {/* 石造底座與波浪紋 */}
    <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.46, 0.5, 0.14, 10]} />
      <meshStandardMaterial color={STONE} roughness={0.98} flatShading />
    </mesh>
    <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.36, 0.035, 5, 18]} />
      <meshStandardMaterial color={STONE_DARK} roughness={0.9} />
    </mesh>
    {Array.from({ length: 8 }, (_, index) => {
      const angle = (index / 8) * Math.PI * 2;
      return <mesh key={`wave-${index}`} position={[Math.sin(angle) * 0.42, 0.09, Math.cos(angle) * 0.42]} rotation={[0, -angle, 0.4]}>
        <boxGeometry args={[0.11, 0.03, 0.06]} />
        <meshStandardMaterial color={STONE_DARK} roughness={0.92} />
      </mesh>;
    })}

    {/* 蹲坐身軀與腹部 */}
    <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.24, 0.3, 0.34, 12]} />
      <meshStandardMaterial color={bodyColor} roughness={0.8} flatShading />
    </mesh>
    <mesh position={[0, 0.32, 0.14]} scale={[0.8, 0.9, 0.5]}>
      <sphereGeometry args={[0.2, 12, 10]} />
      <meshStandardMaterial color={BELLY} roughness={0.76} />
    </mesh>

    {/* 後腿、前肢與肉球 */}
    {[-0.2, 0.2].map((x) => <mesh key={`hind-${x}`} position={[x, 0.19, -0.02]} scale={[0.9, 1, 1.1]} castShadow>
      <sphereGeometry args={[0.15, 10, 8]} />
      <meshStandardMaterial color={bodyColor} roughness={0.82} />
    </mesh>)}
    {[-0.13, 0.13].map((x) => <mesh key={`leg-${x}`} position={[x, 0.22, 0.17]} rotation={[0.18, 0, x > 0 ? -0.06 : 0.06]} castShadow>
      <cylinderGeometry args={[0.058, 0.07, 0.26, 8]} />
      <meshStandardMaterial color={bodyColor} roughness={0.8} />
    </mesh>)}
    <Paw x={-0.13} />
    <Paw x={0.13} />

    {/* 捲曲尾巴 */}
    <mesh position={[0, 0.42, -0.3]} rotation={[0.5, 0, 0]}>
      <torusGeometry args={[0.13, 0.045, 6, 16, Math.PI * 1.5]} />
      <meshStandardMaterial color={bodyColor} roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.55, -0.36]}>
      <sphereGeometry args={[0.06, 8, 6]} />
      <meshStandardMaterial color={maneColor} roughness={0.7} />
    </mesh>

    {/* 立體耳廓 */}
    {[-1, 1].map((side) => <group key={`ear-${side}`} position={[side * 0.2, 0.94, 0.02]} rotation={[0, 0, side * -0.38]}>
      <mesh castShadow>
        <coneGeometry args={[0.075, 0.16, 5]} />
        <meshStandardMaterial color={bodyColor} roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, -0.01, 0.035]} scale={[0.62, 0.7, 0.5]}>
        <coneGeometry args={[0.06, 0.13, 5]} />
        <meshStandardMaterial color={BELLY} roughness={0.75} flatShading />
      </mesh>
    </group>)}

    {/* 大頭與吻部 */}
    <mesh position={[0, 0.74, 0.03]} scale={[1.06, 0.96, 0.96]} castShadow>
      <sphereGeometry args={[0.27, 16, 14]} />
      <meshStandardMaterial color={bodyColor} roughness={0.78} />
    </mesh>
    <mesh position={[0, 0.62, 0.21]} scale={[1, 0.72, 0.8]}>
      <sphereGeometry args={[0.16, 12, 10]} />
      <meshStandardMaterial color={bodyColor} roughness={0.78} />
    </mesh>

    {/* 粗眉 */}
    {[-1, 1].map((side) => <mesh key={`brow-${side}`} position={[side * 0.1, 0.83, 0.19]} rotation={[0.16, 0, side * 0.32]}>
      <boxGeometry args={[0.13, 0.045, 0.05]} />
      <meshStandardMaterial color={BODY_DARK} roughness={0.7} />
    </mesh>)}

    {/* 雙層大眼珠 */}
    {[-1, 1].map((side) => <group key={`eye-${side}`} position={[side * 0.1, 0.75, 0.19]}>
      <mesh scale={[1, 1.08, 0.9]}>
        <sphereGeometry args={[0.07, 12, 10]} />
        <meshStandardMaterial color={EYE_WHITE} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshStandardMaterial color={maneColor} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0, 0.072]}>
        <sphereGeometry args={[0.024, 8, 6]} />
        <meshStandardMaterial color="#1b1410" roughness={0.2} />
      </mesh>
      <mesh position={[side * 0.018, 0.022, 0.086]}>
        <sphereGeometry args={[0.011, 6, 5]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
    </group>)}

    {/* 立體鼻頭 */}
    <mesh position={[0, 0.66, 0.29]} scale={[1.2, 0.85, 0.9]}>
      <sphereGeometry args={[0.05, 10, 8]} />
      <meshStandardMaterial color={BODY_DARK} roughness={0.6} />
    </mesh>

    {/* 嘴巴：閉口招福／張口驅邪 */}
    {open
      ? <>
        <mesh position={[0, 0.555, 0.245]} scale={[1, 0.62, 0.7]}>
          <sphereGeometry args={[0.11, 12, 10]} />
          <meshStandardMaterial color={MOUTH} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.53, 0.29]} scale={[0.86, 0.34, 0.5]}>
          <sphereGeometry args={[0.1, 10, 8]} />
          <meshStandardMaterial color={TONGUE} roughness={0.6} />
        </mesh>
        {[-0.075, 0.075].map((x) => <mesh key={`fang-${x}`} position={[x, 0.585, 0.3]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.018, 0.06, 5]} />
          <meshStandardMaterial color={TOOTH} roughness={0.4} />
        </mesh>)}
      </>
      : <>
        <mesh position={[0, 0.575, 0.285]}>
          <boxGeometry args={[0.15, 0.022, 0.03]} />
          <meshStandardMaterial color={MOUTH} roughness={0.8} />
        </mesh>
        {[-0.075, 0.075].map((x) => <mesh key={`smile-${x}`} position={[x, 0.59, 0.282]} rotation={[0, 0, x > 0 ? -0.5 : 0.5]}>
          <boxGeometry args={[0.05, 0.018, 0.028]} />
          <meshStandardMaterial color={MOUTH} roughness={0.8} />
        </mesh>)}
      </>}

    <ManeCurls maneColor={maneColor} />
  </group>;
}

/** 成對守護：左側閉口招福、右側張口驅邪，兩尊微微向內相對。 */
export function ShisaGuardianPair({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
  spacing = 0.9,
}: {
  position?: [number, number, number];
  rotation?: number;
  scale?: number;
  spacing?: number;
}) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <ShisaStatue variant="closed" position={[-spacing / 2, 0, 0]} rotation={0.26} />
    <ShisaStatue variant="open" position={[spacing / 2, 0, 0]} rotation={-0.26} />
  </group>;
}

export const SHISA_PALETTE = { body: BODY, mane: MANE, stone: STONE, tongue: TONGUE } as const;
