"use client";

/**
 * ③ 弁天山鐘樓：右區側邊高台，正面石階（兩側實體扶手）＋四根深焦茶木柱撐起黑瓦屋頂，
 * 屋樑中央懸吊青銅大梵鐘，鐘身側旁橫吊一根原木撞木與白色麻繩。
 *
 * 鐘與撞木各自掛在獨立群組上，`bellRef`／`strikerRef` 就是「108 除夜鐘」互動
 * 驅動的擺動介面：只旋轉這兩個群組，不動任何幾何頂點。每次 `strikeToken` 遞增，
 * 撞木往後蓄力再撞上鐘面，梵鐘阻尼振盪，並由鐘身向外擴散三圈暖金色聲波光環。
 */
import { useEffect, useMemo, useRef } from "react";
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { TEMPLE_BELL_TOWER } from "@/data/culture/templeIsland";
import { templeLabel } from "@/data/culture/templeIslandCopy";
import {
  TEMPLE_BELL_SWING_SECONDS,
  TEMPLE_BELL_WAVE,
  templeBellSwing,
  templeBellWaveActive,
  templeBellWaveRings,
} from "@/features/culture/temple/engine/templeBellMotion";
import { useI18nOrDefault } from "@/i18n";
import { WORLD_FLOAT_LABEL_CLASS } from "@/components/world/WorldFloatLabel";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";

const B = TEMPLE_BELL_TOWER;

export interface TempleBellRig {
  /** 大梵鐘的擺動樞紐（吊在屋樑上）。 */
  bellRef: MutableRefObject<THREE.Group | null>;
  /** 撞木的擺動樞紐（橫吊在鐘身側旁）。 */
  strikerRef: MutableRefObject<THREE.Group | null>;
}

/** 鐘樓的撞木與大鐘擺動介面：施工單 2/3 直接拿這兩個 ref 寫入角度。 */
export function useTempleBellRig(): TempleBellRig {
  const bellRef = useRef<THREE.Group | null>(null);
  const strikerRef = useRef<THREE.Group | null>(null);
  return { bellRef, strikerRef };
}

function BellTowerRoof() {
  // 出簷由高台尺寸推算：只比高台多出 `eaveOverhangX/Z`，不會伸進隔壁大本堂的飛簷。
  const width = B.platform.x1 - B.platform.x0 + B.eaveOverhangX * 2;
  const depth = B.platform.z1 - B.platform.z0 + B.eaveOverhangZ * 2;
  return <group position={[0, B.roofY, 0]}>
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
    <mesh position={[0, 0.34, 0]} material={M.beam}>
      <boxGeometry args={[width * 0.74, 0.16, 0.22]} />
    </mesh>
  </group>;
}

