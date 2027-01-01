"use client";

/**
 * ① 雷門：雙柱朱紅山門＋煙燻黑瓦歇山頂，屋簷下正中央緊密懸掛巨型朱紅大燈籠。
 *
 * 燈籠頂端等於門楣（貫）下緣 `lanternTopY`，吊桿直接吃進門楣，燈籠本體不懸空；
 * 燈籠貼圖由 `useTempleLanternTexture` 以 CanvasTexture 毛筆直書「雷門」。
 * 立柱位置與步行碰撞盒共用 `TEMPLE_BLOCKS` 的同一組座標；
 * 山門自帶巨型燈籠與黑瓦屋頂，因此不再掛浮動白牌，燈籠前方不會被介面標籤遮住。
 */
import { TEMPLE_SANMON } from "@/data/culture/templeIsland";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";
import { useTempleLanternTexture } from "./templeIslandTextures";

const S = TEMPLE_SANMON;

function SanmonRoof() {
  return <group>
    <mesh position={[0, S.roofY, 0]} material={M.tile} castShadow>
      <boxGeometry args={[3.9, 0.18, 7.1]} />
    </mesh>
    <mesh position={[0, S.roofY + 0.16, 0]} material={M.tile}>
      <boxGeometry args={[3.1, 0.16, 6.1]} />
    </mesh>
    <mesh position={[0, S.roofY + 0.3, 0]} material={M.tile}>
      <boxGeometry args={[2.3, 0.15, 5.1]} />
    </mesh>
    <mesh position={[0, S.roofY + 0.42, 0]} material={M.tileRidge}>
      <boxGeometry args={[0.48, 0.22, 5.9]} />
    </mesh>
    {[-1, 1].map((side) => <mesh
      key={`ridge-tip-${side}`}
      position={[0, S.roofY + 0.48, side * 3.0]}
      material={M.tileRidge}
    >
      <boxGeometry args={[0.62, 0.16, 0.3]} />
    </mesh>)}
    {/* 山花板：把屋頂下方的三角形山牆完全封閉，不會看穿屋架。 */}
    {[-1, 1].map((side) => <mesh
      key={`gable-${side}`}
      position={[side * 1.66, S.roofY - 0.18, 0]}
      material={M.vermilionDark}
    >
      <boxGeometry args={[0.12, 0.42, 4.9]} />
    </mesh>)}
  </group>;
}

/**
 * 巨型朱紅大燈籠：頂端緊貼門楣下緣，吊桿從燈籠頂一路吃進門楣。
 * 燈籠本體的中心高度由 `lanternTopY - lanternHeight / 2` 反推，因此永遠不會浮空。
 */
function GiantLantern() {
  const texture = useTempleLanternTexture(S.lanternText);
  const centerY = S.lanternTopY - S.lanternHeight / 2;
  const material = texture
    ? <meshStandardMaterial map={texture} emissiveMap={texture} emissive="#ff9a3c" emissiveIntensity={0.32} roughness={0.78} />
    : <meshStandardMaterial color={M.lanternPaper.color} roughness={0.78} />;
  return <group position={[0, centerY, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[S.lanternRadius * 0.9, S.lanternRadius * 0.9, S.lanternHeight, 22, 1]} />
      {material}
    </mesh>
    <mesh position={[0, S.lanternHeight / 2 + 0.04, 0]} material={M.ink}>
      <cylinderGeometry args={[S.lanternRadius * 0.72, S.lanternRadius * 0.9, 0.1, 20]} />
    </mesh>
    <mesh position={[0, -S.lanternHeight / 2 - 0.04, 0]} material={M.ink}>
      <cylinderGeometry args={[S.lanternRadius * 0.9, S.lanternRadius * 0.72, 0.1, 20]} />
    </mesh>
    {/* 吊桿：由燈籠頂端往上鎖進門楣（不懸空） */}
    <mesh position={[0, S.lanternHeight / 2 + 0.14, 0]} material={M.ink}>
      <cylinderGeometry args={[0.04, 0.04, 0.28, 8]} />
    </mesh>
  </group>;
}

export default function TempleSanmon() {
  return <group position={[S.x, 0, S.z]}>
    {[-1, 1].map((side) => <group key={`pillar-${side}`} position={[0, 0, side * S.pillarZ]}>
      {/* 石基座：柱腳深嵌地面，柱子不會插穿屋簷 */}
      <mesh position={[0, S.baseHeight / 2, 0]} material={M.rim} castShadow>
        <cylinderGeometry args={[S.baseRadius, S.baseRadius * 1.14, S.baseHeight, 8]} />
      </mesh>
      <mesh position={[0, S.baseHeight + S.pillarHeight / 2, 0]} material={M.vermilion} castShadow>
        <cylinderGeometry args={[S.pillarRadius, S.pillarRadius * 1.08, S.pillarHeight, 10]} />
      </mesh>
      {/* 柱頭斗拱：把屋頂的重量收在柱頂 */}
      <mesh position={[0, S.baseHeight + S.pillarHeight + 0.12, 0]} material={M.vermilionDark}>
        <boxGeometry args={[0.8, 0.24, 0.8]} />
      </mesh>
    </group>)}
    {/* 貫（門楣）：橫跨兩柱，巨型燈籠吊在它的下緣 */}
    <mesh position={[0, S.lintelY, 0]} material={M.vermilion} castShadow>
      <boxGeometry args={[0.26, S.lintelHeight, S.lintelLength]} />
    </mesh>
    <mesh position={[0, S.beamY, 0]} material={M.vermilionDark} castShadow>
      <boxGeometry args={[0.34, 0.34, S.beamLength]} />
    </mesh>
    <mesh position={[0, S.beamY - 0.26, 0]} material={M.beam}>
      <boxGeometry args={[0.22, 0.16, S.beamLength - 0.6]} />
    </mesh>
    <SanmonRoof />
    <GiantLantern />
    <pointLight position={[0, S.lanternTopY - 0.2, 0]} intensity={7} distance={11} decay={2} color="#ffb765" />
  </group>;
}
