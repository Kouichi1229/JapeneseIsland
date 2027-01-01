"use client";

/**
 * 四座古剎共用的島面量體：大本堂基壇＋正面石階、鐘樓高台＋正面石階。
 *
 * 走面高度由 `templeIslandWalk` 決定（基壇 0.45m、高台 0.9m），
 * 不論切到哪一座古剎，這裡都必須照同一組資料長出來，角色才不會浮空或穿地。
 * 量體尺寸一律讀 `data/culture/templeIsland`，元件內不寫座標。
 */
import { TEMPLE_BELL_TOWER, TEMPLE_HONDO } from "@/data/culture/templeIsland";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";

const H = TEMPLE_HONDO;
const PODIUM_Y = H.podium.height;

/** 大本堂基壇：石階三段＋兩側木欄杆（碰撞盒與 `TEMPLE_BLOCKS` 完全一致）。 */
export function HondoPodium() {
  const width = H.podium.x1 - H.podium.x0;
  const depth = H.podium.z1 - H.podium.z0;
  const steps = Array.from({ length: H.stairs.steps }, (_, index) => index);
  const stepDepth = (H.stairs.x1 - H.stairs.x0) / H.stairs.steps;
  const rise = PODIUM_Y / H.stairs.steps;
  const runLength = H.stairs.x1 - H.stairs.x0;
  const slope = Math.atan2(PODIUM_Y, runLength);
  const panelLength = Math.hypot(runLength, PODIUM_Y) + 0.2;
  const railX = (H.stairs.x0 + H.stairs.x1) / 2;

  return <group name="temple-hondo-podium">
    <mesh position={[(H.podium.x0 + H.podium.x1) / 2, PODIUM_Y / 2, (H.podium.z0 + H.podium.z1) / 2]} material={M.rim} castShadow>
      <boxGeometry args={[width, PODIUM_Y, depth]} />
    </mesh>
    <mesh position={[(H.podium.x0 + H.podium.x1) / 2, PODIUM_Y + 0.01, (H.podium.z0 + H.podium.z1) / 2]} material={M.lightWood}>
      <boxGeometry args={[width - 0.2, 0.02, depth - 0.2]} />
    </mesh>
    {steps.map((index) => <mesh
      key={`hondo-step-${index}`}
      position={[H.stairs.x0 + stepDepth * (index + 0.5), rise * (index + 1) - rise / 2, (H.stairs.z0 + H.stairs.z1) / 2]}
      material={M.rim}
      receiveShadow
    >
      <boxGeometry args={[stepDepth, rise, H.stairs.z1 - H.stairs.z0]} />
    </mesh>)}
    {[H.stairs.z0 - H.stairRail.thickness / 2, H.stairs.z1 + H.stairRail.thickness / 2].map((railZ) => <group key={`hondo-rail-${railZ}`}>
      <mesh position={[railX, PODIUM_Y / 2 + 0.26, railZ]} rotation={[0, 0, slope]} material={M.vermilion}>
        <boxGeometry args={[panelLength, 0.52, H.stairRail.thickness]} />
      </mesh>
      <mesh position={[railX, PODIUM_Y / 2 + 0.62, railZ]} rotation={[0, 0, slope]} material={M.darkWood}>
        <boxGeometry args={[panelLength, 0.1, H.stairRail.thickness + 0.06]} />
      </mesh>
    </group>)}
  </group>;
}

