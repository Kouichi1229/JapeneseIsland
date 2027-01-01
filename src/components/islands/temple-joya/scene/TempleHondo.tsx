"use client";

/**
 * ④ 大本堂：寬闊石階平台（兩側扶手有碰撞）＋深棕木格柵拉門＋大跨度黑瓦屋頂，
 * 門前擺放木製賽錢箱與紅色祈福布幔。
 *
 * 基壇 0.45m 高於一步上限，只能走正面石階上去；門板、格柵與布幔全部貼在牆面上，
 * 沒有懸空或穿出屋簷的構件。
 */
import { Html } from "@react-three/drei";
import { TEMPLE_HONDO } from "@/data/culture/templeIsland";
import { templeLabel } from "@/data/culture/templeIslandCopy";
import { useI18nOrDefault } from "@/i18n";
import { WORLD_FLOAT_LABEL_CLASS } from "@/components/world/WorldFloatLabel";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";

const H = TEMPLE_HONDO;

function LatticeDoor({ z }: { z: number }) {
  const plane = H.body.x0 - 0.035;
  const bottom = H.podium.height;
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

function HondoRoof() {
  const cx = (H.body.x0 + H.body.x1) / 2;
  const cz = (H.body.z0 + H.body.z1) / 2;
  return <group position={[cx, 0, cz]}>
    <mesh position={[0, H.roofY, 0]} material={M.tile} castShadow>
      <boxGeometry args={[6.6, 0.2, 9.4]} />
    </mesh>
    <mesh position={[0, H.roofY + 0.17, 0]} material={M.tile}>
      <boxGeometry args={[5.4, 0.18, 8.6]} />
    </mesh>
    <mesh position={[0, H.roofY + 0.33, 0]} material={M.tile}>
      <boxGeometry args={[4.2, 0.16, 7.8]} />
    </mesh>
    <mesh position={[0, H.roofY + 0.47, 0]} material={M.tileRidge}>
      <boxGeometry args={[0.52, 0.22, 7.2]} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`hondo-ridge-tip-${side}`} position={[0, H.roofY + 0.53, side * 3.66]} material={M.tileRidge}>
      <boxGeometry args={[0.7, 0.18, 0.34]} />
    </mesh>)}
    {/* 斗拱：把出簷的重量收回牆面，屋簷不靠懸空構件支撐。 */}
    {[-1, 1].map((side) => <mesh key={`bracket-${side}`} position={[0, H.roofY - 0.16, side * 3.1]} material={M.beam}>
      <boxGeometry args={[6.8, 0.22, 0.26]} />
    </mesh>)}
  </group>;
}

export default function TempleHondo({ templeName }: { templeName?: string } = {}) {
  const { locale } = useI18nOrDefault();
  const podiumWidth = H.podium.x1 - H.podium.x0;
  const podiumDepth = H.podium.z1 - H.podium.z0;
  const wallWidth = H.body.x1 - H.body.x0;
  const wallDepth = H.body.z1 - H.body.z0;
  const steps = Array.from({ length: H.stairs.steps }, (_, index) => index);
  const doors = Array.from({ length: H.doorCount }, (_, index) => (
    (H.body.z0 + H.body.z1) / 2 + (index - (H.doorCount - 1) / 2) * (H.doorWidth + 0.05)
  ));

  return <group>
    {/* 石階基壇 */}
    <mesh
      position={[(H.podium.x0 + H.podium.x1) / 2, H.podium.height / 2, (H.podium.z0 + H.podium.z1) / 2]}
      material={M.rim}
      castShadow
    >
      <boxGeometry args={[podiumWidth, H.podium.height, podiumDepth]} />
    </mesh>
    <mesh
      position={[(H.podium.x0 + H.podium.x1) / 2, H.podium.height + 0.01, (H.podium.z0 + H.podium.z1) / 2]}
      material={M.lightWood}
    >
      <boxGeometry args={[podiumWidth - 0.2, 0.02, podiumDepth - 0.2]} />
    </mesh>
    {/* 正面石階 */}
    {steps.map((index) => {
      const depth = (H.stairs.x1 - H.stairs.x0) / H.stairs.steps;
      const rise = H.podium.height / H.stairs.steps;
      return <mesh
        key={`hondo-step-${index}`}
        position={[H.stairs.x0 + depth * (index + 0.5), rise * (index + 1) - rise / 2, (H.stairs.z0 + H.stairs.z1) / 2]}
        material={M.rim}
      >
        <boxGeometry args={[depth, rise, H.stairs.z1 - H.stairs.z0]} />
      </mesh>;
    })}
    {/* 石階兩側扶手（碰撞盒與 `TEMPLE_BLOCKS` 完全一致），沿石階斜度貼地不懸空 */}
    {[H.stairs.z0 - H.stairRail.thickness / 2, H.stairs.z1 + H.stairRail.thickness / 2].map((railZ) => {
      const runLength = H.stairs.x1 - H.stairs.x0;
      const slope = Math.atan2(H.podium.height, runLength);
      const panelLength = Math.hypot(runLength, H.podium.height) + 0.2;
      const centerX = (H.stairs.x0 + H.stairs.x1) / 2;
      return <group key={`hondo-rail-${railZ}`}>
        <mesh position={[centerX, H.podium.height / 2 + 0.26, railZ]} rotation={[0, 0, slope]} material={M.vermilion}>
          <boxGeometry args={[panelLength, 0.52, H.stairRail.thickness]} />
        </mesh>
        <mesh position={[centerX, H.podium.height / 2 + 0.62, railZ]} rotation={[0, 0, slope]} material={M.darkWood}>
          <boxGeometry args={[panelLength, 0.1, H.stairRail.thickness + 0.06]} />
        </mesh>
      </group>;
    })}
    {/* 堂身牆體 */}
    <mesh
      position={[(H.body.x0 + H.body.x1) / 2, H.podium.height + H.wallHeight / 2, (H.body.z0 + H.body.z1) / 2]}
      material={M.plaster}
      castShadow
    >
      <boxGeometry args={[wallWidth, H.wallHeight, wallDepth]} />
    </mesh>
    <mesh position={[(H.body.x0 + H.body.x1) / 2, H.podium.height + 0.16, (H.body.z0 + H.body.z1) / 2]} material={M.darkWood}>
      <boxGeometry args={[wallWidth + 0.12, 0.32, wallDepth + 0.12]} />
    </mesh>
    {doors.map((z) => <LatticeDoor key={`door-${z}`} z={z} />)}
    {/* 紅色祈福布幔：掛在門楣上，金色下襬壓邊 */}
    <mesh position={[H.banner.x, H.banner.y, (H.body.z0 + H.body.z1) / 2]} material={M.banner}>
      <boxGeometry args={[0.06, H.banner.height, H.banner.width]} />
    </mesh>
    <mesh position={[H.banner.x - 0.01, H.banner.y - H.banner.height / 2, (H.body.z0 + H.body.z1) / 2]} material={M.gold}>
      <boxGeometry args={[0.07, 0.07, H.banner.width]} />
    </mesh>
    {/* 賽錢箱 */}
    <group position={[(H.offeringBox.x0 + H.offeringBox.x1) / 2, H.podium.height, (H.offeringBox.z0 + H.offeringBox.z1) / 2]}>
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
    <HondoRoof />
    <Html
      position={[(H.body.x0 + H.body.x1) / 2, H.roofY + 1.25, (H.body.z0 + H.body.z1) / 2]}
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
