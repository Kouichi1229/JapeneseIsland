"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CharacterAppearance } from "@/types";
import type { ShrineCultureItem } from "@/features/culture/types";
import { SHRINE_MATERIALS as M } from "../shrineSceneMaterials";
import { playDangoChime, playIslandTap, playSuzuBell } from "@/utils/soundEffects";
import { CineCamera } from "./eggCamera";
import { HitBox } from "./eggHitBox";
import { DoneBadge, EggCanvas, EggLights, FloatingTag, Ground } from "./eggStage";
import { ClimbingActor } from "./models/actors";
import { HangingEmaPlaque } from "./models/props";

export default function ClimbViewEgg({ shrine, appearance, finished, onFinish, onOpenEma }: { shrine: ShrineCultureItem; appearance: CharacterAppearance; finished: boolean; onFinish: () => void; onOpenEma?: () => void }) {
  const [phase, setPhase] = useState<"idle" | "climbing" | "view">(finished ? "view" : "idle");
  const [hung, setHung] = useState(finished);
  const [hanging, setHanging] = useState(false);
  const [hangKey, setHangKey] = useState(0);
  const pendingHang = useRef(false);
  const climbStarted = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => {
    timers.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const climb = useCallback(() => {
    if (climbStarted.current) return;
    climbStarted.current = true;
    playIslandTap();
    navigator.vibrate?.(12);
    setPhase("climbing");
    timers.current.push(window.setTimeout(() => {
      setPhase("view");
      playDangoChime();
    }, 2600));
  }, []);

  const stuntHang = useCallback(() => {
    if (hung || hanging) return;
    playSuzuBell();
    navigator.vibrate?.(20);
    setHanging(true);
    setHangKey((value) => value + 1);
    timers.current.push(window.setTimeout(() => {
      setHanging(false);
      setHung(true);
      playDangoChime();
      // 鶴岡八幡宮的彩蛋完成條件就是「掛上武士繪馬」，登階俯瞰只是前置演出。
      onFinish();
    }, 1150));
  }, [hanging, hung, onFinish]);

  // 玩家在登階前就點繪馬架時，先自動登階，抵達山頂再親手掛上繪馬。
  useEffect(() => {
    if (phase === "view" && pendingHang.current && !hung) {
      pendingHang.current = false;
      stuntHang();
    }
  }, [hung, phase, stuntHang]);

  const requestHang = useCallback(() => {
    if (hung || hanging) return;
    if (phase === "idle") {
      pendingHang.current = true;
      climb();
      return;
    }
    if (phase === "climbing") {
      pendingHang.current = true;
      return;
    }
    stuntHang();
  }, [climb, hanging, hung, phase, stuntHang]);

  return <>
    <EggCanvas camera={{ position: [0, 3.0, 7.4], fov: 46 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      {phase === "idle"
        ? <CineCamera from={[0, 3.4, 8.2]} to={[0, 2.6, 6.4]} lookAt={[0, 1.9, -2.4]} duration={1.8} />
        : <CineCamera key={phase} from={[0, 3.2, 7.4]} to={[0, 6.6, 12.4]} lookAt={[0, 1.9, -3.2]} duration={2.4} />}
      <Ground color="#e7e3d6" />
      {Array.from({ length: 12 }, (_, index) => <mesh key={`step-${index}`} position={[0, 0.09 + index * 0.16, 3.4 - index * 0.72]} receiveShadow material={index % 2 === 0 ? M.stone : M.whiteStone}>
        <boxGeometry args={[3.6, 0.18 + index * 0.02, 0.74]} />
      </mesh>)}
      <HitBox position={[0, 1.2, 0.4]} size={[3.9, 3.0, 8.2]} onClick={climb} />
      <ClimbingActor appearance={appearance} phase={phase} hanging={hanging} />
      <group position={[0, 2.1, -5.4]}>
        <mesh position={[0, 0.05, 0]} receiveShadow material={M.whiteStone}><boxGeometry args={[5.6, 0.12, 3.2]} /></mesh>
        <mesh position={[0, 0.7, -0.8]} castShadow material={M.vermilion}><boxGeometry args={[2.8, 1.2, 1.4]} /></mesh>
        <mesh position={[0, 1.44, -0.8]} castShadow material={M.roof}><boxGeometry args={[3.4, 0.26, 1.9]} /></mesh>
      </group>
      <group position={[0, 0.6, 6.6]}>
        <mesh position={[-1.1, 1.2, 0]} material={M.vermilion}><boxGeometry args={[0.15, 2.4, 0.15]} /></mesh>
        <mesh position={[1.1, 1.2, 0]} material={M.vermilion}><boxGeometry args={[0.15, 2.4, 0.15]} /></mesh>
        <mesh position={[0, 2.4, 0]} material={M.vermilion}><boxGeometry args={[2.8, 0.17, 0.2]} /></mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 9]} receiveShadow>
        <planeGeometry args={[4.4, 16]} />
        <meshStandardMaterial color="#d8d3c4" roughness={0.95} />
      </mesh>
      {Array.from({ length: 9 }, (_, index) => <mesh key={`city-${index}`} position={[-9 + (index % 3) * 3.4, 0.7 + (index % 2) * 0.4, -10 - Math.floor(index / 3) * 2.4]} material={M.whiteStone}>
        <boxGeometry args={[1.6, 1.4 + (index % 3) * 0.5, 1.4]} />
      </mesh>)}
      <group position={[3.3, 2.16, -3.4]}>
        <mesh position={[0, 0.7, 0]} material={M.wood}><boxGeometry args={[0.15, 1.4, 0.15]} /></mesh>
        <mesh position={[0.9, 0.7, 0]} material={M.wood}><boxGeometry args={[0.15, 1.4, 0.15]} /></mesh>
        <mesh position={[0.45, 1.35, 0]} material={M.lightWood}><boxGeometry args={[1.3, 0.12, 0.12]} /></mesh>
        {[0.16, 0.5, 0.84].map((x, index) => <mesh key={`ema-${x}`} position={[x, 1.12, 0.02]} visible={hung || index === 0} material={M.lightWood}>
          <boxGeometry args={[0.24, 0.18, 0.03]} />
        </mesh>)}
        {hung && <group position={[0.5, 1.12, 0.06]} rotation={[0, 0, 0.04]}>
          <mesh material={M.vermilion}><boxGeometry args={[0.3, 0.22, 0.035]} /></mesh>
          <mesh position={[0, 0.13, 0]} rotation={[0, 0, 0.3]} material={M.vermilion}><boxGeometry args={[0.26, 0.05, 0.03]} /></mesh>
          <mesh position={[0.09, 0.2, 0]} rotation={[0, 0, 0.9]} material={M.vermilion}><boxGeometry args={[0.2, 0.05, 0.03]} /></mesh>
        </group>}
        {hung && <FloatingTag position={[0.45, 1.95, 0]}>武士絵馬</FloatingTag>}
      </group>
      {/* 角色親手把武士繪馬從手中送上木架。 */}
      {hanging && <HangingEmaPlaque runKey={hangKey} from={[0.45, 3.05, -4.0]} to={[3.8, 3.28, -3.34]} />}
      {/* 山頂右側整片區域都可點擊掛繪馬；登階前點擊會自動先登階再掛繪馬。 */}
      <HitBox position={[3.0, 1.9, -3.4]} size={[5.0, 4.2, 4.2]} onClick={requestHang} />
      <FloatingTag position={[0, 4.6, -3]} tone="dark">大石段の眺め</FloatingTag>
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">
        {hung
          ? "武士繪馬在風中輕輕擺動，鎌倉參道一覽無遺"
          : hanging
            ? "武士繪馬正被雙手捧上木架…"
            : phase === "idle"
              ? "點擊 3D 大石段或繪馬架，角色會登上石階並親手掛上武士繪馬"
              : phase === "climbing"
                ? "角色正踩著石階往上走，鏡頭慢慢拉遠…"
                : "已登上大石段俯瞰鎌倉參道，現在可以掛上武士繪馬"}
      </p>
      <div className="shrine-egg-hud-actions">
        {hung
          ? <DoneBadge>武士繪馬已掛上</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={requestHang} disabled={hanging}>
            {hanging ? "繪馬掛上中…" : phase === "idle" ? "登上大石段並掛上繪馬" : phase === "climbing" ? "登階中，準備掛繪馬…" : "懸掛武士繪馬"}
          </button>}
        {hung && onOpenEma && <button type="button" className="shrine-ghost-button" onClick={onOpenEma}>前往繪馬掛所</button>}
      </div>
    </div>
  </>;
}
