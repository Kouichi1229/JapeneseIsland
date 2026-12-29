/**
 * 三角棒壓紋步驟：3D 舞台（或 2D 備援畫布）、花瓣槽位、下一步與重壓按鈕。
 */

import type { PointerEvent as ReactPointerEvent } from "react";
import type {
  WagashiPoint,
  WagashiPressStroke,
  WagashiSeason,
  WagashiState,
} from "@/features/culture/crafts/wagashiSculpt";
import { WAGASHI_PRESS_TARGET, getWagashiPetalAngles } from "@/features/culture/crafts/wagashiSculpt";
import type { CraftPoint as Point } from "../craftMath";
import { CraftBurstLayer, type CraftBurst } from "../craftFeedback";
import {
  PRESS_HINTS,
  PRESS_INSTRUCTIONS,
  STAGE_PREPARING_LABEL,
  type GlStatus,
} from "./wagashiGameData";
import { WagashiCanvas, type CanvasHandlers } from "./WagashiCanvas";
import { StagePlaceholder } from "./WagashiStagePlaceholder";
import { WagashiStage3D } from "./three/WagashiStage3D";
import { useI18n } from "@/i18n";

export interface WagashiPressPanelProps {
  season: WagashiSeason;
  state: WagashiState;
  glStatus: GlStatus;
  use3d: boolean;
  kneadProgress: number;
  kneadAngle: number;
  pressStrokes: WagashiPressStroke[];
  pressPreview: { angle: number; length: number } | null;
  goldPlacements: WagashiPoint[];
  turntableDeg: number;
  tutorialActive: boolean;
  pressPoint: Point | null;
  notice: string | null;
  bursts: CraftBurst[];
  handlers: CanvasHandlers;
  onPointerDown: (event: ReactPointerEvent<Element>) => void;
  onPointerMove: (event: ReactPointerEvent<Element>) => void;
  onPointerUp: (event: ReactPointerEvent<Element>) => void;
  onTurn: () => void;
  onNext: () => void;
  onReset: () => void;
  onCanvasError: () => void;
}

export function WagashiPressPanel({
  season,
  state,
  glStatus,
  use3d,
  kneadProgress,
  kneadAngle,
  pressStrokes,
  pressPreview,
  goldPlacements,
  turntableDeg,
  tutorialActive,
  pressPoint,
  notice,
  bursts,
  handlers,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onTurn,
  onNext,
  onReset,
  onCanvasError,
}: WagashiPressPanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        {t(use3d ? PRESS_INSTRUCTIONS[season.id] : "沿著引導線壓出這款和菓子的紋路。")}（{state.pressStrokes.length} / {WAGASHI_PRESS_TARGET} {t("道")}）。{t("需要檢查側面凹痕時，點右下角「🔄 轉動木盤」。")}
        <span className="craft-ja">三角棒で模様を押します。</span>
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label={STAGE_PREPARING_LABEL} />
          : use3d
            ? <WagashiStage3D
              season={season}
              step="press"
              kneadProgress={kneadProgress}
              kneadAngle={kneadAngle}
              pressStrokes={pressStrokes}
              pressPreview={pressPreview}
              goldPlacements={goldPlacements}
              turntableDeg={turntableDeg}
              tutorialActive={tutorialActive}
              interactive
              hint={t(tutorialActive ? PRESS_HINTS[season.id].guide : PRESS_HINTS[season.id].idle)}
              showTurnButton
              onTurn={onTurn}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onCanvasError={onCanvasError}
            />
            : <WagashiCanvas
              season={season}
              state={state}
              mode="press"
              pressPreview={pressPreview}
              pressPoint={pressPoint}
              handlers={handlers}
            />}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <div className="wagashi-slot-row" aria-hidden="true">
        {getWagashiPetalAngles().map((angle, index) => <span
          key={angle}
          className={`wagashi-slot ${state.pressStrokes.some((stroke) => stroke.slot === index) ? "is-done" : ""}`}
        >{index + 1}</span>)}
      </div>
      <div className="craft-button-row">
        <button
          type="button"
          className="craft-primary-button"
          disabled={state.pressStrokes.length < WAGASHI_PRESS_TARGET}
          onClick={onNext}
        >{t("花瓣壓好了，點金箔 →")}</button>
        <button
          type="button"
          className="craft-secondary-button"
          disabled={state.pressStrokes.length === 0}
          onClick={onReset}
        >{t("重壓花紋")}</button>
      </div>
      {notice && <p className="craft-notice" role="status">{notice}</p>}
    </div>;
}