/** 撞木：原木橫吊在鐘身北側，兩條白色麻繩綁在鐘樓中央的屋樑上。 */
function StrikerLog({ strikerRef }: { strikerRef: MutableRefObject<THREE.Group | null> }) {
  const S = B.striker;
  // 麻繩從屋樑下緣垂到撞木，撞木不會懸空。
  const topY = B.roofY - 0.28;
  const ropeLength = topY - S.y;
  return <group position={[S.x, topY, S.z]}>
    <group ref={strikerRef}>
      <mesh position={[0, -ropeLength / 2, 0]} material={M.hemp}>
        <cylinderGeometry args={[0.03, 0.03, ropeLength, 6]} />
      </mesh>
      {[-0.16, 0.16].map((offset) => <mesh
        key={`hemp-${offset}`}
        position={[0, -ropeLength, offset]}
        material={M.hemp}
      >
        <cylinderGeometry args={[0.024, 0.024, 0.34, 6]} />
      </mesh>)}
      <mesh position={[0, -ropeLength - 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.wood} castShadow>
        <cylinderGeometry args={[S.radius, S.radius, S.length, 8]} />
      </mesh>
    </group>
  </group>;
}

/** 青銅大梵鐘：吊在屋樑中央，鐘口朝下。 */
function BronzeBell({ bellRef }: { bellRef: MutableRefObject<THREE.Group | null> }) {
  const height = B.bell.height;
  return <group position={[B.bell.x, B.roofY - 0.28, B.bell.z]}>
    <group ref={bellRef}>
      <mesh position={[0, -0.24, 0]} material={M.hemp}>
        <cylinderGeometry args={[0.05, 0.05, 0.5, 6]} />
      </mesh>
      <mesh position={[0, -0.5, 0]} material={M.bronzeShine}>
        <sphereGeometry args={[0.2, 10, 8]} />
      </mesh>
      <mesh position={[0, -0.5 - height / 2, 0]} material={M.bronze} castShadow>
        <cylinderGeometry args={[B.bell.mouthRadius * 0.74, B.bell.mouthRadius, height, 14, 1, true]} />
      </mesh>
      <mesh position={[0, -0.5 - height + 0.06, 0]} material={M.bronzeShine}>
        <cylinderGeometry args={[B.bell.mouthRadius * 1.04, B.bell.mouthRadius, 0.12, 14]} />
      </mesh>
      {/* 鐘身乳釘與撞座：低面數小方塊，撞木敲的就是這一面。 */}
      {[0, 1, 2, 3].map((index) => {
        const angle = (index / 4) * Math.PI * 2;
        return <mesh
          key={`stud-${index}`}
          position={[Math.sin(angle) * B.bell.mouthRadius * 0.86, -0.5 - height * 0.42, Math.cos(angle) * B.bell.mouthRadius * 0.86]}
          material={M.bronzeShine}
        >
          <boxGeometry args={[0.11, 0.11, 0.06]} />
        </mesh>;
      })}
    </group>
  </group>;
}

export default function TempleBellTower({ rig, strikeToken = 0 }: { rig: TempleBellRig; strikeToken?: number }) {
  const { locale } = useI18nOrDefault();
  const platform = B.platform;
  const platformCenter: [number, number, number] = [
    (platform.x0 + platform.x1) / 2,
    platform.height,
    (platform.z0 + platform.z1) / 2,
  ];
  const pillarZ = [platform.z0 + B.pillarInset, platform.z1 - B.pillarInset];
  const pillarX = [platform.x0 + B.pillarInset, platform.x1 - B.pillarInset];
  const stairSteps = Array.from({ length: B.stairs.steps }, (_, index) => index);

  // 聲波光環：三圈暖金色環形面，半徑與不透明度由 `templeBellWaveRings` 每幀寫入。
  const waveMaterials = useMemo(() => Array.from(
    { length: TEMPLE_BELL_WAVE.ringCount },
    () => new THREE.MeshBasicMaterial({
      color: TEMPLE_BELL_WAVE.color,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
  ), []);
  const waveRefs = useRef<Array<THREE.Mesh | null>>([]);
  useEffect(() => () => waveMaterials.forEach((material) => material.dispose()), [waveMaterials]);

  const strikeStart = useRef(-1);
  const seenToken = useRef(strikeToken);
  const bellMouthY = B.roofY - 0.28 - 0.5 - B.bell.height + 0.06;

  useFrame(({ clock }) => {
    if (strikeToken !== seenToken.current) {
      seenToken.current = strikeToken;
      strikeStart.current = clock.elapsedTime;
    }
    const elapsed = strikeStart.current >= 0 ? clock.elapsedTime - strikeStart.current : -1;
    if (elapsed >= 0 && elapsed < TEMPLE_BELL_SWING_SECONDS) {
      const frame = templeBellSwing(elapsed);
      if (rig.bellRef.current) rig.bellRef.current.rotation.x = frame.bell;
      if (rig.strikerRef.current) rig.strikerRef.current.rotation.x = frame.striker;
    } else {
      // 待機微幅搖晃：證明擺動介面隨時可用，也讓鐘樓看起來有風。
      const sway = Math.sin(clock.elapsedTime * 0.9) * 0.012;
      if (rig.bellRef.current) rig.bellRef.current.rotation.x = sway;
      if (rig.strikerRef.current) rig.strikerRef.current.rotation.x = -sway * 0.5;
    }

    const rings = templeBellWaveActive(elapsed) ? templeBellWaveRings(elapsed) : [];
    waveRefs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const ring = rings[index];
      const visible = Boolean(ring && ring.visible);
      mesh.visible = visible;
      if (!visible || !ring) return;
      mesh.scale.setScalar(ring.radius);
      waveMaterials[index].opacity = ring.opacity;
    });
  });

  return <group>
    {/* 高台石垣：頂面 0.9m，側面貼地不外露。 */}
    <mesh position={platformCenter} material={M.rim} castShadow>
      <boxGeometry args={[platform.x1 - platform.x0, platform.height, platform.z1 - platform.z0]} />
    </mesh>
    <mesh position={[platformCenter[0], platform.height + 0.01, platformCenter[2]]} material={M.deck}>
      <boxGeometry args={[platform.x1 - platform.x0 - 0.2, 0.02, platform.z1 - platform.z0 - 0.2]} />
    </mesh>
    {/* 正面石階：由參道往高台連續上升，階數與走面斜坡共用同一組常數。 */}
    {stairSteps.map((index) => {
      const depth = (B.stairs.zTop - B.stairs.zBottom) / B.stairs.steps;
      const rise = platform.height / B.stairs.steps;
      return <mesh
        key={`step-${index}`}
        position={[
          (B.stairs.x0 + B.stairs.x1) / 2,
          rise * (index + 1) - rise / 2,
          B.stairs.zBottom + depth * (index + 0.5),
        ]}
        material={M.rim}
      >
        <boxGeometry args={[B.stairs.x1 - B.stairs.x0, rise, depth]} />
      </mesh>;
    })}
    {/* 石階兩側扶手：沿石階斜度貼合地面，位置與 `TEMPLE_BLOCKS` 的碰撞盒完全一致。 */}
    {[
      B.stairs.x0 - B.stairRail.thickness / 2,
      B.stairs.x1 + B.stairRail.thickness / 2,
    ].map((railX) => {
      const runLength = B.stairs.zTop - B.stairs.zBottom;
      const slope = -Math.atan2(platform.height, runLength);
      const panelLength = Math.hypot(runLength, platform.height) + 0.2;
      const centerZ = (B.stairs.zBottom + B.stairs.zTop) / 2;
      return <group key={`stair-rail-${railX}`}>
        <mesh position={[railX, platform.height / 2 + 0.26, centerZ]} rotation={[slope, 0, 0]} material={M.darkWood}>
          <boxGeometry args={[B.stairRail.thickness, 0.52, panelLength]} />
        </mesh>
        <mesh position={[railX, platform.height / 2 + 0.62, centerZ]} rotation={[slope, 0, 0]} material={M.vermilion}>
          <boxGeometry args={[B.stairRail.thickness + 0.06, 0.1, panelLength]} />
        </mesh>
      </group>;
    })}
    {/* 四根粗壯深焦茶木柱 */}
    {pillarX.map((x) => pillarZ.map((z) => <group key={`tower-pillar-${x}-${z}`} position={[x, platform.height, z]}>
      <mesh position={[0, B.pillarHeight / 2, 0]} material={M.darkWood} castShadow>
        <boxGeometry args={[B.pillarSection, B.pillarHeight, B.pillarSection]} />
      </mesh>
      <mesh position={[0, B.pillarHeight - 0.1, 0]} material={M.beam}>
        <boxGeometry args={[B.pillarSection + 0.16, 0.2, B.pillarSection + 0.16]} />
      </mesh>
    </group>))}
    {/* 屋樑：四邊橫樑把柱頭連成一圈，鐘與撞木都掛在上面。 */}
    <mesh position={[platformCenter[0], B.roofY - 0.18, pillarZ[0]]} material={M.beam}>
      <boxGeometry args={[pillarX[1] - pillarX[0] + 0.4, 0.2, 0.24]} />
    </mesh>
    <mesh position={[platformCenter[0], B.roofY - 0.18, pillarZ[1]]} material={M.beam}>
      <boxGeometry args={[pillarX[1] - pillarX[0] + 0.4, 0.2, 0.24]} />
    </mesh>
    <mesh position={[pillarX[0], B.roofY - 0.18, platformCenter[2]]} material={M.beam}>
      <boxGeometry args={[0.24, 0.2, pillarZ[1] - pillarZ[0]]} />
    </mesh>
    <mesh position={[pillarX[1], B.roofY - 0.18, platformCenter[2]]} material={M.beam}>
      <boxGeometry args={[0.24, 0.2, pillarZ[1] - pillarZ[0]]} />
    </mesh>
    {/* 中央橫樑：大鐘吊桿與撞木麻繩都綁在這根樑上，兩者都不懸空。 */}
    <mesh position={[B.bell.x, B.roofY - 0.18, platformCenter[2]]} material={M.beam}>
      <boxGeometry args={[0.22, 0.2, pillarZ[1] - pillarZ[0]]} />
    </mesh>
    <BellTowerRoof />
    <BronzeBell bellRef={rig.bellRef} />
    <StrikerLog strikerRef={rig.strikerRef} />
    {/* 三圈暖金色聲波光環：由鐘口水平向外擴散，`strikeToken` 每次遞增就重播一次。 */}
    {waveMaterials.map((material, index) => <mesh
      key={`bell-wave-${index}`}
      ref={(mesh) => { waveRefs.current[index] = mesh; }}
      position={[B.bell.x, bellMouthY, B.bell.z]}
      rotation={[-Math.PI / 2, 0, 0]}
      material={material}
      visible={false}
    >
      <ringGeometry args={[0.94, 1, 40]} />
    </mesh>)}
    <Html position={[platformCenter[0], B.roofY + 1.1, platformCenter[2]]} center distanceFactor={22} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-temple`}>
        {templeLabel(locale, "bellTower")}
      </span>
    </Html>
  </group>;
}
