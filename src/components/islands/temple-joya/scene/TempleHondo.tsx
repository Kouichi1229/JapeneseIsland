"use client";

/**
 * ④ 大本堂（觀音堂）：淺草寺本堂式的宏偉雙層黑瓦飛簷。
 *
 * 石基壇 0.45m 高於一步上限，只能走正面石階上去；深焦茶木柱**緊貼基壇邊緣**
 * 排成一列，柱腳坐在基壇頂面、柱頂撐住下簷；黑瓦屋頂完整封閉蓋在木柱上，
 * 上層樓身再覆第二重飛簷與金色屋脊。正面設木造賽錢箱與紅色祈福布幔，
 * 沒有任何懸空構件或穿出屋簷的部件。
 */
import { Html } from "@react-three/drei";
import { TEMPLE_HONDO } from "@/data/culture/templeIsland";
import { SENSOJI_HONDO_ROOF as R } from "@/data/culture/templeSensojiPlan";
import { templeLabel } from "@/data/culture/templeIslandCopy";
import { useI18nOrDefault } from "@/i18n";
import { WORLD_FLOAT_LABEL_CLASS } from "@/components/world/WorldFloatLabel";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";

const H = TEMPLE_HONDO;
const PODIUM_Y = H.podium.height;

function LatticeDoor({ z }: { z: number }) {
  const plane = H.body.x0 - 0.035;
  const bottom = PODIUM_Y;
  return <group position={[plane, 0, z]}>
    <mesh position={[0, bottom + 1, 0]} material={M.darkWood}>
      <boxGeometry args={[0.07, 2, H.doorWidth + 0.02]} />
    </mesh>
    {[-0.6, -0.3, 0, 0.3, 0.6].map((offset) => <mesh
      key={`slat-v-${offset}`}
      position={[0.045, bottom + 1, offset]}
      material={M.beam}
    >
      <boxGeometry args={[0.05, 1.86, 0.05]} />
    </mesh>)}
    {[0.3, 0.8, 1.3, 1.8].map((height) => <mesh
      key={`slat-h-${height}`}
      position={[0.045, bottom + height, 0]}
      material={M.beam}
    >
      <boxGeometry args={[0.05, 0.045, H.doorWidth - 0.06]} />
    </mesh>)}
  </group>;
}

/** 黑瓦飛簷：底面完整封住樓身，三段收分後收在金色屋脊上。 */
function HondoEave({ y, width, depth, overhang }: { y: number; width: number; depth: number; overhang: number }) {
  const w = width + overhang * 2;
  const d = depth + overhang * 2;
  return <group position={[0, y, 0]}>
    <mesh material={M.tile} castShadow receiveShadow>
      <boxGeometry args={[w, R.eaveThickness, d]} />
    </mesh>
    <mesh position={[0, R.eaveThickness * 0.8, 0]} material={M.tile}>
      <boxGeometry args={[w * 0.78, 0.16, d * 0.78]} />
    </mesh>
    <mesh position={[0, R.eaveThickness * 1.4, 0]} material={M.tile}>
      <boxGeometry args={[w * 0.48, 0.14, d * 0.5]} />
    </mesh>
    <mesh position={[0, R.eaveThickness * 1.8, 0]} material={M.gold}>
      <boxGeometry args={[0.44, 0.16, d * 0.86]} />
    </mesh>
  </group>;
}

