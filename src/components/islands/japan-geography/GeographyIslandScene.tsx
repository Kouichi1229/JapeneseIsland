"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { MAP_DISCLAIMER_ZH } from "@/features/culture/constants";
import type { JapanRegionId, PrefectureId } from "@/features/culture/types";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { SceneResourceCleanup, guardWebGLContext } from "@/utils/threeResources";
import { usePageHidden } from "@/hooks/usePageVisibility";
import JapanMiniatureMap from "./JapanMiniatureMap";

export interface GeographyIslandSceneProps {
  focusRegion: JapanRegionId | null;
  selectedId: PrefectureId | null;
  onSelect: (id: PrefectureId | null) => void;
  mobile: boolean;
  /** 任一 2D Modal 開啟時停用 render loop，避免背景持續耗電。 */
  active: boolean;
}

/**
 * 地理島 3D 場景。
 *
 * 沿用主世界的 DPR／GL 降級策略與「2D Modal 開啟時 frameloop='never'」省電模式；
 * 場景本身只有一個 Canvas，不與其他全螢幕 Canvas 重疊。白天版地圖改用明亮日光，
 * 相機貼近海面俯視，讓粉彩列島與大頭針清楚可讀。
 */
export default function GeographyIslandScene({ focusRegion, selectedId, onSelect, mobile, active }: GeographyIslandSceneProps) {
  const pageHidden = usePageHidden();
  return <div className={`geo-scene ${mobile ? "is-mobile" : ""}`}>
    <Canvas
      frameloop={active && !pageHidden ? "always" : "never"}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      onCreated={guardWebGLContext}
      camera={{ position: mobile ? [0, 26, 24] : [0, 22, 22], fov: mobile ? 52 : 46 }}
    >
      <SceneResourceCleanup />
      <ambientLight intensity={0.62} />
      <hemisphereLight args={["#f4fcff", "#a9d6e6", 0.5]} />
      <directionalLight position={[16, 26, 12]} intensity={0.85} />
      <directionalLight position={[-14, 12, -10]} intensity={0.22} color="#dff1ff" />
      <JapanMiniatureMap
        focusRegion={focusRegion}
        selectedId={selectedId}
        onSelect={onSelect}
        mobile={mobile}
      />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={14}
        maxDistance={80}
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI / 2 - 0.06}
        target={[0, 0.4, 0]}
      />
    </Canvas>
    <p className="geo-scene-disclaimer">⚠️ {MAP_DISCLAIMER_ZH}：縣界、位置與離島取捨皆經簡化，不可作為行政界線或測量依據。</p>
  </div>;
}
