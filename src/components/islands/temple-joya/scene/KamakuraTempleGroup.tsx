"use client";

/**
 * 鎌倉・長谷古寺：石階參道兩側盛開藍紫色「紫陽花叢」→ 盡頭露天石台端坐
 * 宏偉「露天青銅大佛像（無屋頂遮蔽）」。
 *
 * 這座古剎沒有雷門、仲見世通與寶藏門：山門是質樸的灰木門，參道兩側排滿
 * 紫陽花，石台（原鐘樓高台）上只有一尊頭頂沒有屋簷的青銅大佛，
 * 四角立石柱、正面石階可以走上去近距離參拜。
 */
import { TEMPLE_BELL_TOWER } from "@/data/culture/templeIsland";
import { TEMPLE_SIGNATURE_LAYOUT } from "@/data/culture/templeSignature";
import {
  KAMAKURA_TEMPLE_LAYOUT as L,
  TEMPLE_GROUP_FOLIAGE,
  TEMPLE_RIM_FOREST,
} from "@/data/culture/templeGroups";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";
import { TEMPLE_SIGNATURE_MATERIALS as S } from "./templeSignatureMaterials";
import TempleGroupHall from "./TempleGroupHall";
import TempleTreeRow from "./TempleGroupTrees";
import { BellTerrace, HondoPodium } from "./TempleTerrace";

