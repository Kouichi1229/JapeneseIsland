"use client";

import { useCallback, useRef, useState } from "react";
import type { CharacterAppearance } from "@/types";
import type { ShrineCultureItem } from "@/features/culture/types";
import { getSanpaiClapPlan } from "@/features/culture/shrine/sanpaiRhythm";
import { playKarutaMiss, playSuzuBell, playWoodClap } from "@/utils/soundEffects";
import { CineCamera } from "./eggCamera";
import { HitBox } from "./eggHitBox";
import { DoneBadge, EggCanvas, EggLights, FloatingTag, Ground } from "./eggStage";
import { RitualActor } from "./models/actors";
import { ShimenawaScene } from "./models/environment";
import { ClapSoundWaves } from "./models/props";

export default function FourClapEgg({ shrine, appearance, onFinish, onReset }: { shrine: ShrineCultureItem; appearance: CharacterAppearance; onFinish: () => void; onReset?: () => void }) {
  const plan = getSanpaiClapPlan(shrine.id);
  // 每次開啟都從第一拍開始，不繼承已完成的存檔進度，讓古禮可以完整重複體驗。
  const [claps, setClaps] = useState(0);
  const [bowed, setBowed] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [pulse, setPulse] = useState(0);
  const [bowPulse, setBowPulse] = useState(0);
  const lastRef = useRef(0);
  const clapsDone = claps >= plan.clapCount;
  const done = clapsDone && bowed;

  const clap = useCallback(() => {
    if (clapsDone) return;
    const now = performance.now();
    const gap = lastRef.current > 0 ? now - lastRef.current : Number.POSITIVE_INFINITY;
    if (gap < plan.minGapMs) {
      playKarutaMiss();
      setHint("古礼一拍一拍要清楚，再慢一點。");
      return;
    }
    lastRef.current = now;
    // 每一拍都是獨立的清脆木質拍手聲，音量隨拍數微微加大。
    playWoodClap(1 + claps * 0.12);
    navigator.vibrate?.(20);
    setPulse((value) => value + 1);
    const next = claps + 1;
    setClaps(next);
    setHint(next >= plan.clapCount ? "四拍手完成，請深深一鞠躬。" : null);
  }, [claps, clapsDone, plan.clapCount, plan.minGapMs]);

  const bow = useCallback(() => {
    if (!clapsDone || bowed) return;
    setBowed(true);
    setBowPulse((value) => value + 1);
    playSuzuBell();
    navigator.vibrate?.(30);
    setHint(null);
    onFinish();
  }, [bowed, clapsDone, onFinish]);

  const advance = clapsDone ? bow : clap;

  const reset = () => {
    setClaps(0);
    setBowed(false);
    setHint(null);
    lastRef.current = 0;
    onReset?.();
  };

  return <>
    <EggCanvas camera={{ position: [0, 1.7, 6.6], fov: 50 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      <CineCamera from={[0, 1.95, 7.8]} to={[0, 1.65, 6.2]} lookAt={[0, 1.35, 0.6]} duration={2.4} drift={0.05} />
      <Ground color="#cbbfa4" />
      <ShimenawaScene />
      <RitualActor appearance={appearance} claps={claps} total={plan.clapCount} pulse={pulse} bowPulse={bowPulse} bowed={bowed} />
      <ClapSoundWaves pulse={pulse} claps={claps} total={plan.clapCount} />
      {/* 拍手祈福區：整片畫面都可點，不再因為只點到空地而毫無反應。 */}
      <mesh position={[0, 0.02, 1.75]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.15, 32]} />
        <meshStandardMaterial color={claps > 0 ? "#f0dcae" : "#e4cf9f"} roughness={0.95} />
      </mesh>
      <HitBox position={[0, 1.5, 3.4]} size={[18, 12, 0.3]} onClick={advance} />
      {/* 文字牌移到畫面上緣，主體與音波光環完全露出。 */}
      <FloatingTag position={[0, 3.7, 0]} tone="dark">二拝四拍手一拝</FloatingTag>
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-chant" lang="ja">{plan.chantJa}</p>
      <p className="shrine-egg-hud-hint">
        {done
          ? "四拍手與一鞠躬已完成，可再次體驗出雲古禮。"
          : clapsDone
            ? "四拍手完成！點擊 3D 拜殿前任何位置（或下方按鈕），深深一鞠躬"
            : "點擊 3D 拜殿前任何位置（或下方按鈕），依古禮完成四次清楚的拍手"}
      </p>
      <div className="shrine-egg-dots" aria-label={`拍手進度 ${claps} / ${plan.clapCount}${bowed ? "，已完成一鞠躬" : ""}`}>
        {Array.from({ length: plan.clapCount }, (_, index) => <span key={`clap-dot-${index}`} className={index < claps ? "is-hit" : ""} />)}
        <span className={`shrine-egg-bow-dot ${bowed ? "is-hit" : ""}`}>礼</span>
      </div>
      <div className="shrine-egg-hud-actions">
        {done
          ? <>
            <DoneBadge>四拍手完成・一鞠躬</DoneBadge>
            <button type="button" className="shrine-ghost-button" onClick={reset}>再次體驗古禮</button>
          </>
          : clapsDone
            ? <button type="button" className="shrine-primary-button" onClick={bow}>
              深深一鞠躬
            </button>
            : <button type="button" className="shrine-primary-button" onClick={clap}>
              第 {claps + 1} 次拍手
            </button>}
      </div>
      {hint && <p className="shrine-egg-hint" role="status">{hint}</p>}
    </div>
  </>;
}