/** 鐘樓高台：石垣高台＋正面石階＋兩側扶手（換古剎時高台仍要走得到）。 */
export function BellTerrace() {
  const platform = TEMPLE_BELL_TOWER.platform;
  const centerX = (platform.x0 + platform.x1) / 2;
  const centerZ = (platform.z0 + platform.z1) / 2;
  const steps = Array.from({ length: TEMPLE_BELL_TOWER.stairs.steps }, (_, index) => index);
  const stepDepth = (TEMPLE_BELL_TOWER.stairs.zTop - TEMPLE_BELL_TOWER.stairs.zBottom) / TEMPLE_BELL_TOWER.stairs.steps;
  const rise = platform.height / TEMPLE_BELL_TOWER.stairs.steps;
  const runLength = TEMPLE_BELL_TOWER.stairs.zTop - TEMPLE_BELL_TOWER.stairs.zBottom;
  const slope = -Math.atan2(platform.height, runLength);
  const panelLength = Math.hypot(runLength, platform.height) + 0.2;
  const stairCenterZ = (TEMPLE_BELL_TOWER.stairs.zBottom + TEMPLE_BELL_TOWER.stairs.zTop) / 2;

  return <group name="temple-bell-terrace">
    <mesh position={[centerX, platform.height / 2, centerZ]} material={M.rim} castShadow>
      <boxGeometry args={[platform.x1 - platform.x0, platform.height, platform.z1 - platform.z0]} />
    </mesh>
    <mesh position={[centerX, platform.height + 0.01, centerZ]} material={M.deck}>
      <boxGeometry args={[platform.x1 - platform.x0 - 0.2, 0.02, platform.z1 - platform.z0 - 0.2]} />
    </mesh>
    {steps.map((index) => <mesh
      key={`belle-step-${index}`}
      position={[centerX, rise * (index + 1) - rise / 2, TEMPLE_BELL_TOWER.stairs.zBottom + stepDepth * (index + 0.5)]}
      material={M.rim}
    >
      <boxGeometry args={[TEMPLE_BELL_TOWER.stairs.x1 - TEMPLE_BELL_TOWER.stairs.x0, rise, stepDepth]} />
    </mesh>)}
    {[TEMPLE_BELL_TOWER.stairs.x0 - TEMPLE_BELL_TOWER.stairRail.thickness / 2, TEMPLE_BELL_TOWER.stairs.x1 + TEMPLE_BELL_TOWER.stairRail.thickness / 2].map((railX) => <group key={`bell-rail-${railX}`}>
      <mesh position={[railX, platform.height / 2 + 0.26, stairCenterZ]} rotation={[slope, 0, 0]} material={M.darkWood}>
        <boxGeometry args={[TEMPLE_BELL_TOWER.stairRail.thickness, 0.52, panelLength]} />
      </mesh>
      <mesh position={[railX, platform.height / 2 + 0.62, stairCenterZ]} rotation={[slope, 0, 0]} material={M.vermilion}>
        <boxGeometry args={[TEMPLE_BELL_TOWER.stairRail.thickness + 0.06, 0.1, panelLength]} />
      </mesh>
    </group>)}
  </group>;
}

/**
 * 鐘樓：高台上的四根木柱撐起黑瓦屋頂，屋樑中央懸吊青銅梵鐘。
 * 京都與奈良用這座靜態鐘樓；淺草的弁天山鐘樓另有可敲的撞木與聲波光環。
 */
export function StoneBellTower() {
  const B = TEMPLE_BELL_TOWER;
  const platform = B.platform;
  const centerX = (platform.x0 + platform.x1) / 2;
  const centerZ = (platform.z0 + platform.z1) / 2;
  const pillarX = [platform.x0 + B.pillarInset, platform.x1 - B.pillarInset];
  const pillarZ = [platform.z0 + B.pillarInset, platform.z1 - B.pillarInset];
  const width = platform.x1 - platform.x0 + B.eaveOverhangX * 2;
  const depth = platform.z1 - platform.z0 + B.eaveOverhangZ * 2;
  const bellTopY = B.roofY - 0.28;
  const bellHeight = B.bell.height;
  const bellCenterY = bellTopY - 0.5 - bellHeight / 2;

  return <group name="temple-stone-bell-tower">
    {pillarX.map((x) => pillarZ.map((z) => <mesh
      key={`stone-bell-pillar-${x}-${z}`}
      position={[x, platform.height + B.pillarHeight / 2, z]}
      material={M.darkWood}
      castShadow
    >
      <boxGeometry args={[B.pillarSection, B.pillarHeight, B.pillarSection]} />
    </mesh>))}
    <mesh position={[centerX, bellTopY, centerZ]} material={M.beam}>
      <boxGeometry args={[pillarX[1] - pillarX[0] + 0.4, 0.2, 0.24]} />
    </mesh>
    <mesh position={[B.bell.x, bellCenterY, B.bell.z]} material={M.bronze} castShadow>
      <cylinderGeometry args={[B.bell.mouthRadius * 0.74, B.bell.mouthRadius, bellHeight, 14, 1, true]} />
    </mesh>
    <mesh position={[B.bell.x, bellTopY - 0.2, B.bell.z]} material={M.hemp}>
      <cylinderGeometry args={[0.05, 0.05, 0.4, 6]} />
    </mesh>
    <group position={[centerX, B.roofY, centerZ]}>
      <mesh material={M.tile} castShadow>
        <boxGeometry args={[width, 0.18, depth]} />
      </mesh>
      <mesh position={[0, 0.15, 0]} material={M.tile}>
        <boxGeometry args={[width * 0.84, 0.16, depth * 0.82]} />
      </mesh>
      <mesh position={[0, 0.29, 0]} material={M.tile}>
        <boxGeometry args={[width * 0.68, 0.15, depth * 0.64]} />
      </mesh>
      <mesh position={[0, 0.4, 0]} material={M.tileRidge}>
        <boxGeometry args={[width * 0.7, 0.2, 0.44]} />
      </mesh>
    </group>
  </group>;
}

