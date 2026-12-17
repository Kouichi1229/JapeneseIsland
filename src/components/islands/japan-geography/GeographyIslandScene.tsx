"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { MAP_DISCLAIMER_ZH } from "@/features/culture/constants";
import type { JapanRegionId, PrefectureId } from "@/features/culture/types";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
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
 * 場景本身只有一個 Canvas，不與其他全螢幕 Canvas 重疊。
 */
export default function GeographyIslandScene({ focusRegion, selectedId, onSelect, mobile, active }: GeographyIslandSceneProps) {
  return <div className={`geo-scene ${mobile ? "is-mobile" : ""}`}>
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      camera={{ position: mobile ? [0, 15, 37] : [0, 13, 31], fov: mobile ? 52 : 46 }}
    >
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#dff8ff", "#1a2b3a", 0.55]} />
      <directionalLight position={[12, 26, 8]} intensity={0.75} />
      <pointLight position={[0, 7.5, 0]} intensity={1} distance={38} color="#67e8f9" />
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
        minDistance={16}
        maxDistance={80}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2 + 0.18}
        target={[0, 4.7, 0]}
      />
    </Canvas>
    <p className="geo-scene-disclaimer">⚠️ {MAP_DISCLAIMER_ZH}：縣界、位置與離島取捨皆經簡化，不可作為行政界線或測量依據。</p>
  </div>;
}
