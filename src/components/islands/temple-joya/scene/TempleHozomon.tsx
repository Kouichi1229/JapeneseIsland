"use client";

/**
 * ③ 寶藏門：參道中段的朱紅二重門。
 *
 * 兩根門柱站在石基座上（柱腳 Y = 0），門楣橫樑壓在柱頂；下層掛巨型朱紅燈籠
 * （頂端緊貼門楣下緣），上層樓身帶迴欄並覆第二重黑瓦屋頂。
 * 尺寸全部讀 `SENSOJI_HOZOMON`，門柱碰撞盒與 `TEMPLE_BLOCKS` 共用同一組座標。
 */
import { SENSOJI_HOZOMON as H } from "@/data/culture/templeSensojiPlan";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";
import { useTempleSignTexture } from "./templeIslandTextures";

function HozomonLantern() {
  const centerY = H.lanternTopY - H.lanternHeight / 2;
  return <group position={[0, centerY, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[H.lanternRadius * 0.9, H.lanternRadius * 0.9, H.lanternHeight, 18, 1]} />
      <meshStandardMaterial
        color={M.lanternPaper.color}
        emissive={M.lanternPaper.emissive}
        emissiveIntensity={0.5}
        roughness={0.78}
      />
    </mesh>
    <mesh position={[0, H.lanternHeight / 2 + 0.03, 0]} material={M.ink}>
      <cylinderGeometry args={[H.lanternRadius * 0.7, H.lanternRadius * 0.9, 0.08, 16]} />
    </mesh>
    <mesh position={[0, -H.lanternHeight / 2 - 0.03, 0]} material={M.ink}>
      <cylinderGeometry args={[H.lanternRadius * 0.9, H.lanternRadius * 0.7, 0.08, 16]} />
    </mesh>
    <mesh position={[0, H.lanternHeight / 2 + 0.12, 0]} material={M.ink}>
      <cylinderGeometry args={[0.035, 0.035, 0.24, 8]} />
    </mesh>
  </group>;
}

/** 黑瓦屋頂：三段收分＋屋脊，底面完整封住樓身，屋簷不外露懸空構件。 */
function HozomonRoof({ y }: { y: number }) {
  return <group position={[0, y, 0]}>
    <mesh material={M.tile} castShadow>
      <boxGeometry args={[H.roofDepth, 0.2, H.roofLength]} />
    </mesh>
    <mesh position={[0, H.roofHeight * 0.42, 0]} material={M.tile}>
      <boxGeometry args={[H.roofDepth * 0.76, 0.18, H.roofLength * 0.76]} />
    </mesh>
    <mesh position={[0, H.roofHeight * 0.78, 0]} material={M.tile}>
      <boxGeometry args={[H.roofDepth * 0.48, 0.16, H.roofLength * 0.48]} />
    </mesh>
    <mesh position={[0, H.roofHeight, 0]} material={M.tileRidge}>
      <boxGeometry args={[0.42, 0.2, H.roofLength * 0.92]} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`hozomon-ridge-tip-${side}`} position={[0, H.roofHeight + 0.04, side * H.roofLength * 0.44]} material={M.tileRidge}>
      <boxGeometry args={[0.5, 0.14, 0.26]} />
    </mesh>)}
  </group>;
}

export default function TempleHozomon() {
  const signTexture = useTempleSignTexture(H.signText, H.storeyLength * 0.8);
  return <group position={[H.x, 0, H.z]} name="temple-hozomon">
    {[-1, 1].map((side) => <group key={`hozomon-pillar-${side}`} position={[0, 0, side * H.pillarZ]}>
      <mesh position={[0, H.baseHeight / 2, 0]} material={M.rim} castShadow>
        <cylinderGeometry args={[H.baseRadius, H.baseRadius * 1.12, H.baseHeight, 8]} />
      </mesh>
      <mesh position={[0, H.baseHeight + H.pillarHeight / 2, 0]} material={M.vermilion} castShadow>
        <cylinderGeometry args={[H.pillarRadius, H.pillarRadius * 1.06, H.pillarHeight, 10]} />
      </mesh>
      <mesh position={[0, H.baseHeight + H.pillarHeight + 0.1, 0]} material={M.vermilionDark}>
        <boxGeometry args={[0.72, 0.2, 0.72]} />
      </mesh>
    </group>)}
    {/* 下層門楣與虹梁：燈籠吊在門楣下緣 */}
    <mesh position={[0, H.lintelY, 0]} material={M.vermilion} castShadow>
      <boxGeometry args={[0.28, H.lintelHeight, H.pillarZ * 2 + 0.7]} />
    </mesh>
    <mesh position={[0, H.lowerRoofY - 0.2, 0]} material={M.vermilionDark} castShadow>
      <boxGeometry args={[0.36, 0.3, H.pillarZ * 2 + 0.9]} />
    </mesh>
    <HozomonLantern />
    <HozomonRoof y={H.lowerRoofY} />
    {/* 上層樓身：坐在下層屋頂上，外圈迴欄 */}
    <mesh position={[0, H.storeyY + H.storeyHeight / 2, 0]} material={M.plaster} castShadow>
      <boxGeometry args={[H.storeyDepth, H.storeyHeight, H.storeyLength]} />
    </mesh>
    {[-1, 1].map((side) => <mesh
      key={`hozomon-rail-${side}`}
      position={[0, H.storeyY + H.railHeight / 2, side * (H.storeyLength / 2 + 0.04)]}
      material={M.vermilion}
    >
      <boxGeometry args={[H.storeyDepth + 0.16, H.railHeight, 0.08]} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh
      key={`hozomon-rail-side-${side}`}
      position={[side * (H.storeyDepth / 2 + 0.04), H.storeyY + H.railHeight / 2, 0]}
      material={M.vermilion}
    >
      <boxGeometry args={[0.08, H.railHeight, H.storeyLength]} />
    </mesh>)}
    {/* 門牌：鎖在上層樓身朝參道的正面（-X 面），玩家從參道走來就讀得到 */}
    <mesh position={[-(H.storeyDepth / 2 + 0.02), H.storeyY + H.storeyHeight * 0.6, 0]}>
      <boxGeometry args={[0.06, 0.44, H.storeyLength * 0.8]} />
      {[0, 2, 3, 4, 5].map((face) => <primitive key={`hozomon-sign-${face}`} object={M.darkWood} attach={`material-${face}`} />)}
      <meshStandardMaterial
        attach="material-1"
        map={signTexture ?? undefined}
        color={signTexture ? "#ffffff" : M.darkWood.color}
        roughness={0.85}
      />
    </mesh>
    <HozomonRoof y={H.upperRoofY} />
    <pointLight position={[0, H.lanternTopY - 0.3, 0]} intensity={5} distance={9} decay={2} color="#ffb765" />
  </group>;
}
