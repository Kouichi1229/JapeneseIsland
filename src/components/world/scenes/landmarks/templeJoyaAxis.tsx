'use client';

/**
 * 世界地圖「🏯 古剎・除夜鐘島」縮圖的中軸線建築：仲見世通棚架、寶藏門與常香爐。
 *
 * 這三個量體讓首頁縮圖與島內場景共用同一條淺草寺中軸線動線
 * （雷門 → 仲見世通 → 寶藏門 → 常香爐 → 大本堂），全部貼在石板地坪上，
 * 沒有任何懸空燈籠、浮空方塊或穿模的灰色量體。
 * 尺寸留在本檔，擺位由 `templeJoya.tsx` 的中軸線決定。
 */
import { TEMPLE_JOYA_PALETTE as P, TempleRoof } from './templeJoyaParts';

const NIGHT_GLOW = 0.5;

/** ② 仲見世通紅白棚架店鋪：木台＋四柱＋紅白條紋遮雨棚＋暖光招牌。 */
export function NakamiseStall({
  position,
  rotationY = 0,
  night = false,
}: {
  position: [number, number, number];
  rotationY?: number;
  night?: boolean;
}) {
  const stripes = [-0.36, -0.12, 0.12, 0.36];
  return <group position={position} rotation={[0, rotationY, 0]}>
    {/* 木台與櫃檯：直接坐在石板地坪上 */}
    <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.16, 0.12, 0.9]} />
      <meshStandardMaterial color={P.stoneLight} roughness={1} flatShading />
    </mesh>
    <mesh position={[0, 0.28, 0.3]} castShadow>
      <boxGeometry args={[1.1, 0.34, 0.24]} />
      <meshStandardMaterial color={P.beam} roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 0.5, -0.3]} castShadow>
      <boxGeometry args={[1.1, 0.7, 0.12]} />
      <meshStandardMaterial color={P.plaster} roughness={0.95} flatShading />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`stall-post-${side}`} position={[side * 0.52, 0.5, 0.36]} castShadow>
      <boxGeometry args={[0.08, 1, 0.08]} />
      <meshStandardMaterial color={P.wood} roughness={0.92} flatShading />
    </mesh>)}
    {/* 紅白條紋遮雨棚：斜棚由前緣往後收，前緣略低 */}
    <group position={[0, 1.0, 0]} rotation={[-0.22, 0, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.24, 0.05, 0.94]} />
        <meshStandardMaterial color={P.plaster} roughness={0.9} flatShading />
      </mesh>
      {stripes.map((offset) => <mesh key={`stall-stripe-${offset}`} position={[offset, 0.03, 0]}>
        <boxGeometry args={[0.13, 0.02, 0.92]} />
        <meshStandardMaterial color={P.vermilion} roughness={0.85} flatShading />
      </mesh>)}
    </group>
    {/* 招牌暖光：夜間讓仲見世通亮起來 */}
    <mesh position={[0, 0.66, -0.22]}>
      <boxGeometry args={[0.72, 0.16, 0.04]} />
      <meshStandardMaterial
        color={P.window}
        emissive={P.window}
        emissiveIntensity={night ? 1.2 : NIGHT_GLOW}
        roughness={0.55}
      />
    </mesh>
  </group>;
}

/** ③ 寶藏門：朱紅二重門＋門楣下的巨型朱紅燈籠＋上層迴欄與兩重黑瓦屋頂。 */
export function HozomonGate({ night = false }: { night: boolean }) {
  return <group>
    {[-1, 1].map((side) => <group key={`hozomon-post-${side}`} position={[0, 0, side * 1.15]}>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.28, 0.2, 8]} />
        <meshStandardMaterial color={P.stone} roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.86, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.15, 1.32, 8]} />
        <meshStandardMaterial color={P.vermilion} roughness={0.72} flatShading />
      </mesh>
    </group>)}
    <mesh position={[0, 1.56, 0]} castShadow>
      <boxGeometry args={[0.28, 0.18, 2.9]} />
      <meshStandardMaterial color={P.vermilionDark} roughness={0.75} flatShading />
    </mesh>
    {/* 巨型朱紅燈籠：頂端貼住門楣下緣（吊桿吃進橫樑），本體吊在門楣正下方 */}
    <mesh position={[0, 1.42, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.2, 6]} />
      <meshStandardMaterial color={P.wood} roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.0, 0]} castShadow>
      <cylinderGeometry args={[0.24, 0.24, 0.62, 14]} />
      <meshStandardMaterial
        color={P.lanternGlow}
        emissive={P.lanternGlow}
        emissiveIntensity={night ? 1.4 : 0.5}
        roughness={0.62}
      />
    </mesh>
    <mesh position={[0, 0.66, 0]}>
      <cylinderGeometry args={[0.18, 0.22, 0.07, 12]} />
      <meshStandardMaterial color={P.tileRidge} roughness={0.85} flatShading />
    </mesh>
    <TempleRoof y={1.68} width={1.7} depth={3.3} height={0.26} topScale={0.54} />
    {/* 上層樓身、迴欄與第二重屋頂 */}
    <mesh position={[0, 2.12, 0]} castShadow>
      <boxGeometry args={[1.0, 0.36, 1.9]} />
      <meshStandardMaterial color={P.plaster} roughness={0.95} flatShading />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`hozomon-rail-${side}`} position={[0, 2.02, side * 0.98]} castShadow>
      <boxGeometry args={[1.06, 0.08, 0.06]} />
      <meshStandardMaterial color={P.vermilion} roughness={0.75} flatShading />
    </mesh>)}
    <TempleRoof y={2.3} width={1.34} depth={2.6} height={0.4} topScale={0.18} />
    {night && <pointLight position={[0, 1.0, 0]} color={P.lanternGlow} intensity={2.4} distance={5} decay={1.8} />}
  </group>;
}

/** ④ 常香爐：八角青銅底座＋雙耳香爐鼎，香煙裊裊（靜態縮圖不跑粒子）。 */
export function CenserStand({ night = false }: { night: boolean }) {
  return <group>
    <mesh position={[0, 0.13, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.38, 0.44, 0.26, 8]} />
      <meshStandardMaterial color={P.stone} roughness={1} flatShading />
    </mesh>
    <mesh position={[0, 0.42, 0]} castShadow>
      <cylinderGeometry args={[0.26, 0.22, 0.32, 8]} />
      <meshStandardMaterial color={P.bronze} metalness={0.4} roughness={0.55} flatShading />
    </mesh>
    <mesh position={[0, 0.62, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.24, 0.14, 8]} />
      <meshStandardMaterial color={P.bronzeShine} metalness={0.45} roughness={0.5} flatShading />
    </mesh>
    <mesh position={[0, 0.72, 0]}>
      <sphereGeometry args={[0.05, 8, 6]} />
      <meshStandardMaterial color={P.gold} metalness={0.7} roughness={0.3} />
    </mesh>
    {night && <pointLight position={[0, 0.9, 0]} color={P.window} intensity={1.6} distance={3.4} decay={1.8} />}
  </group>;
}
