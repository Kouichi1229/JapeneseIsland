"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ShrineCultureItem } from "@/features/culture/types";
import { SHRINE_MATERIALS as M } from "../shrineSceneMaterials";
import { playDangoChime, playSuzuBell, playUiClick, playWindChime } from "@/utils/soundEffects";
import { CineCamera } from "./eggCamera";
import { HitBox } from "./eggHitBox";
import { DoneBadge, EggCanvas, EggLights, FloatingTag, Ground } from "./eggStage";
import { FallingPetals, KawazuCherry } from "./models/environment";
import { Ribbon } from "./models/props";

export default function TieRibbonEgg({ shrine, finished, onFinish }: { shrine: ShrineCultureItem; finished: boolean; onFinish: () => void }) {
  const [color, setColor] = useState<"sakura" | "rose" | "peach">("sakura");
  const [tied, setTied] = useState(finished);
  const [tying, setTying] = useState(false);
  const [burst, setBurst] = useState(0);
  const [pulse, setPulse] = useState(0);
  const timerRef = useRef<number | null>(null);
  const palette = { sakura: "#ff5f9e", rose: "#d9648a", peach: "#ffb0c8" } as const;

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const tie = useCallback(() => {
    if (tied || tying) return;
    playWindChime();
    playSuzuBell();
    navigator.vibrate?.([18, 40, 18]);
    setTying(true);
    setBurst((value) => value + 1);
    setPulse((value) => value + 1);
    timerRef.current = window.setTimeout(() => {
      setTying(false);
      setTied(true);
      playDangoChime();
      onFinish();
    }, 1400);
  }, [finished, onFinish, tied, tying]);

  return <>
    <EggCanvas camera={{ position: [0, 2.8, 8.0], fov: 48 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      {/* 鏡頭拉遠的全景取景：整排滿開河津櫻、木欄杆與飄落花瓣同時入鏡。 */}
      <CineCamera from={[0, 3.5, 10.2]} to={[0, 2.75, 8.0]} lookAt={[0, 1.5, -0.8]} duration={2.2} />
      <Ground color="#e9cfd8" />
      <KawazuCherry position={[-3.6, 0, -3.0]} scale={1.15} phase={0.4} />
      <KawazuCherry position={[0, 0, -3.9]} scale={1.25} phase={1.6} />
      <KawazuCherry position={[3.6, 0, -3.0]} scale={1.1} phase={2.7} />
      <KawazuCherry position={[-5.2, 0, -1.4]} scale={0.95} phase={1.1} />
      <KawazuCherry position={[5.2, 0, -1.4]} scale={0.95} phase={3.2} />
      <FallingPetals burst={burst} />
      {[-2.2, 2.2].map((x) => <mesh key={`post-${x}`} position={[x, 0.85, 0]} castShadow material={M.wood}>
        <boxGeometry args={[0.17, 1.7, 0.17]} />
      </mesh>)}
      <mesh position={[0, 1.46, 0]} castShadow material={M.lightWood}>
        <boxGeometry args={[4.7, 0.15, 0.19]} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow material={M.lightWood}>
        <boxGeometry args={[4.5, 0.11, 0.15]} />
      </mesh>
      {Array.from({ length: 11 }, (_, index) => <mesh key={`slat-${index}`} position={[-2.0 + index * 0.4, 0.76, -0.01]} material={M.lightWood}>
        <boxGeometry args={[0.075, 1.36, 0.09]} />
      </mesh>)}
      <HitBox position={[0, 1.25, 0]} size={[5.2, 2.2, 1.3]} onClick={tie}>
        <Ribbon x={-0.85} color={palette[color]} phase={0} visible={tied || tying} pulse={pulse} />
        <Ribbon x={0.85} color={palette[color]} phase={1.4} visible={tied || tying} pulse={pulse} />
      </HitBox>
      {/* 文字牌移到畫面上緣外側，完整露出中央的欄杆與蝴蝶結。 */}
      <FloatingTag position={[0, 3.15, 0]}>えんむすび花帯</FloatingTag>
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{tied ? "粉紅花帶在河津櫻花瓣間繫成蝴蝶結，隨風輕輕擺動" : tying ? "花帶正繞過木欄杆，慢慢繫成蝴蝶結…" : "點擊 3D 木欄杆或下方按鈕，親手繫上結緣花帶"}</p>
      {!tied && <div className="shrine-egg-swatches" role="group" aria-label="花帶顏色">
        {(Object.keys(palette) as Array<keyof typeof palette>).map((key) => <button
          key={key}
          type="button"
          className={`shrine-egg-swatch ${color === key ? "is-active" : ""}`}
          style={{ background: palette[key] }}
          aria-label={`花帶顏色 ${key}`}
          onClick={() => { setColor(key); playUiClick(); }}
        />)}
      </div>}
      <div className="shrine-egg-hud-actions">
        {tied
          ? <DoneBadge>結緣花帶已繫上</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={tie} disabled={tying}>
            {tying ? "花帶繫上中…" : "繫上結緣花帶"}
          </button>}
      </div>
    </div>
  </>;
}
