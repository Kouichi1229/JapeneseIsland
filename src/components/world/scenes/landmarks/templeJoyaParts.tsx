'use client';

/**
 * 世界地圖「🏯 古剎・除夜鐘島」縮圖的建築零件與植栽（低多邊形）。
 *
 * 這裡只放可重複使用的量體：歇山／重簷屋頂、朱紅風雷山門、雙層黑瓦大本堂、
 * 弁天山鐘樓、三重和風古塔、松樹、楓樹與石燈籠。島台分層、參道與枯山水
 * 由 `templeJoya.tsx` 組裝；尺寸一律留在這個檔案，場景端不另外硬寫。
 */
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../../nightLighting';

export const TEMPLE_JOYA_PALETTE = {
  stone: '#7E8386',
  stoneLight: '#9BA0A3',
  stoneDark: '#5F6468',
  gravel: '#E8E4DC',
  deck: '#9C9486',
  rim: '#7F7A6C',
  moss: '#5E7B52',
  vermilion: '#B83228',
  vermilionDark: '#8A221A',
  tile: '#26292E',
  tileRidge: '#1B1E22',
  gold: '#D4A94A',
  bronze: '#4A5D52',
  bronzeShine: '#7E9284',
  wood: '#3B2820',
  beam: '#4A3525',
  plaster: '#F0E7D6',
  window: '#FFB765',
  lanternGlow: '#E0553F',
  pine: '#2E5A36',
  pineLight: '#3F7349',
  maple: '#9E3B2B',
  mapleLight: '#C0562F',
} as const;

const P = TEMPLE_JOYA_PALETTE;
/** 四角錐屋頂的底面正方形邊長換算（半徑 1 的四角柱體，邊長 √2）。 */
const SQUARE_SIDE = Math.SQRT2;

/**
 * 和風屋頂：四角錐台（`topScale` 越小越尖）＋屋脊裝飾。
 * 先旋轉 45° 再把方形底面縮成指定寬深，屋簷四面才會與座標軸平行。
 */
export function TempleRoof({
  y,
  width,
  depth,
  height,
  topScale = 0.3,
  gold = false,
}: {
  y: number;
  width: number;
  depth: number;
  height: number;
  topScale?: number;
  gold?: boolean;
}) {
  return <group position={[0, y, 0]}>
    <group scale={[width / SQUARE_SIDE, 1, depth / SQUARE_SIDE]}>
      <mesh position={[0, height / 2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[topScale, 1, height, 4, 1]} />
        <meshStandardMaterial color={P.tile} roughness={0.86} flatShading />
      </mesh>
    </group>
    <mesh position={[0, height + 0.02, 0]} castShadow>
      <boxGeometry args={[width * 0.36, 0.1, depth * 0.14]} />
      <meshStandardMaterial
        color={gold ? P.gold : P.tileRidge}
        metalness={gold ? 0.55 : 0.1}
        roughness={gold ? 0.35 : 0.9}
        emissive={gold ? '#8a5c12' : '#000000'}
        emissiveIntensity={gold ? 0.4 : 0}
        flatShading
      />
    </mesh>
  </group>;
}

/** 朱紅重簷風雷山門：雙柱、兩層黑瓦屋頂與門下巨型朱紅和紙燈籠。 */
export function SanmonGate({ night }: { night: boolean }) {
  return <group>
    {[-1, 1].map((side) => <group key={`sanmon-post-${side}`} position={[0, 0, side * 1.5]}>
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.34, 0.28, 8]} />
        <meshStandardMaterial color={P.stone} roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.19, 1.8, 8]} />
        <meshStandardMaterial color={P.vermilion} roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0, 1.95, 0]} castShadow>
        <boxGeometry args={[0.34, 0.18, 0.34]} />
        <meshStandardMaterial color={P.vermilionDark} roughness={0.78} flatShading />
      </mesh>
    </group>)}
    <mesh position={[0, 2.06, 0]} castShadow>
      <boxGeometry args={[0.36, 0.24, 3.6]} />
      <meshStandardMaterial color={P.vermilionDark} roughness={0.75} flatShading />
    </mesh>
    <mesh position={[0, 2.3, 0]} castShadow>
      <boxGeometry args={[0.28, 0.14, 3.1]} />
      <meshStandardMaterial color={P.vermilion} roughness={0.72} flatShading />
    </mesh>
    <TempleRoof y={2.42} width={2.1} depth={4.3} height={0.3} topScale={0.52} />
    <TempleRoof y={2.76} width={1.6} depth={3.3} height={0.52} topScale={0.16} />
    {/* 巨型朱紅和紙燈籠：吊在虹梁正下方，夜間透出暖光 */}
    <group position={[0, 1.62, 0]}>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.24, 6]} />
        <meshStandardMaterial color={P.wood} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.13, 0.1, 0.1, 8]} />
        <meshStandardMaterial color={P.tileRidge} roughness={0.8} flatShading />
      </mesh>
      <mesh castShadow>
        <sphereGeometry args={[0.38, 14, 11]} />
        <meshStandardMaterial
          color={P.lanternGlow}
          emissive={P.lanternGlow}
          emissiveIntensity={night ? 1.5 : 0.55}
          roughness={0.6}
        />
      </mesh>
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.1, 0.13, 0.1, 8]} />
        <meshStandardMaterial color={P.tileRidge} roughness={0.8} flatShading />
      </mesh>
    </group>
    {night && <pointLight position={[0, 1.6, 0]} color={P.lanternGlow} intensity={NIGHT_AMBER_INTENSITY * 1.6} distance={7} decay={1.8} />}
  </group>;
}

