"use client";

/**
 * 古剎・除夜鐘島的 3D 舞台（同一頁只掛一顆 Canvas）。
 *
 * 依 AGENTS.md 的共用 Canvas 規範走 `IslandCanvas`：彈窗開啟或分頁隱藏時
 * 由 `paused` 停掉 render loop，手機端 dpr／反鋸齒由 profile 決定。
 */
import type { MutableRefObject } from "react";
import IslandCanvas from "@/components/world/shared/IslandCanvas";
import SceneLoadingOverlay from "@/components/world/SceneLoadingOverlay";
import type { CharacterAppearance } from "@/types";
import type { TempleStepId } from "@/data/culture/templePilgrimage";
import type { TempleGestureCue } from "@/features/culture/temple/hooks/useTempleWorship";
import { templeCopy } from "@/data/culture/templeIslandCopy";
import { useI18n } from "@/i18n";
import TempleJoyaSceneContents from "./scenes/TempleJoyaSceneContents";

export default function TempleJoyaScene({
  mobile,
  active,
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
  /** 任一 2D Modal 開啟時停用 render loop，避免背景持續耗電。 */
  active: boolean;
  appearance: CharacterAppearance;
  completedSteps: readonly TempleStepId[];
  teleport: { step: TempleStepId; key: number } | null;
  /** 目前參拜的站別：演出禮儀動作時挑該站的特寫機位。 */
  gestureStep?: TempleStepId;
  onReachStep: (stepId: TempleStepId) => void;
  /** 沿參道走到定點後回報：頁面此時才彈出該站視窗。 */
  onArriveStep?: (stepId: TempleStepId) => void;
  /** 點 3D 感應圈時把角色帶到該地標前（不會直接完成步驟）。 */
  onSelectStep?: (stepId: TempleStepId) => void;
  virtualMoveRef?: MutableRefObject<{ x: number; y: number }>;
  strikeToken: number;
  gesture: TempleGestureCue | null;
  /** 禮儀動作特寫中：步驟彈窗收合、鏡頭拉近（場景繼續渲染）。 */
  gestureFocus: boolean;
  templeName: string;
  /** 目前參拜的古剎 ID：3D 主地標隨四大古剎圖鑑切換。 */
  templeId?: string;
}) {
  const { locale } = useI18n();
  const copy = templeCopy(locale);
  const camera = {
    position: (mobile ? [20, 18, 40] : [20, 15, 35]) as [number, number, number],
    fov: mobile ? 58 : 50,
  };

  return <div className={`shrine-scene temple-joya-scene ${mobile ? "is-mobile" : ""}`}>
    <IslandCanvas profile="standard" mobile={mobile} paused={!active} camera={camera}>
      <TempleJoyaSceneContents
        mobile={mobile}
        appearance={appearance}
        completedSteps={completedSteps}
        teleport={teleport}
        gestureStep={gestureStep}
        onReachStep={onReachStep}
        onArriveStep={onArriveStep}
        onSelectStep={onSelectStep}
        virtualMoveRef={virtualMoveRef}
        strikeToken={strikeToken}
        gesture={gesture}
        gestureFocus={gestureFocus}
        templeId={templeId}
        templeName={templeName}
      />
    </IslandCanvas>
    <SceneLoadingOverlay label={copy.title} hint={copy.sceneHint} />
    <p className="shrine-scene-hint">{copy.sceneHint}</p>
  </div>;
}
