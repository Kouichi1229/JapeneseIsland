"use client";

/**
 * 奈良・大佛古寺：寬闊碎石參道 → 宏偉木造南大門 → 金銅八角燈籠 →
 * 重簷「盧舍那大佛殿」（正面敞開的大窗可見殿內青銅大佛坐像）＋「大佛鼻孔木柱」。
 *
 * 這座古剎沒有雷門、仲見世通與寶藏門：參道兩側是杉林，原寶藏門柱位改成
 * 一對石燈籠，參道中央立著金銅八角燈籠。碎石鋪面由場景依 `templePaving` 決定。
 */
import { TEMPLE_HONDO } from "@/data/culture/templeIsland";
import {
  NARA_TEMPLE_LAYOUT as L,
  TEMPLE_GROUP_FOLIAGE,
  TEMPLE_RIM_FOREST,
} from "@/data/culture/templeGroups";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";
import { TEMPLE_SIGNATURE_MATERIALS as S } from "./templeSignatureMaterials";
import TempleTreeRow from "./TempleGroupTrees";
import { BellTerrace, HondoPodium, StoneBellTower } from "./TempleTerrace";

/** 南大門：粗壯木柱、巨大門額與兩尊仁王像鎮守的宏偉木造大門。 */
function GreatSouthGate() {
  const G = L.gate;
  return <group name="nara-great-south-gate" position={[G.x, 0, G.z]}>
    {[-1, 1].map((side) => <group key={`nara-gate-pillar-${side}`} position={[0, 0, side * G.pillarZ]}>
      <mesh position={[0, G.baseHeight / 2, 0]} material={M.rim} castShadow>
        <cylinderGeometry args={[G.baseRadius, G.baseRadius * 1.14, G.baseHeight, 8]} />
      </mesh>
      <mesh position={[0, G.baseHeight + G.pillarHeight / 2, 0]} material={M.darkWood} castShadow>
        <cylinderGeometry args={[G.pillarRadius, G.pillarRadius * 1.06, G.pillarHeight, 10]} />
      </mesh>
      <mesh position={[0, G.baseHeight + G.pillarHeight + 0.14, 0]} material={M.beam}>
        <boxGeometry args={[0.9, 0.26, 0.9]} />
      </mesh>
    </group>)}
    {/* 門額與虹梁 */}
    <mesh position={[0, G.lintelY, 0]} material={M.darkWood} castShadow>
      <boxGeometry args={[0.34, 0.42, G.pillarZ * 2 + 0.9]} />
    </mesh>
    <mesh position={[0, G.beamY, 0]} material={M.beam} castShadow>
      <boxGeometry args={[0.38, 0.26, G.pillarZ * 2 + 1.1]} />
    </mesh>
    {/* 巨大門額匾：深焦茶木框，掛在門楣正中央 */}
    <mesh position={[-0.2, G.lintelY + 0.34, 0]} material={M.darkWood}>
      <boxGeometry args={[0.08, 0.44, 1.5]} />
    </mesh>
    <group position={[0, G.roofY, 0]}>
      <mesh material={M.tile} castShadow>
        <boxGeometry args={[G.roofDepth, 0.2, G.roofLength]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} material={M.tile}>
        <boxGeometry args={[G.roofDepth * 0.82, 0.18, G.roofLength * 0.84]} />
      </mesh>
      <mesh position={[0, 0.34, 0]} material={M.tile}>
        <boxGeometry args={[G.roofDepth * 0.6, 0.16, G.roofLength * 0.64]} />
      </mesh>
      <mesh position={[0, 0.47, 0]} material={M.tileRidge}>
        <boxGeometry args={[0.5, 0.22, G.roofLength * 0.94]} />
      </mesh>
    </group>
    {/* 仁王像：門柱外側，金剛力士鎮守入口 */}
    {[-1, 1].map((side) => <group key={`nara-nio-${side}`} position={[0, 0, side * (G.pillarZ + G.statueInset)]}>
      <mesh position={[0, 0.18, 0]} material={M.rim} receiveShadow>
        <boxGeometry args={[0.8, 0.36, 0.8]} />
      </mesh>
      <mesh position={[0, 0.36 + G.statueHeight * 0.35, 0]} material={M.darkWood} castShadow>
        <boxGeometry args={[0.5, G.statueHeight * 0.7, 0.4]} />
      </mesh>
      <mesh position={[0, 0.36 + G.statueHeight * 0.84, 0]} material={M.wood} castShadow>
        <sphereGeometry args={[0.2, 10, 8]} />
      </mesh>
    </group>)}
  </group>;
}

