"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Html } from "@react-three/drei";
import type { ShrineCultureItem } from "@/features/culture/types";
import { SHRINE_MATERIALS as M } from "../shrineSceneMaterials";
import { playIslandTap, playKarutaHit } from "@/utils/soundEffects";
import { CineCamera } from "./eggCamera";
import { DoneBadge, EggCanvas, EggLights, FloatingTag, Ground } from "./eggStage";
import { OmikujiTube } from "./models/props";
import { useI18n } from "@/i18n";

export default function ShakeOmikujiEgg({ shrine, finished, onFinish, onOpenOmikuji }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void; onOpenOmikuji?: () => void }) {
  const { t } = useI18n();
  // 不論網頁版或手機版，進入彩蛋一律先呈現完整籤筒；必須由玩家點擊或左右搖晃才會掉出木籤。
  const [phase, setPhase] = useState<"idle" | "shaking" | "dropped">("idle");
  const timers = useRef<number[]>([]);

  useEffect(() => () => {
    timers.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const shake = useCallback(() => {
    if (phase !== "idle") return;
    playIslandTap();
    navigator.vibrate?.([16, 40, 16]);
    setPhase("shaking");
    timers.current.push(window.setTimeout(() => {
      playKarutaHit(3);
      setPhase("dropped");
      onFinish();
    }, 1000));
  }, [onFinish, phase]);

  return <>
    <EggCanvas camera={{ position: [2.0, 2.4, 3.6], fov: 44 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[2.2, 2.6, 3.9]} to={[1.1, 1.8, 2.6]} lookAt={[0, 1.0, 0]} duration={1.9} />
      <Ground color="#b9a68a" />
      <mesh position={[0, 0.22, 0]} receiveShadow material={M.wood}>
        <boxGeometry args={[3.0, 0.24, 2.1]} />
      </mesh>
      <OmikujiTube phase={phase} onShake={shake} />
      <FloatingTag position={[1.5, 2.4, 0.2]}>浅草おみくじ</FloatingTag>
      {phase === "dropped" && <Html position={[1.55, 1.9, 0.55]} center distanceFactor={7} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <div className="shrine-egg3d-poem" lang="ja">人の和を<br />大切にすれば<br />道は開く</div>
      </Html>}
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? (finished ? t("彩蛋已完成，可再點擊或左右搖晃 3D 六角木籤筒回味一次") : t("點擊或左右搖晃 3D 六角木籤筒，搖晃後會掉出一支木籤")) : phase === "shaking" ? t("籤筒左右搖晃，木籤快要掉出來了…") : t("江戶風籤詩：人の和を大切にすれば道は開く")}</p>
      <div className="shrine-egg-hud-actions">
        {phase === "dropped"
          ? <DoneBadge>{t("木籤已掉出")}</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={shake} disabled={phase !== "idle"}>
            {phase === "idle" ? t("搖動六角籤筒") : t("籤筒搖晃中…")}
          </button>}
        {phase === "dropped" && onOpenOmikuji && <button type="button" className="shrine-ghost-button" onClick={onOpenOmikuji}>
          {t("打開御神籤所抽籤")}
        </button>}
      </div>
    </div>
  </>;
}
