"use client";

/**
 * 古剎・除夜鐘島的 3D 內容：光源、島台、五大地標、感應圈與 Q 版玩家。
 *
 * 場景本身只負責畫面；步行、走面與碰撞在 `useTempleWalker`，
 * 參拜規則在 `features/culture/temple/engine`。
 */
import type { MutableRefObject } from "react";
import type { CharacterAppearance } from "@/types";
import type { TempleStepId } from "@/data/culture/templePilgrimage";
import type { TempleGestureCue } from "@/features/culture/temple/hooks/useTempleWorship";
import { templeGestureShot } from "@/features/culture/temple/engine/templeGestureCamera";
import { templeResidentNpcCircles } from "@/features/culture/temple/engine/templeResidentNpcs";
import { ShrineActor } from "@/components/islands/shrine-goshuin/scenes/islandActors";
import TempleIslandScene from "../scene/TempleIslandScene";
import TempleCameraRig from "./templeCameraRig";
import { useTempleWalker } from "./useTempleWalker";

/** 冬日晴空的淡青天色：與古剎黑瓦、朱紅山門形成冷暖對比。 */
const TEMPLE_SKY = "#cfe4ee";

export default function TempleJoyaSceneContents({
  mobile,
  appearance,
  completedSteps,
  teleport,
  gestureStep,
  onReachStep,
  onArriveStep,
  onSelectStep,
  virtualMoveRef,
  strikeToken,
  gesture,
  gestureFocus,
  templeName,
  templeId,
}: {
  mobile: boolean;
  appearance: CharacterAppearance;
  completedSteps: readonly TempleStepId[];
  teleport: { step: TempleStepId; key: number } | null;
  /** 目前參拜的站別：演出禮儀動作時用它挑該站的特寫機位。 */
  gestureStep?: TempleStepId;
  onReachStep: (stepId: TempleStepId) => void;
  /** 沿參道走到定點後回報（頁面此時才彈出該站視窗）。 */
  onArriveStep?: (stepId: TempleStepId) => void;
  onSelectStep?: (stepId: TempleStepId) => void;
  virtualMoveRef?: MutableRefObject<{ x: number; y: number }>;
  strikeToken: number;
  gesture: TempleGestureCue | null;
  /** 禮儀動作特寫中：鏡頭拉近到該站的開闊無遮擋機位。 */
  gestureFocus: boolean;
  templeName: string;
  /** 目前參拜的古剎 ID：大本堂前的專屬地標隨圖鑑切換。 */
  templeId?: string;
}) {
  // 特寫機位與角色站位都取自同一份機位表，構圖與遮擋稽核共用同一筆資料。
  const shot = gestureFocus && gestureStep ? templeGestureShot(gestureStep) : null;
  const { actor, moving, direction } = useTempleWalker({
    teleport,
    poseShot: shot,
    onReachStep,
    onArriveStep,
    virtualMoveRef,
    // 四大古剎共用同一座島台：換古剎即把角色放回入口山門起點。
    resetKey: templeId,
    npcCircles: templeResidentNpcCircles(),
  });

  return <>
    <color attach="background" args={[TEMPLE_SKY]} />
    <fog attach="fog" args={[TEMPLE_SKY, 46, 104]} />
    <TempleCameraRig actor={actor} facing={direction} mobile={mobile} focus={gestureFocus} shot={shot} resetKey={templeId} />
    <ambientLight intensity={0.64} />
    <hemisphereLight args={["#eef6ff", "#b9c2a4", 0.72]} />
    <directionalLight position={[26, 22, 16]} intensity={1.05} color="#fff4dd" castShadow />
    <directionalLight position={[10, 14, -18]} intensity={0.32} color="#ffd9b0" />
    <pointLight position={[19.5, 3.4, 5]} intensity={16} distance={15} decay={2} color="#ffb765" />
    <pointLight position={[28, 2.6, 1.2]} intensity={10} distance={12} decay={2} color="#ffcf9a" />
    <TempleIslandScene
      strikeToken={strikeToken}
      completedSteps={completedSteps}
      onSelectStep={onSelectStep}
      templeName={templeName}
      templeId={templeId}
    />
    <ShrineActor actor={actor} moving={moving} direction={direction} appearance={appearance} gesture={gesture} />
  </>;
}