/** 金銅八角燈籠：八角石基座、青銅火袋與寶珠頂，立於參道正中央。 */
function OctagonalLantern() {
  const spot = L.lantern;
  const h = spot.height;
  return <group name="nara-octagonal-lantern" position={[spot.x, 0, spot.z]}>
    <mesh position={[0, 0.16, 0]} material={S.stoneDark} castShadow receiveShadow>
      <cylinderGeometry args={[spot.baseRadius, spot.baseRadius * 1.08, 0.32, 8]} />
    </mesh>
    <mesh position={[0, 0.32 + h * 0.24, 0]} material={S.bronzeDark} castShadow>
      <cylinderGeometry args={[0.16, 0.2, h * 0.48, 8]} />
    </mesh>
    <mesh position={[0, h * 0.68, 0]} material={M.lanternPaper}>
      <cylinderGeometry args={[0.42, 0.38, 0.52, 8]} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`nara-lantern-rim-${side}`} position={[0, h * 0.68 + side * 0.3, 0]} material={S.bronze} castShadow>
      <cylinderGeometry args={[side > 0 ? 0.1 : 0.5, side > 0 ? 0.52 : 0.46, 0.1, 8]} />
    </mesh>)}
    <mesh position={[0, h * 0.9, 0]} material={S.bronzeDark} castShadow>
      <cylinderGeometry args={[0.08, 0.56, 0.26, 8]} />
    </mesh>
    <mesh position={[0, h * 0.98, 0]} material={S.halo}>
      <sphereGeometry args={[0.1, 8, 6]} />
    </mesh>
  </group>;
}

/** 石燈籠：八角石基座＋火袋＋石笠（原寶藏門柱位的一對燈籠）。 */
function StoneLantern({ x, z }: { x: number; z: number }) {
  return <group name="nara-stone-lantern" position={[x, 0, z]}>
    <mesh position={[0, 0.12, 0]} material={S.stone} castShadow receiveShadow>
      <cylinderGeometry args={[0.3, 0.34, 0.24, 8]} />
    </mesh>
    <mesh position={[0, 0.72, 0]} material={S.stoneDark} castShadow>
      <cylinderGeometry args={[0.1, 0.13, 0.96, 6]} />
    </mesh>
    <mesh position={[0, 1.34, 0]} material={M.lanternPaper}>
      <cylinderGeometry args={[0.26, 0.24, 0.36, 8]} />
    </mesh>
    <mesh position={[0, 1.6, 0]} material={S.stone} castShadow>
      <cylinderGeometry args={[0.06, 0.42, 0.22, 8]} />
    </mesh>
    <mesh position={[0, 1.74, 0]} material={S.stoneDark}>
      <sphereGeometry args={[0.09, 8, 6]} />
    </mesh>
  </group>;
}