/** 山門：質樸的灰木雙柱山門，屋簷下不掛燈籠（這座古剎沒有雷門）。 */
function KamakuraGate() {
  const G = L.gate;
  return <group name="kamakura-sanmon" position={[G.x, 0, G.z]}>
    {[-1, 1].map((side) => <group key={`kamakura-gate-pillar-${side}`} position={[0, 0, side * G.pillarZ]}>
      <mesh position={[0, G.baseHeight / 2, 0]} material={M.rim} castShadow>
        <cylinderGeometry args={[G.baseRadius, G.baseRadius * 1.14, G.baseHeight, 8]} />
      </mesh>
      <mesh position={[0, G.baseHeight + G.pillarHeight / 2, 0]} material={M.beam} castShadow>
        <cylinderGeometry args={[G.pillarRadius, G.pillarRadius * 1.06, G.pillarHeight, 8]} />
      </mesh>
      <mesh position={[0, G.baseHeight + G.pillarHeight + 0.1, 0]} material={M.darkWood}>
        <boxGeometry args={[0.7, 0.2, 0.7]} />
      </mesh>
    </group>)}
    <mesh position={[0, G.lintelY, 0]} material={M.beam} castShadow>
      <boxGeometry args={[0.26, 0.28, G.pillarZ * 2 + 0.7]} />
    </mesh>
    <mesh position={[0, G.beamY, 0]} material={M.darkWood} castShadow>
      <boxGeometry args={[0.3, 0.18, G.pillarZ * 2 + 0.9]} />
    </mesh>
    <group position={[0, G.roofY, 0]}>
      <mesh material={M.tile} castShadow>
        <boxGeometry args={[G.roofDepth, 0.18, G.roofLength]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} material={M.tile}>
        <boxGeometry args={[G.roofDepth * 0.8, 0.16, G.roofLength * 0.82]} />
      </mesh>
      <mesh position={[0, 0.3, 0]} material={M.tile}>
        <boxGeometry args={[G.roofDepth * 0.58, 0.15, G.roofLength * 0.62]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={M.tileRidge}>
        <boxGeometry args={[0.44, 0.2, G.roofLength * 0.94]} />
      </mesh>
    </group>
  </group>;
}

/** 一叢紫陽花：綠色葉團配上三顆錯落的花球（藍紫色系）。 */
function HydrangeaBush({ bush, index }: { bush: { x: number; z: number; scale: number }; index: number }) {
  const blooms: ReadonlyArray<readonly [number, number, number]> = [
    [0, 0.52, 0],
    [-0.24, 0.44, 0.16],
    [0.22, 0.46, -0.14],
    [0.04, 0.62, 0.2],
  ];
  return <group position={[bush.x, 0, bush.z]} scale={[bush.scale, bush.scale, bush.scale]}>
    <mesh position={[0, 0.3, 0]} material={S.leaf} castShadow>
      <sphereGeometry args={[0.42, 8, 6]} />
    </mesh>
    {blooms.map(([dx, dy, dz], bloomIndex) => <mesh
      key={`hydrangea-${index}-bloom-${bloomIndex}`}
      position={[dx, dy, dz]}
      material={S.blooms[(bloomIndex + index) % S.blooms.length]}
      castShadow
    >
      <sphereGeometry args={[0.17, 8, 6]} />
    </mesh>)}
  </group>;
}

/** 露天青銅大佛像：結跏趺坐在石台上，頭頂完全沒有屋簷遮蔽。 */
function OpenAirBuddha() {
  const spot = L.buddha;
  const platformY = TEMPLE_BELL_TOWER.platform.height;
  const scale = (spot.height - 0.3) / 2.1;
  return <group name="kamakura-open-air-buddha" position={[spot.x, platformY, spot.z]}>
    <mesh position={[0, 0.15, 0]} material={S.stoneDark} castShadow receiveShadow>
      <boxGeometry args={[spot.baseHalfWidth * 2, 0.3, spot.baseHalfDepth * 2]} />
    </mesh>
    <group position={[0, 0.3, 0]} scale={[scale, scale, scale]}>
      {/* 蓮台與結跏趺坐的下身 */}
      <mesh position={[0, 0.13, 0]} material={S.bronzeBase} castShadow>
        <cylinderGeometry args={[0.95, 1.05, 0.26, 10]} />
      </mesh>
      <mesh position={[0, 0.6, 0]} material={S.bronze} castShadow>
        <cylinderGeometry args={[0.62, 0.95, 0.68, 10]} />
      </mesh>
      <mesh position={[0, 0.98, 0]} material={S.bronze} castShadow>
        <boxGeometry args={[1.5, 0.18, 0.7]} />
      </mesh>
      {/* 上身、雙肩與合掌的雙手 */}
      <mesh position={[0, 1.3, 0]} material={S.bronze} castShadow>
        <cylinderGeometry args={[0.46, 0.62, 0.64, 10]} />
      </mesh>
      <mesh position={[0, 1.6, 0]} material={S.bronze} castShadow>
        <boxGeometry args={[1.12, 0.16, 0.5]} />
      </mesh>
      <mesh position={[0, 1.2, 0.42]} material={S.bronzeDark} castShadow>
        <boxGeometry args={[0.4, 0.22, 0.18]} />
      </mesh>
      {/* 頭部、螺髮與光背 */}
      <mesh position={[0, 1.85, 0]} material={S.bronze} castShadow>
        <sphereGeometry args={[0.3, 12, 10]} />
      </mesh>
      <mesh position={[0, 2.04, 0]} material={S.bronzeDark}>
        <sphereGeometry args={[0.12, 8, 6]} />
      </mesh>
      <mesh position={[0, 1.78, -0.28]} material={S.halo}>
        <torusGeometry args={[0.5, 0.045, 6, 18]} />
      </mesh>
    </group>
  </group>;
}

/** 石台四角的石柱：沿用鐘樓四根木柱的碰撞位，玩家不會走進石台邊角。 */
function TerracePosts() {
  const platform = TEMPLE_BELL_TOWER.platform;
  const post = L.terracePost;
  const xList = [platform.x0 + TEMPLE_BELL_TOWER.pillarInset, platform.x1 - TEMPLE_BELL_TOWER.pillarInset];
  const zList = [platform.z0 + TEMPLE_BELL_TOWER.pillarInset, platform.z1 - TEMPLE_BELL_TOWER.pillarInset];
  return <group name="kamakura-terrace-posts">
    {xList.map((x) => zList.map((z) => <mesh
      key={`kamakura-post-${x}-${z}`}
      position={[x, platform.height + post.height / 2, z]}
      material={S.stone}
      castShadow
    >
      <boxGeometry args={[post.section, post.height, post.section]} />
    </mesh>))}
  </group>;
}

export default function KamakuraTempleGroup() {
  return <group name="temple-group-kamakura">
    <TempleTreeRow trees={TEMPLE_RIM_FOREST} palette={TEMPLE_GROUP_FOLIAGE.kamakura} />
    <KamakuraGate />
    {TEMPLE_SIGNATURE_LAYOUT.hydrangeas.map((bush, index) => (
      <HydrangeaBush key={`kamakura-hydrangea-${index}`} bush={bush} index={index} />
    ))}
    <HondoPodium />
    <TempleGroupHall spec={L.hall} name="kamakura-kannon-hall" />
    <BellTerrace />
    <TerracePosts />
    <OpenAirBuddha />
  </group>;
}