export default function TempleHondo({ templeName }: { templeName?: string } = {}) {
  const { locale } = useI18nOrDefault();
  const podiumWidth = H.podium.x1 - H.podium.x0;
  const podiumDepth = H.podium.z1 - H.podium.z0;
  const wallWidth = H.body.x1 - H.body.x0;
  const wallDepth = H.body.z1 - H.body.z0;
  const centerX = (H.body.x0 + H.body.x1) / 2;
  const centerZ = (H.body.z0 + H.body.z1) / 2;
  const steps = Array.from({ length: H.stairs.steps }, (_, index) => index);
  const doors = Array.from({ length: H.doorCount }, (_, index) => (
    centerZ + (index - (H.doorCount - 1) / 2) * (H.doorWidth + 0.05)
  ));
  const columns = Array.from({ length: R.columnCount }, (_, index) => (
    H.body.z0 + 0.35 + (index * (wallDepth - 0.7)) / (R.columnCount - 1)
  ));

  return <group>
    {/* 石基壇 */}
    <mesh position={[(H.podium.x0 + H.podium.x1) / 2, PODIUM_Y / 2, (H.podium.z0 + H.podium.z1) / 2]} material={M.rim} castShadow>
      <boxGeometry args={[podiumWidth, PODIUM_Y, podiumDepth]} />
    </mesh>
    <mesh position={[(H.podium.x0 + H.podium.x1) / 2, PODIUM_Y + 0.01, (H.podium.z0 + H.podium.z1) / 2]} material={M.lightWood}>
      <boxGeometry args={[podiumWidth - 0.2, 0.02, podiumDepth - 0.2]} />
    </mesh>
    {/* 正面石階 */}
    {steps.map((index) => {
      const depth = (H.stairs.x1 - H.stairs.x0) / H.stairs.steps;
      const rise = PODIUM_Y / H.stairs.steps;
      return <mesh
        key={`hondo-step-${index}`}
        position={[H.stairs.x0 + depth * (index + 0.5), rise * (index + 1) - rise / 2, (H.stairs.z0 + H.stairs.z1) / 2]}
        material={M.rim}
        receiveShadow
      >
        <boxGeometry args={[depth, rise, H.stairs.z1 - H.stairs.z0]} />
      </mesh>;
    })}
    {/* 石階兩側木欄杆：沿石階斜度貼地，碰撞盒與 `TEMPLE_BLOCKS` 完全一致 */}
    {[H.stairs.z0 - H.stairRail.thickness / 2, H.stairs.z1 + H.stairRail.thickness / 2].map((railZ) => {
      const runLength = H.stairs.x1 - H.stairs.x0;
      const slope = Math.atan2(PODIUM_Y, runLength);
      const panelLength = Math.hypot(runLength, PODIUM_Y) + 0.2;
      const railX = (H.stairs.x0 + H.stairs.x1) / 2;
      return <group key={`hondo-rail-${railZ}`}>
        <mesh position={[railX, PODIUM_Y / 2 + 0.26, railZ]} rotation={[0, 0, slope]} material={M.vermilion}>
          <boxGeometry args={[panelLength, 0.52, H.stairRail.thickness]} />
        </mesh>
        <mesh position={[railX, PODIUM_Y / 2 + 0.62, railZ]} rotation={[0, 0, slope]} material={M.darkWood}>
          <boxGeometry args={[panelLength, 0.1, H.stairRail.thickness + 0.06]} />
        </mesh>
      </group>;
    })}
    {/* 堂身牆體：坐在基壇上，屋頂直接壓在牆與柱頂 */}
    <mesh position={[centerX, PODIUM_Y + H.wallHeight / 2, centerZ]} material={M.plaster} castShadow>
      <boxGeometry args={[wallWidth, H.wallHeight, wallDepth]} />
    </mesh>
    <mesh position={[centerX, PODIUM_Y + 0.16, centerZ]} material={M.darkWood}>
      <boxGeometry args={[wallWidth + 0.12, 0.32, wallDepth + 0.12]} />
    </mesh>
    {doors.map((z) => <LatticeDoor key={`door-${z}`} z={z} />)}
    {/* 深焦茶木柱：柱腳坐在基壇頂面、貼齊堂身正面，柱頂直接撐住下簷 */}
    {columns.map((z) => <mesh
      key={`hondo-column-${z.toFixed(2)}`}
      position={[H.body.x0 + R.columnSection / 2, PODIUM_Y + R.columnHeight / 2, z]}
      material={M.darkWood}
      castShadow
    >
      <boxGeometry args={[R.columnSection, R.columnHeight, R.columnSection]} />
    </mesh>)}
    {/* 下簷：完整蓋在木柱與牆體上 */}
    <group position={[centerX, 0, centerZ]}>
      <HondoEave y={PODIUM_Y + R.columnHeight + R.eaveThickness / 2} width={wallWidth} depth={wallDepth} overhang={R.lowerEaveOverhang} />
      {/* 上層樓身與第二重飛簷 */}
      <mesh position={[0, PODIUM_Y + R.columnHeight + R.eaveThickness + R.upperStoreyHeight / 2, 0]} material={M.plaster} castShadow>
        <boxGeometry args={[wallWidth * 0.72, R.upperStoreyHeight, wallDepth * 0.62]} />
      </mesh>
      <mesh position={[0, PODIUM_Y + R.columnHeight + R.eaveThickness + R.upperStoreyHeight * 0.55, wallDepth * 0.31 + 0.01]}>
        <boxGeometry args={[wallWidth * 0.5, R.upperStoreyHeight * 0.4, 0.05]} />
        <meshStandardMaterial color="#FFB765" emissive="#FFB765" emissiveIntensity={0.4} roughness={0.5} />
      </mesh>
      <HondoEave
        y={PODIUM_Y + R.columnHeight + R.eaveThickness + R.upperStoreyHeight + R.eaveThickness / 2}
        width={wallWidth * 0.72}
        depth={wallDepth * 0.62}
        overhang={R.upperEaveOverhang}
      />
    </group>
    {/* 紅色祈福布幔：掛在門楣上，金色下襬壓邊 */}
    <mesh position={[H.banner.x, H.banner.y + PODIUM_Y - 0.45, centerZ]} material={M.banner}>
      <boxGeometry args={[0.06, H.banner.height, H.banner.width]} />
    </mesh>
    <mesh position={[H.banner.x - 0.01, H.banner.y + PODIUM_Y - 0.45 - H.banner.height / 2, centerZ]} material={M.gold}>
      <boxGeometry args={[0.07, 0.07, H.banner.width]} />
    </mesh>
    {/* 賽錢箱：坐在基壇頂面，正面階梯前 */}
    <group position={[(H.offeringBox.x0 + H.offeringBox.x1) / 2, PODIUM_Y, (H.offeringBox.z0 + H.offeringBox.z1) / 2]}>
      <mesh position={[0, 0.29, 0]} material={M.darkWood} castShadow>
        <boxGeometry args={[H.offeringBox.x1 - H.offeringBox.x0, 0.58, H.offeringBox.z1 - H.offeringBox.z0]} />
      </mesh>
      <mesh position={[0, 0.6, 0]} material={M.beam}>
        <boxGeometry args={[H.offeringBox.x1 - H.offeringBox.x0 + 0.06, 0.06, H.offeringBox.z1 - H.offeringBox.z0 + 0.06]} />
      </mesh>
      {[-0.5, -0.2, 0.1, 0.4].map((offset) => <mesh key={`offering-slat-${offset}`} position={[0.02, 0.64, offset]} material={M.wood}>
        <boxGeometry args={[0.32, 0.04, 0.1]} />
      </mesh>)}
    </group>
    <Html
      position={[centerX, PODIUM_Y + R.columnHeight + R.upperStoreyHeight + 1.6, centerZ]}
      center
      distanceFactor={24}
      style={{ pointerEvents: "none" }}
      zIndexRange={[1, 10]}
    >
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-temple`}>
        {templeLabel(locale, "hondo")}
        {templeName && <span className="temple-hondo-plaque" lang="ja">{templeName}</span>}
      </span>
    </Html>
  </group>;
}