/** 殿內青銅大佛坐像：蓮華座＋結跏趺坐佛身＋螺髮與光背。 */
function BronzeBuddha({ spot }: { spot: { x: number; z: number; height: number; baseRadius: number } }) {
  const scale = (spot.height - 0.36) / 2;
  return <group name="nara-daibutsu" position={[spot.x, 0, spot.z]}>
    <mesh position={[0, 0.18, 0]} material={S.bronzeBase} castShadow receiveShadow>
      <cylinderGeometry args={[spot.baseRadius, spot.baseRadius * 1.06, 0.36, 8]} />
    </mesh>
    <group position={[0, 0.36, 0]} scale={[scale, scale, scale]}>
      <mesh position={[0, 0.16, 0]} material={S.bronzeDark} castShadow>
        <cylinderGeometry args={[0.78, 0.92, 0.32, 8]} />
      </mesh>
      <mesh position={[0, 0.92, 0]} material={S.bronze} castShadow>
        <cylinderGeometry args={[0.5, 0.76, 1.2, 8]} />
      </mesh>
      <mesh position={[0, 1.56, 0]} material={S.bronze} castShadow>
        <boxGeometry args={[1.3, 0.2, 0.62]} />
      </mesh>
      <mesh position={[0, 1.16, 0.44]} material={S.bronzeDark} castShadow>
        <boxGeometry args={[0.44, 0.24, 0.2]} />
      </mesh>
      <mesh position={[0, 1.86, 0]} material={S.bronze} castShadow>
        <sphereGeometry args={[0.34, 12, 10]} />
      </mesh>
      <mesh position={[0, 2.08, 0]} material={S.bronzeDark}>
        <sphereGeometry args={[0.13, 8, 6]} />
      </mesh>
      <mesh position={[0, 1.76, -0.3]} material={S.halo}>
        <torusGeometry args={[0.56, 0.05, 6, 18]} />
      </mesh>
    </group>
  </group>;
}

/** 大佛殿：重簷黑瓦大屋頂，正面敞開的大窗可以看見殿內的大佛坐像。 */
function Daibutsuden() {
  const H = TEMPLE_HONDO;
  const R = L.hall;
  const podiumY = H.podium.height;
  const body = H.body;
  const width = body.x1 - body.x0;
  const depth = body.z1 - body.z0;
  const centerX = (body.x0 + body.x1) / 2;
  const centerZ = (body.z0 + body.z1) / 2;
  const frontX = body.x0 + 0.16;
  const sideWidth = (depth - R.windowHalfWidth * 2) / 2;
  const columns = Array.from({ length: R.columnCount }, (_, index) => (
    body.z0 + 0.5 + (index * (depth - 1)) / (R.columnCount - 1)
  ));
  const eave = (y: number, w: number, d: number, overhang: number) => <group position={[centerX, y, centerZ]}>
    <mesh material={M.tile} castShadow receiveShadow>
      <boxGeometry args={[w + overhang * 2, R.eaveThickness, d + overhang * 2]} />
    </mesh>
    <mesh position={[0, R.eaveThickness * 0.9, 0]} material={M.tile}>
      <boxGeometry args={[(w + overhang * 2) * 0.78, 0.16, (d + overhang * 2) * 0.78]} />
    </mesh>
    <mesh position={[0, R.eaveThickness * 1.6, 0]} material={M.gold}>
      <boxGeometry args={[0.46, 0.16, (d + overhang * 2) * 0.86]} />
    </mesh>
  </group>;

  return <group name="nara-daibutsuden">
    {/* 背牆與兩側牆 */}
    <mesh position={[body.x1 - 0.16, podiumY + R.wallHeight / 2, centerZ]} material={M.plaster} castShadow>
      <boxGeometry args={[0.32, R.wallHeight, depth]} />
    </mesh>
    {[body.z0 + 0.16, body.z1 - 0.16].map((wallZ) => <mesh key={`nara-side-wall-${wallZ}`} position={[centerX, podiumY + R.wallHeight / 2, wallZ]} material={M.plaster} castShadow>
      <boxGeometry args={[width, R.wallHeight, 0.32]} />
    </mesh>)}
    {/* 正面牆：大窗兩側的實牆、窗下矮牆與窗上橫額 */}
    {[-1, 1].map((side) => <mesh
      key={`nara-front-side-${side}`}
      position={[frontX, podiumY + R.wallHeight / 2, centerZ + side * (R.windowHalfWidth + sideWidth / 2)]}
      material={M.plaster}
      castShadow
    >
      <boxGeometry args={[0.32, R.wallHeight, sideWidth]} />
    </mesh>)}
    <mesh position={[frontX, podiumY + R.windowSillY / 2, centerZ]} material={M.plaster}>
      <boxGeometry args={[0.32, R.windowSillY, R.windowHalfWidth * 2]} />
    </mesh>
    <mesh position={[frontX, podiumY + (R.windowTopY + R.wallHeight) / 2, centerZ]} material={M.plaster}>
      <boxGeometry args={[0.32, R.wallHeight - R.windowTopY, R.windowHalfWidth * 2]} />
    </mesh>
    {/* 窗框與格子：黑漆木框把大窗收在正面中央 */}
    {[-1, 1].map((side) => <mesh key={`nara-window-post-${side}`} position={[frontX - 0.12, podiumY + (R.windowSillY + R.windowTopY) / 2, centerZ + side * R.windowHalfWidth]} material={M.darkWood}>
      <boxGeometry args={[0.16, R.windowTopY - R.windowSillY, 0.16]} />
    </mesh>)}
    <mesh position={[frontX - 0.12, podiumY + R.windowTopY, centerZ]} material={M.darkWood}>
      <boxGeometry args={[0.16, 0.16, R.windowHalfWidth * 2]} />
    </mesh>
    <mesh position={[frontX - 0.12, podiumY + R.windowSillY, centerZ]} material={M.darkWood}>
      <boxGeometry args={[0.16, 0.16, R.windowHalfWidth * 2]} />
    </mesh>
    {/* 正面木柱列 */}
    {columns.map((z) => <mesh
      key={`nara-column-${z.toFixed(2)}`}
      position={[body.x0 - R.columnSection / 2, podiumY + R.columnHeight / 2, z]}
      material={M.darkWood}
      castShadow
    >
      <boxGeometry args={[R.columnSection, R.columnHeight, R.columnSection]} />
    </mesh>)}
    {/* 重簷屋頂 */}
    {eave(podiumY + R.wallHeight + R.eaveThickness / 2, width, depth, R.eaveOverhang)}
    <mesh position={[centerX, podiumY + R.wallHeight + R.eaveThickness + R.upperStoreyHeight / 2, centerZ]} material={M.plaster} castShadow>
      <boxGeometry args={[width * 0.74, R.upperStoreyHeight, depth * 0.64]} />
    </mesh>
    {eave(
      podiumY + R.wallHeight + R.eaveThickness + R.upperStoreyHeight + R.eaveThickness / 2,
      width * 0.74,
      depth * 0.64,
      R.eaveOverhang * 0.7,
    )}
    <mesh position={[centerX, podiumY + R.wallHeight + R.eaveThickness * 2 + R.upperStoreyHeight + R.roofRise, centerZ]} material={M.tileRidge}>
      <boxGeometry args={[0.5, 0.24, depth * 0.6]} />
    </mesh>
    <BronzeBuddha spot={L.buddha} />
  </group>;
}