/** 氣派雙層黑瓦大本堂：石基壇、朱紅柱列、暖黃透光木格窗與金色屋脊。 */
export function MainHall({ night }: { night: boolean }) {
  return <group>
    <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
      <boxGeometry args={[3.8, 0.24, 3.4]} />
      <meshStandardMaterial color={P.stoneLight} roughness={1} flatShading />
    </mesh>
    <mesh position={[0, 0.68, 0]} castShadow>
      <boxGeometry args={[3.2, 0.9, 2.8]} />
      <meshStandardMaterial color={P.plaster} roughness={0.95} flatShading />
    </mesh>
    {[-1.5, -0.5, 0.5, 1.5].map((x) => <mesh key={`hall-post-${x}`} position={[x, 0.68, 1.42]} castShadow>
      <boxGeometry args={[0.12, 0.9, 0.12]} />
      <meshStandardMaterial color={P.vermilion} roughness={0.72} />
    </mesh>)}
    {/* 暖黃透光木格窗：正面（面向世界地圖鏡頭）兩道橫向格柵，夜間整面透光 */}
    {[0.42, 0.94].map((y) => <mesh key={`hall-window-${y}`} position={[0, y, 1.46]}>
      <boxGeometry args={[2.4, 0.4, 0.05]} />
      <meshStandardMaterial
        color={P.window}
        emissive={P.window}
        emissiveIntensity={night ? 1.25 : 0.45}
        roughness={0.5}
      />
    </mesh>)}
    <TempleRoof y={1.16} width={4.1} depth={3.6} height={0.32} topScale={0.6} gold />
    {/* 二層樓身與上層大屋頂 */}
    <mesh position={[0, 1.74, 0]} castShadow>
      <boxGeometry args={[2.3, 0.68, 2.0]} />
      <meshStandardMaterial color={P.plaster} roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0, 1.74, 1.02]}>
      <boxGeometry args={[1.6, 0.34, 0.05]} />
      <meshStandardMaterial
        color={P.window}
        emissive={P.window}
        emissiveIntensity={night ? 1.1 : 0.4}
        roughness={0.5}
      />
    </mesh>
    <TempleRoof y={2.12} width={3.5} depth={3.1} height={0.74} topScale={0.12} gold />
    {night && <pointLight position={[0, 0.9, 2.1]} color={NIGHT_AMBER} intensity={NIGHT_AMBER_INTENSITY * 1.4} distance={6} decay={1.9} />}
  </group>;
}

