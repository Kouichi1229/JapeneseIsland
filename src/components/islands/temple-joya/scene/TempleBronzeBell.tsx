"use client";

/**
 * 青銅大梵鐘的實體懸吊結構：十字主橫樑＋龍頭掛鉤（鐘鈕）＋鐘身袈裟紋與撞座。
 *
 * 整組以「橫樑下緣」為擺動樞紐：掛鉤頂端貼死橫樑下緣、掛鉤底部就是鐘頂，
 * 樑、鉤、鐘、撞木四者完全相連，大鐘不會再浮在空中。
 * 淺草弁天山鐘樓（可敲、會擺動）與奈良・京都的靜態鐘樓共用這一顆鐘。
 * 尺寸一律讀 `templeBellHanger`，元件內不寫座標。
 */
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { TEMPLE_BELL_TOWER as B } from "@/data/culture/templeIsland";
import {
  TEMPLE_BELL_BANDS,
  TEMPLE_BELL_BEAM_UNDERSIDE_Y,
  TEMPLE_BELL_BOSS,
  TEMPLE_BELL_CROSS_BEAM,
  TEMPLE_BELL_CROWN_Y,
  TEMPLE_BELL_HANG,
  TEMPLE_BELL_LIP_BOTTOM_Y,
  TEMPLE_BELL_MOUTH_Y,
  TEMPLE_BELL_STUDS,
  templeBellBandY,
  templeBellRadiusAt,
  templeBellSurfacePoint,
} from "@/features/culture/temple/engine/templeBellHanger";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";

const DEG = Math.PI / 180;

/** 十字主橫樑：兩根深焦茶粗木樑在鐘頂正上方交會，兩端吃進鐘樓柱頭。 */
export function TempleBellCrossBeam({
  centerX,
  centerZ,
  spanX,
  spanZ,
}: {
  centerX: number;
  centerZ: number;
  spanX: number;
  spanZ: number;
}) {
  const { section, thickness, overhang } = TEMPLE_BELL_CROSS_BEAM;
  const y = TEMPLE_BELL_BEAM_UNDERSIDE_Y + thickness / 2;
  return <group name="temple-bell-cross-beam">
    <mesh position={[centerX, y, centerZ]} material={M.darkWood} castShadow>
      <boxGeometry args={[spanX + overhang * 2, thickness, section]} />
    </mesh>
    <mesh position={[centerX, y, centerZ]} material={M.darkWood} castShadow>
      <boxGeometry args={[section, thickness, spanZ + overhang * 2]} />
    </mesh>
    {/* 樑下承接鐘鈕的青銅垫木：掛鉤頭頂正好咬住這一塊。 */}
    <mesh position={[B.bell.x, y - thickness / 2 - 0.01, B.bell.z]} material={M.bronzeBase} castShadow>
      <boxGeometry args={[0.34, 0.05, 0.34]} />
    </mesh>
  </group>;
}

/** 龍頭掛鉤（鐘鈕）：青銅龍首咬住橫樑，頸身一路長到鐘頂的承盤上。 */
function DragonHook() {
  const { height, neckRadius, headHalfWidth, headHeight } = TEMPLE_BELL_HANG;
  const neckTop = -headHeight;
  const neckLength = neckTop - TEMPLE_BELL_CROWN_Y;
  return <group name="temple-bell-dragon-hook">
    {/* 龍首：深青銅方頭，頭頂兩支角頂進橫樑下緣 */}
    <mesh position={[0, -headHeight / 2 + 0.01, 0]} material={M.bronzeBase} castShadow>
      <boxGeometry args={[headHalfWidth * 2, headHeight, headHalfWidth * 1.9]} />
    </mesh>
    {/* 龍鼻與下顎：往前咬住樑木 */}
    <mesh position={[0, -headHeight * 0.42, headHalfWidth * 1.02]} material={M.bronze} castShadow>
      <boxGeometry args={[headHalfWidth * 0.86, headHeight * 0.46, 0.12]} />
    </mesh>
    {[-1, 1].map((side) => <group key={`hook-horn-${side}`}>
      <mesh position={[side * headHalfWidth * 0.62, 0.035, 0]} material={M.bronzeShine} castShadow>
        <cylinderGeometry args={[0.008, 0.026, 0.12, 6]} />
      </mesh>
      <mesh position={[side * headHalfWidth * 0.92, -headHeight * 0.34, headHalfWidth * 0.34]} material={M.bronzeShine}>
        <sphereGeometry args={[0.026, 8, 6]} />
      </mesh>
    </group>)}
    {/* 頸身：龍首與鐘頂之間完全實心，沒有任何縫隙 */}
    <mesh position={[0, (neckTop + TEMPLE_BELL_CROWN_Y) / 2, 0]} material={M.bronze} castShadow>
      <cylinderGeometry args={[neckRadius, neckRadius * 1.18, neckLength, 10]} />
    </mesh>
    <mesh position={[0, height * -0.5, 0]} material={M.bronzeShine}>
      <torusGeometry args={[neckRadius * 1.2, 0.022, 6, 14]} />
    </mesh>
  </group>;
}