/** 大佛鼻孔木柱：柱身開了一個與大佛鼻孔同樣大的洞，鑽過去祈求平安。 */
function NostrilPillar() {
  const spot = L.pillar;
  return <group name="nara-nostril-pillar" position={[spot.x, 0, spot.z]}>
    <mesh position={[0, 0.05, 0]} material={S.stone} receiveShadow>
      <cylinderGeometry args={[0.32, 0.34, 0.1, 8]} />
    </mesh>
    <mesh position={[0, spot.height / 2, 0]} material={S.wood} castShadow>
      <cylinderGeometry args={[spot.radius, spot.radius, spot.height, 8]} />
    </mesh>
    <mesh position={[0, spot.height * 0.58, spot.radius * 0.66]} material={S.woodDark}>
      <boxGeometry args={[spot.radius * 1.05, spot.radius * 1.05, 0.05]} />
    </mesh>
    <mesh position={[0, spot.height + 0.05, 0]} material={S.woodDark} castShadow>
      <cylinderGeometry args={[spot.radius + 0.06, spot.radius + 0.06, 0.1, 8]} />
    </mesh>
  </group>;
}

export default function NaraTempleGroup() {
  return <group name="temple-group-nara">
    <TempleTreeRow trees={TEMPLE_RIM_FOREST} palette={TEMPLE_GROUP_FOLIAGE.nara} />
    <GreatSouthGate />
    {L.sideLanterns.map((spot) => <StoneLantern key={`nara-side-lantern-${spot.z}`} x={spot.x} z={spot.z} />)}
    <OctagonalLantern />
    <NostrilPillar />
    <HondoPodium />
    <Daibutsuden />
    <BellTerrace />
    <StoneBellTower />
  </group>;
}