/** 重簷木造弁天山鐘樓：四柱撐起兩層黑瓦屋頂，屋樑懸吊青銅大梵鐘與撞木。 */
export function BellTower({ night }: { night: boolean }) {
  return <group>
    <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.2, 0.32, 2.2]} />
      <meshStandardMaterial color={P.stone} roughness={1} flatShading />
    </mesh>
    {[-1, 1].map((x) => [-1, 1].map((z) => <mesh key={`bell-post-${x}-${z}`} position={[x * 0.72, 1.28, z * 0.72]} castShadow>
      <boxGeometry args={[0.15, 1.95, 0.15]} />
      <meshStandardMaterial color={P.wood} roughness={0.9} flatShading />
    </mesh>))}
    <mesh position={[0, 2.22, 0]} castShadow>
      <boxGeometry args={[1.72, 0.14, 0.14]} />
      <meshStandardMaterial color={P.beam} roughness={0.88} flatShading />
    </mesh>
    <mesh position={[0, 2.22, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <boxGeometry args={[0.14, 1.72, 0.14]} />
      <meshStandardMaterial color={P.beam} roughness={0.88} flatShading />
    </mesh>
    {/* 青銅大梵鐘與撞木 */}
    <mesh position={[0, 1.72, 0]} castShadow>
      <cylinderGeometry args={[0.34, 0.46, 0.78, 12, 1, true]} />
      <meshStandardMaterial color={P.bronze} roughness={0.5} metalness={0.45} flatShading side={2} />
    </mesh>
    <mesh position={[0, 2.06, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.28, 6]} />
      <meshStandardMaterial color={P.bronzeShine} roughness={0.55} metalness={0.4} />
    </mesh>
    <mesh position={[0.62, 1.72, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.08, 0.08, 0.86, 8]} />
      <meshStandardMaterial color={P.wood} roughness={0.9} flatShading />
    </mesh>
    <TempleRoof y={2.34} width={2.5} depth={2.5} height={0.26} topScale={0.62} />
    <TempleRoof y={2.66} width={1.9} depth={1.9} height={0.44} topScale={0.14} />
    <mesh position={[0, 0.44, 0]}>
      <sphereGeometry args={[0.11, 8, 6]} />
      <meshStandardMaterial color={P.window} emissive={NIGHT_AMBER} emissiveIntensity={night ? 1.3 : 0.45} />
    </mesh>
  </group>;
}

/** 五重和風古塔：五層塔身與黑瓦塔簷逐層內縮，塔頂立金色相輪。 */
export function TemplePagoda() {
  const tiers = Array.from({ length: 5 }, (_, index) => ({
    y: 0.28 + index * 0.5,
    width: 1.5 - index * 0.22,
  }));
  const topY = tiers[tiers.length - 1].y + 0.5;
  return <group>
    <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.9, 0.28, 1.9]} />
      <meshStandardMaterial color={P.stone} roughness={1} flatShading />
    </mesh>
    {tiers.map((tier, index) => <group key={`pagoda-tier-${index}`}>
      <mesh position={[0, tier.y + 0.16, 0]} castShadow>
        <boxGeometry args={[tier.width, 0.34, tier.width]} />
        <meshStandardMaterial color={P.vermilionDark} roughness={0.8} flatShading />
      </mesh>
      <TempleRoof y={tier.y + 0.33} width={tier.width + 0.46} depth={tier.width + 0.46} height={0.17} topScale={0.6} />
    </group>)}
    {/* 相輪：塔頂細長的金屬柱與三顆寶珠 */}
    <mesh position={[0, topY + 0.4, 0]}>
      <cylinderGeometry args={[0.04, 0.05, 0.8, 6]} />
      <meshStandardMaterial color={P.gold} metalness={0.7} roughness={0.3} />
    </mesh>
    {[0.5, 0.66, 0.8].map((offset, index) => <mesh key={`pagoda-jewel-${offset}`} position={[0, topY + offset, 0]}>
      <sphereGeometry args={[0.1 - index * 0.02, 8, 6]} />
      <meshStandardMaterial color={P.gold} metalness={0.75} roughness={0.25} emissive="#8a5c12" emissiveIntensity={0.3} />
    </mesh>)}
  </group>;
}

/** 翠綠松樹：三層圓潤樹冠疊在短樹幹上（不用錐體，避免看起來像尖刺）。 */
export function PineTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const crowns = [
    { y: 0.78, r: 0.5, color: P.pine },
    { y: 1.14, r: 0.4, color: P.pineLight },
    { y: 1.44, r: 0.28, color: P.pine },
  ];
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.3, 0]} castShadow>
      <cylinderGeometry args={[0.08, 0.11, 0.6, 6]} />
      <meshStandardMaterial color={P.beam} roughness={0.92} flatShading />
    </mesh>
    {crowns.map((crown, tier) => <mesh key={`pine-crown-${tier}`} position={[0, crown.y, 0]} castShadow>
      <icosahedronGeometry args={[crown.r, 0]} />
      <meshStandardMaterial color={crown.color} roughness={0.95} flatShading />
    </mesh>)}
  </group>;
}

/** 秋楓樹：赭紅樹冠，替古剎島添一抹秋色（`#9E3B2B`）。 */
export function MapleTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.32, 0]} castShadow>
      <cylinderGeometry args={[0.07, 0.1, 0.64, 6]} />
      <meshStandardMaterial color={P.beam} roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0, 0.92, 0]} castShadow>
      <icosahedronGeometry args={[0.5, 0]} />
      <meshStandardMaterial color={P.maple} roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0.24, 1.18, 0.12]} castShadow>
      <icosahedronGeometry args={[0.28, 0]} />
      <meshStandardMaterial color={P.mapleLight} roughness={0.95} flatShading />
    </mesh>
  </group>;
}

/** 石燈籠：方形基座＋火袋＋黑瓦小頂，夜間透出暖光。 */
export function StoneLantern({ position, night }: { position: [number, number, number]; night: boolean }) {
  return <group position={position}>
    <mesh position={[0, 0.08, 0]} castShadow>
      <boxGeometry args={[0.34, 0.16, 0.34]} />
      <meshStandardMaterial color={P.stone} roughness={1} flatShading />
    </mesh>
    <mesh position={[0, 0.38, 0]} castShadow>
      <boxGeometry args={[0.16, 0.46, 0.16]} />
      <meshStandardMaterial color={P.stoneDark} roughness={1} flatShading />
    </mesh>
    <mesh position={[0, 0.68, 0]}>
      <boxGeometry args={[0.3, 0.24, 0.3]} />
      <meshStandardMaterial color={P.window} emissive={P.window} emissiveIntensity={night ? 1.2 : 0.4} roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.86, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[0.28, 0.2, 4]} />
      <meshStandardMaterial color={P.tileRidge} roughness={0.9} flatShading />
    </mesh>
  </group>;
}
