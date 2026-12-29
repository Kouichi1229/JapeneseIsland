"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ShrineCultureItem } from "@/features/culture/types";
import { SHRINE_MATERIALS as M } from "../shrineSceneMaterials";
import { playDangoChime, playWaterPour } from "@/utils/soundEffects";
import { CineCamera } from "./eggCamera";
import { DoneBadge, EggCanvas, EggLights, FloatingTag, Ground, Ripple } from "./eggStage";
import { WashiPaper } from "./models/props";
import { useI18n } from "@/i18n";

export default function WaterFortuneEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<"idle" | "soaking" | "revealed">(finished ? "revealed" : "idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const soak = useCallback(() => {
    if (phase !== "idle") return;
    playWaterPour();
    navigator.vibrate?.(16);
    setPhase("soaking");
    timerRef.current = window.setTimeout(() => {
      setPhase("revealed");
      playDangoChime();
      onFinish();
    }, 1700);
  }, [onFinish, phase]);

  return <>
    <EggCanvas camera={{ position: [0, 4.4, 4.2], fov: 46 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[0, 5.2, 4.6]} to={[0, 3.1, 2.9]} lookAt={[0, 0.3, 0.2]} duration={2.0} />
      <Ground color="#9fae94" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[8.4, 5.2]} />
        <meshStandardMaterial color="#79b6c9" roughness={0.25} metalness={0.1} transparent opacity={0.92} />
      </mesh>
      {[-3.4, 3.4].map((x) => <mesh key={`bank-${x}`} position={[x, 0.1, 0]} castShadow material={M.stone}>
        <boxGeometry args={[1.2, 0.2, 5.2]} />
      </mesh>)}
      {[0, 1, 2].map((index) => <Ripple key={`ripple-${index}`} active={phase !== "idle"} delay={index * 0.34} y={0.05} />)}
      <WashiPaper phase={phase} onSoak={soak} />
      <group position={[0, 0.55, -1.9]}>
        <mesh castShadow material={M.wood}><boxGeometry args={[2.6, 0.12, 0.8]} /></mesh>
        <mesh position={[-1.1, -0.2, 0]} material={M.darkWood}><boxGeometry args={[0.12, 0.5, 0.12]} /></mesh>
        <mesh position={[1.1, -0.2, 0]} material={M.darkWood}><boxGeometry args={[0.12, 0.5, 0.12]} /></mesh>
      </group>
      <FloatingTag position={[1.8, 1.9, 0.2]}>御手洗川・水みくじ</FloatingTag>
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? t("點擊漂浮在水面的空白和紙，讓御手洗川的清水浮現運勢") : phase === "soaking" ? t("和紙沉入水面，字跡正一筆一筆浮現…") : t("水面浮現「大吉・縁結び」")}</p>
      <div className="shrine-egg-hud-actions">
        {phase === "revealed"
          ? <DoneBadge>{t("運勢已浮現・大吉")}</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={soak} disabled={phase !== "idle"}>
            {phase === "idle" ? t("把和紙浸入御手洗川") : t("字跡浮現中…")}
          </button>}
      </div>
    </div>
  </>;
}
