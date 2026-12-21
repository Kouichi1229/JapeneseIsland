"use client";

import * as THREE from "three";

import { useCallback, useState } from "react";
import type { CharacterAppearance } from "@/types";
import type { ShrineCultureItem } from "@/features/culture/types";
import { GameIcon } from "@/components/ui/GameIcons";
import { SHRINE_MATERIALS as M } from "../shrineSceneMaterials";
import { playForestBirds, playGravelCrunch, playTempleBell } from "@/utils/soundEffects";
import { CineCamera } from "./eggCamera";
import { HitBox } from "./eggHitBox";
import { EggCanvas, EggLights, FloatingTag, Ripple } from "./eggStage";
import { QuietActor } from "./models/actors";
import { FallingLeaves, ShrineCurtain, SwayingCedar } from "./models/environment";

export default function GravelListenEgg({ shrine, appearance, finished, onFinish }: { shrine: ShrineCultureItem; appearance: CharacterAppearance; finished: boolean; onFinish: () => void }) {
  const [listened, setListened] = useState<Record<string, boolean>>(finished
    ? { gravel: true, birds: true, quiet: true }
    : {});
  const [pulses, setPulses] = useState({ gravel: 0, birds: 0, quiet: 0 });
  const done = Object.keys(listened).length >= 3;

  const listen = useCallback((key: "gravel" | "birds" | "quiet") => {
    if (key === "gravel") playGravelCrunch();
    if (key === "birds") playForestBirds();
    if (key === "quiet") playTempleBell();
    navigator.vibrate?.(14);
    setPulses((value) => ({ ...value, [key]: value[key] + 1 }));
    setListened((value) => {
      const next = { ...value, [key]: true };
      if (Object.keys(next).length >= 3 && !finished) onFinish();
      return next;
    });
  }, [finished, onFinish]);

  return <>
    <EggCanvas camera={{ position: [0, 2.6, 7.6], fov: 50 }}>
      <color attach="background" args={[shrine.scene.skyTint]} />
      <EggLights />
      {/* 鏡頭略為仰角：前景玉砂利、右側古杉與後方正宮同時入鏡，三處都能直接點中。 */}
      <CineCamera from={[0, 3.2, 8.4]} to={[0, 2.6, 7.6]} lookAt={[0, 1.5, -3]} duration={2.6} drift={0.06} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[8.5, 26]} />
        <meshStandardMaterial color="#f6f4ea" roughness={0.98} />
      </mesh>
      {Array.from({ length: 44 }, (_, index) => <mesh key={`gravel-${index}`} position={[Math.sin(index * 2.4) * 3.0, 0.04, 6.4 - (index % 22) * 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.09 + (index % 3) * 0.03, 6]} />
        <meshStandardMaterial color={index % 2 === 0 ? "#dedacb" : "#cfcaba"} roughness={1} />
      </mesh>)}
      <HitBox position={[-2.7, 0.35, -0.6]} size={[2.4, 1.1, 4.2]} onClick={() => listen("gravel")}>
        {[-0.6, 0, 0.6].map((z, index) => <mesh key={`stone-${z}`} position={[0, 0.12 + index * 0.03, z]} castShadow material={M.stone}>
          <dodecahedronGeometry args={[0.32 - index * 0.04, 0]} />
        </mesh>)}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[0.72, 0.84, 32]} />
          <meshBasicMaterial color={listened.gravel ? "#8fcf9f" : "#ffd873"} transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        {/* 白石子泛起白色微光漣漪：每次踩踏都重新啟動三圈錯開的光環。 */}
        {[0, 0.28, 0.56].map((delay, index) => <Ripple
          key={`gravel-ripple-${pulses.gravel}-${index}`}
          active={pulses.gravel > 0}
          delay={delay}
          color="#ffffff"
          y={0.07}
          maxScale={1.9}
        />)}
        <FloatingTag position={[0, 1.15, 0]}>玉砂利</FloatingTag>
      </HitBox>
      <HitBox position={[3.0, 1.1, -2.0]} size={[2.2, 2.4, 2.2]} onClick={() => listen("birds")}>
        <SwayingCedar pulse={pulses.birds} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[0.8, 0.92, 32]} />
          <meshBasicMaterial color={listened.birds ? "#8fcf9f" : "#ffd873"} transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <FloatingTag position={[0, 2.5, 0]}>杉林の鳥</FloatingTag>
      </HitBox>
      {/* 靜心一禮的綠色落葉粒子，只在杉林鳥鳴時飄落。 */}
      <FallingLeaves pulse={pulses.birds} position={[3.0, 2.9, -2.0]} />
      <HitBox position={[0, 1.4, -6.2]} size={[5.6, 3.4, 3.4]} onClick={() => listen("quiet")}>
        <mesh position={[0, 1.3, 0]} castShadow material={M.unpaintedWood}><boxGeometry args={[5.4, 2.6, 3.2]} /></mesh>
        <mesh position={[0, 2.85, 0]} castShadow material={M.thatch}><boxGeometry args={[6.6, 0.4, 4.2]} /></mesh>
        <mesh position={[0, 1.55, 1.65]} material={M.white}><boxGeometry args={[3.2, 1.2, 0.06]} /></mesh>
        <ShrineCurtain pulse={pulses.quiet} />
        <mesh position={[0, 2.15, 1.7]} material={M.gold}><torusGeometry args={[0.17, 0.05, 8, 16]} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 1.9]}>
          <ringGeometry args={[0.85, 0.97, 32]} />
          <meshBasicMaterial color={listened.quiet ? "#8fcf9f" : "#ffd873"} transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <FloatingTag position={[0, 3.7, 1.6]}>神明造の正宮</FloatingTag>
      </HitBox>
      {/* 靜心一禮：角色在正宮前鞠躬。 */}
      <QuietActor appearance={appearance} pulse={pulses.quiet} />
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{done ? "三種聲音都聽完了，心也安靜下來。" : "點擊 3D 玉砂利、古杉與正宮，依序體驗三種境內聲音"}</p>
      <ul className="shrine-egg-listen">
        {[
          { key: "gravel" as const, label: "踩踏玉砂利", description: "沙沙作響的白石腳步聲" },
          { key: "birds" as const, label: "聆聽杉林鳥鳴", description: "古杉林間短促的鳥啼" },
          { key: "quiet" as const, label: "靜心一禮", description: "把呼吸放慢，聽風穿過樹梢" },
        ].map((item) => <li key={item.key}>
          <button type="button" className={`shrine-egg-listen-button ${listened[item.key] ? "is-done" : ""}`} onClick={() => listen(item.key)}>
            <span>
              <strong>{listened[item.key] && <GameIcon name="check" size={12} />}{item.label}</strong>
              <small>{item.description}</small>
            </span>
          </button>
        </li>)}
      </ul>
    </div>
  </>;
}
