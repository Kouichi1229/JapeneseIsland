"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { CharacterAppearance } from "@/types";
import type { ShrineCultureItem } from "@/features/culture/types";
import CharacterModel from "@/components/world/CharacterModel";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import { SHRINE_MATERIALS as M } from "../shrineSceneMaterials";
import { playCameraShutter, playDangoChime, playUiClick } from "@/utils/soundEffects";
import { PlaceCamera } from "./eggCamera";
import { CaptureBridge, DoneBadge, EggCanvas, EggLights, FloatingTag } from "./eggStage";
import { downloadPhoto } from "./photoCapture";

export default function PhotoSpotEgg({ shrine, appearance, finished, onFinish }: { shrine: ShrineCultureItem; appearance: CharacterAppearance; finished: boolean; onFinish: () => void }) {
  const [phase, setPhase] = useState<"idle" | "flash" | "captured">(finished ? "captured" : "idle");
  const [shots, setShots] = useState(finished ? 1 : 0);
  const [photo, setPhoto] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const mobile = useMobileViewport();
  const timerRef = useRef<number[]>([]);
  const captureRef = useRef<{ gl: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera } | null>(null);
  const stateRef = useRef({ moving: false });

  useEffect(() => () => {
    timerRef.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const handleCaptureReady = useCallback((context: { gl: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera }) => {
    captureRef.current = context;
  }, []);

  const snapshot = useCallback(() => {
    const context = captureRef.current;
    if (!context) return null;
    try {
      // preserveDrawingBuffer 只在下一帧前有效，先同步重繪再擷取。
      context.gl.render(context.scene, context.camera);
      return context.gl.domElement.toDataURL("image/png");
    } catch {
      return null;
    }
  }, []);

  const shoot = useCallback(() => {
    if (phase !== "idle") return;
    // 在觸控手勢內解鎖音訊並播放合成快門聲，手機版才不會無聲。
    playCameraShutter();
    navigator.vibrate?.(18);
    setFlashKey((value) => value + 1);
    setPhase("flash");
    timerRef.current.push(window.setTimeout(() => {
      const dataUrl = snapshot();
      setPhase("captured");
      setShots((value) => value + 1);
      playDangoChime();
      if (dataUrl) {
        setPhoto(dataUrl);
        downloadPhoto(dataUrl);
        if (mobile) setPreviewOpen(true);
      }
      onFinish();
    }, 240));
  }, [mobile, onFinish, phase, snapshot]);

  const retake = useCallback(() => {
    playUiClick();
    setPreviewOpen(false);
    setPhase("idle");
  }, []);

  const sharePhoto = useCallback(async () => {
    if (!photo) return;
    try {
      const response = await fetch(photo);
      const blob = await response.blob();
      const file = new File([blob], "itsukushima-goshuin-photo.png", { type: "image/png" });
      const data: ShareData = { files: [file], title: "嚴島神社・海上大鳥居紀念照" };
      if (navigator.canShare?.(data)) await navigator.share(data);
      else downloadPhoto(photo);
    } catch {
      downloadPhoto(photo);
    }
  }, [photo]);

  return <>
    <EggCanvas camera={{ position: [3.6, 2.2, 6.4], fov: 46 }} capture>
      <CaptureBridge onReady={handleCaptureReady} />
      <color attach="background" args={["#f6c08a"]} />
      <EggLights />
      {/* 進入拍照模式直接切換到平舞台取景位，不強制自動運鏡；玩家可自由拖曳 360° 與縮放。 */}
      <PlaceCamera position={[3.6, 2.2, 6.4]} lookAt={[0, 1.7, -1.4]} />
      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.09}
        minDistance={3.4}
        maxDistance={16}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI * 0.52}
        target={[0, 1.7, -1.4]}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[44, 44]} />
        <meshStandardMaterial color="#4a7f9c" roughness={0.18} metalness={0.15} transparent opacity={0.96} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 2.6]} receiveShadow material={M.lightWood}>
        <planeGeometry args={[6.0, 4.6]} />
      </mesh>
      {[0, 1, 2].map((index) => <mesh key={`wave-${index}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} scale={[1 + index * 0.4, 1 + index * 0.4, 1]}>
        <ringGeometry args={[5.6, 5.7, 48]} />
        <meshBasicMaterial color="#9fd3e3" transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>)}
      <group position={[0, 0.4, -4.2]}>
        <mesh position={[-1.9, 2.0, 0]} castShadow material={M.vermilion}><boxGeometry args={[0.34, 4.0, 0.34]} /></mesh>
        <mesh position={[1.9, 2.0, 0]} castShadow material={M.vermilion}><boxGeometry args={[0.34, 4.0, 0.34]} /></mesh>
        <mesh position={[0, 4.05, 0]} castShadow material={M.vermilion}><boxGeometry args={[5.2, 0.34, 0.6]} /></mesh>
        <mesh position={[0, 3.55, 0]} material={M.vermilionDark}><boxGeometry args={[4.6, 0.24, 0.42]} /></mesh>
        <mesh position={[0, 3.0, 0.04]} material={M.gold}><boxGeometry args={[0.5, 1.0, 0.08]} /></mesh>
      </group>
      <group position={[0.5, 0.24, 1.6]}>
        <CharacterModel appearance={appearance} stateRef={stateRef} pose="peace" showPet={false} scale={1.15} />
      </group>
      <mesh position={[4.6, 5.6, -8]}>
        <sphereGeometry args={[1.4, 24, 18]} />
        <meshBasicMaterial color="#ffe1a6" toneMapped={false} />
      </mesh>
      <mesh position={[4.6, 5.6, -8]}>
        <sphereGeometry args={[2.6, 24, 18]} />
        <meshBasicMaterial color="#ffcf8a" transparent opacity={0.28} toneMapped={false} />
      </mesh>
      <FloatingTag position={[0, 5.6, -3.4]} tone="dark">海上大鳥居の記念撮影</FloatingTag>
    </EggCanvas>
    <div className="shrine-egg-hud">
      <p className="shrine-egg-hud-hint">{phase === "idle" ? "拖曳畫面 360° 自由取景、雙指縮放，把角色與海上大鳥居一起收進鏡頭" : phase === "flash" ? "喀嚓！" : `第 ${shots} 張海上大鳥居紀念照已收藏，可再換個角度重拍`}</p>
      <div className="shrine-egg-hud-actions">
        {phase === "captured"
          ? <DoneBadge>紀念照已收藏</DoneBadge>
          : <button type="button" className="shrine-primary-button" onClick={shoot} disabled={phase === "flash"}>
            {phase === "flash" ? "喀嚓！" : "按下快門"}
          </button>}
        {phase === "captured" && <button type="button" className="shrine-ghost-button" onClick={retake}>再次拍攝</button>}
        {photo && <button type="button" className="shrine-ghost-button" onClick={() => setPreviewOpen(true)}>檢視照片</button>}
      </div>
      {photo && <a className="shrine-egg-photo-download" href={photo} download="itsukushima-goshuin-photo.png">下載 PNG 紀念照</a>}
    </div>
    {phase === "flash" && <div key={`photo-flash-${flashKey}`} className="shrine-photo-flash" aria-hidden="true" />}
    {photo && previewOpen && <div className="shrine-photo-preview" role="dialog" aria-modal="true" aria-label="海上大鳥居紀念照預覽" onClick={() => setPreviewOpen(false)}>
      <figure className="shrine-photo-preview-card" onClick={(event) => event.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="嚴島神社海上大鳥居紀念照" />
        <figcaption>
          <strong>海上大鳥居紀念照</strong>
          <small>{mobile ? "長按圖片即可存進手機相簿" : "已自動下載 itsukushima-goshuin-photo.png"}</small>
        </figcaption>
        <div className="shrine-photo-preview-actions">
          <a href={photo} download="itsukushima-goshuin-photo.png">下載 PNG</a>
          <button type="button" onClick={sharePhoto}>分享照片</button>
          <button type="button" onClick={() => setPreviewOpen(false)}>關閉</button>
        </div>
      </figure>
    </div>}
  </>;
}