/** 鐘身：截錐形鐘體＋鐘口厚唇＋兩圈袈裟紋＋撞座＋乳釘。 */
function BellBody() {
  const mouthRadius = B.bell.mouthRadius;
  const topRadius = templeBellRadiusAt(0);
  const bossY = templeBellBandY(TEMPLE_BELL_BOSS.fraction);
  const bossSurface = templeBellRadiusAt(TEMPLE_BELL_BOSS.fraction);
  return <group name="temple-bell-body">
    {/* 鐘頂承盤：把鐘身開口封住，掛鉤頸身就插在正中央 */}
    <mesh position={[0, TEMPLE_BELL_CROWN_Y - 0.03, 0]} material={M.bronzeBase} castShadow>
      <cylinderGeometry args={[topRadius, topRadius * 1.02, 0.06, 14]} />
    </mesh>
    <mesh position={[0, TEMPLE_BELL_CROWN_Y + TEMPLE_BELL_HANG.crownPlateHeight / 2, 0]} material={M.bronze} castShadow>
      <cylinderGeometry args={[TEMPLE_BELL_HANG.crownPlateRadius, TEMPLE_BELL_HANG.crownPlateRadius * 1.2, TEMPLE_BELL_HANG.crownPlateHeight, 12]} />
    </mesh>
    {/* 鐘身：鐘口朝下，上窄下寬 */}
    <mesh position={[0, (TEMPLE_BELL_CROWN_Y + TEMPLE_BELL_MOUTH_Y) / 2, 0]} material={M.bronze} castShadow>
      <cylinderGeometry args={[topRadius, mouthRadius, B.bell.height, 18, 1, true]} />
    </mesh>
    {/* 鐘口厚唇：撞木敲擊時大鐘看起來夠厚實 */}
    <mesh position={[0, (TEMPLE_BELL_MOUTH_Y + TEMPLE_BELL_LIP_BOTTOM_Y) / 2, 0]} material={M.bronzeShine} castShadow>
      <cylinderGeometry args={[mouthRadius * 1.04, mouthRadius * 1.02, TEMPLE_BELL_HANG.lipHeight, 18]} />
    </mesh>
    {/* 袈裟紋（草間帶）：兩圈水平突起的厚帶 */}
    {TEMPLE_BELL_BANDS.map((band) => <mesh
      key={`bell-band-${band.fraction}`}
      position={[0, templeBellBandY(band.fraction), 0]}
      rotation={[Math.PI / 2, 0, 0]}
      material={M.bronzeShine}
      castShadow
    >
      <torusGeometry args={[templeBellRadiusAt(band.fraction) * band.bulge, band.thickness, 6, 22]} />
    </mesh>)}
    {/* 撞座：撞木敲下來的圓形凸起，正對鐘樓北側的撞木 */}
    <group position={[0, bossY, 0]} rotation={[0, TEMPLE_BELL_BOSS.angleDeg * DEG, 0]} name="temple-bell-boss">
      <mesh position={[0, 0, bossSurface * 0.98]} rotation={[Math.PI / 2, 0, 0]} material={M.bronzeShine} castShadow>
        <cylinderGeometry args={[TEMPLE_BELL_BOSS.radius, TEMPLE_BELL_BOSS.radius * 0.9, TEMPLE_BELL_BOSS.depth, 16]} />
      </mesh>
      <mesh position={[0, 0, bossSurface * 0.99]} rotation={[Math.PI / 2, 0, 0]} material={M.bronze}>
        <torusGeometry args={[TEMPLE_BELL_BOSS.radius * 0.94, 0.026, 6, 18]} />
      </mesh>
    </group>
    {/* 乳釘：四面均勻分佈，刻意錯開撞座方位 */}
    {TEMPLE_BELL_STUDS.anglesDeg.map((angleDeg) => {
      const point = templeBellSurfacePoint(TEMPLE_BELL_STUDS.fraction, angleDeg);
      return <mesh
        key={`bell-stud-${angleDeg}`}
        position={[point.x, point.y, point.z]}
        rotation={[0, angleDeg * DEG, 0]}
        material={M.bronzeShine}
      >
        <boxGeometry args={[TEMPLE_BELL_STUDS.size, TEMPLE_BELL_STUDS.size, 0.05]} />
      </mesh>;
    })}
  </group>;
}

/**
 * 整顆大梵鐘：外層群組的原點就是「橫樑下緣」的擺動樞紐。
 * 傳入 `pivotRef` 時，掛鉤與鐘身整組一起繞橫樑擺動（108 除夜鐘）。
 */
export default function TempleBronzeBell({ pivotRef }: { pivotRef?: MutableRefObject<THREE.Group | null> }) {
  const hang = <group name="temple-bell-pivot">
    <DragonHook />
    <BellBody />
  </group>;
  return <group name="temple-bell-suspension" position={[B.bell.x, TEMPLE_BELL_BEAM_UNDERSIDE_Y, B.bell.z]}>
    {pivotRef ? <group ref={pivotRef} name="temple-bell-swing">{hang}</group> : hang}
  </group>;
}
