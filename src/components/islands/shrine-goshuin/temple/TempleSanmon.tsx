"use client";

/**
 * ① 風雷山門：雙柱朱紅木構＋煙燻黑瓦歇山頂，中央懸掛巨型朱紅和紙燈籠。
 *
 * 燈籠貼圖由 `useTempleLanternTexture` 以 CanvasTexture 毛筆直書「風雷門」，
 * 立柱位置與步行碰撞盒共用 `TEMPLE_BLOCKS` 的同一組座標。
 */
import { Html } from "@react-three/drei";
import { TEMPLE_SANMON } from "@/data/culture/templeIsland";
import { templeLabel } from "@/data/culture/templeIslandCopy";
import { useI18nOrDefault } from "@/i18n";
import { WORLD_FLOAT_LABEL_CLASS } from "@/components/world/WorldFloatLabel";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";
import { useTempleLanternTexture } from "./templeIslandTextures";

const S = TEMPLE_SANMON;

function SanmonRoof() {
  return <group>
    <mesh position={[0, S.roofY, 0]} material={M.tile} castShadow>
      <boxGeometry args={[3.7, 0.16, 6.9]} />
    </mesh>
    <mesh position={[0, S.roofY + 0.14, 0]} material={M.tile}>
      <boxGeometry args={[3, 0.15, 6]} />
    </mesh>
    <mesh position={[0, S.roofY + 0.28, 0]} material={M.tile}>
      <boxGeometry args={[2.3, 0.14, 5.1]} />
    </mesh>
    <mesh position={[0, S.roofY + 0.4, 0]} material={M.tileRidge}>
      <boxGeometry args={[0.46, 0.2, 5.8]} />
    </mesh>
    {[-1, 1].map((side) => <mesh
      key={`ridge-tip-${side}`}
      position={[0, S.roofY + 0.46, side * 2.95]}
      material={M.tileRidge}
    >
      <boxGeometry args={[0.6, 0.16, 0.3]} />
    </mesh>)}
    {/* 山花板：把屋頂下方的三角形山牆完全封閉，不會看穿屋架。 */}
    {[-1, 1].map((side) => <mesh
      key={`gable-${side}`}
      position={[side * 1.62, S.roofY - 0.16, 0]}
      material={M.vermilionDark}
    >
      <boxGeometry args={[0.12, 0.4, 4.9]} />
    </mesh>)}
  </group>;
}

function GiantLantern() {
  const texture = useTempleLanternTexture(S.lanternText);
  const material = texture
    ? <meshStandardMaterial map={texture} emissiveMap={texture} emissive="#ff9a3c" emissiveIntensity={0.32} roughness={0.78} />
    : <meshStandardMaterial color={M.lanternPaper.color} roughness={0.78} />;
  return <group position={[0, S.lanternY, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[S.lanternRadius * 0.9, S.lanternRadius * 0.9, S.lanternHeight, 22, 1]} />
      {material}
    </mesh>
    {/* 上下墨環與吊桿：把燈籠鎖在虹梁下方，燈籠本體不懸空。 */}
    <mesh position={[0, S.lanternHeight / 2 + 0.03, 0]} material={M.ink}>
      <cylinderGeometry args={[S.lanternRadius * 0.72, S.lanternRadius * 0.9, 0.1, 20]} />
    </mesh>
    <mesh position={[0, -S.lanternHeight / 2 - 0.03, 0]} material={M.ink}>
      <cylinderGeometry args={[S.lanternRadius * 0.9, S.lanternRadius * 0.72, 0.1, 20]} />
    </mesh>
    <mesh position={[0, S.lanternHeight / 2 + 0.34, 0]} material={M.ink}>
      <cylinderGeometry args={[0.035, 0.035, 0.56, 8]} />
    </mesh>
  </group>;
}

export default function TempleSanmon() {
  const { locale } = useI18nOrDefault();
  const gap = S.lanternRadius + 0.18;
  const lintelHalf = (S.lintelLength / 2 - gap) / 2;
  return <group position={[S.x, 0, S.z]}>
    {[-1, 1].map((side) => <group key={`pillar-${side}`} position={[0, 0, side * S.pillarZ]}>
      <mesh position={[0, S.baseHeight / 2, 0]} material={M.rim}>
        <cylinderGeometry args={[S.baseRadius, S.baseRadius * 1.12, S.baseHeight, 8]} />
      </mesh>
      <mesh position={[0, S.pillarHeight / 2, 0]} material={M.vermilion} castShadow>
        <cylinderGeometry args={[S.pillarRadius, S.pillarRadius * 1.08, S.pillarHeight, 10]} />
      </mesh>
      {/* 柱頭斗拱：把屋頂的重量收在柱頂，柱子不會插穿屋簷。 */}
      <mesh position={[0, S.pillarHeight + 0.12, 0]} material={M.vermilionDark}>
        <boxGeometry args={[0.78, 0.24, 0.78]} />
      </mesh>
    </group>)}
    {/* 貫：分成左右兩段，中央留給巨型和紙燈籠。 */}
    {[-1, 1].map((side) => <mesh
      key={`lintel-${side}`}
      position={[0, S.lintelY, side * (gap + lintelHalf)]}
      material={M.vermilion}
    >
      <boxGeometry args={[0.26, 0.24, lintelHalf * 2]} />
    </mesh>)}
    <mesh position={[0, S.beamY, 0]} material={M.vermilionDark} castShadow>
      <boxGeometry args={[0.34, 0.34, S.beamLength]} />
    </mesh>
    <mesh position={[0, S.beamY - 0.24, 0]} material={M.beam}>
      <boxGeometry args={[0.22, 0.16, S.beamLength - 0.6]} />
    </mesh>
    <SanmonRoof />
    <GiantLantern />
    <pointLight position={[0, S.lanternY, 0]} intensity={7} distance={11} decay={2} color="#ffb765" />
    <Html position={[0, S.roofY + 1.15, 0]} center distanceFactor={20} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-temple`}>
        {templeLabel(locale, "sanmon")}
      </span>
    </Html>
  </group>;
}
