/**
 * 揉捏塑形步驟：3D 作業台（或 2D 備援畫布）與揉捏進度。
 */

import type { PointerEvent as ReactPointerEvent } from "react";
import type {
  WagashiPoint,
  WagashiPressStroke,
  WagashiSeason,
  WagashiState,
} from "@/features/culture/crafts/wagashiSculpt";
import { WAGASHI_KNEAD_TURNS, buildWagashiDoughPath } from "@/features/culture/crafts/wagashiSculpt";
import type { CraftPoint as Point } from "../craftMath";
import { CraftBurstLayer, type CraftBurst } from "../craftFeedback";
import {
  SHAPE_STAGE_HINT,
  STAGE_PREPARING_LABEL,
  type GlStatus,
} from "./wagashiGameData";
import { WagashiCanvas, type CanvasHandlers } from "./WagashiCanvas";
import { StagePlaceholder } from "./WagashiStagePlaceholder";
import { WagashiStage3D } from "./three/WagashiStage3D";
import { useI18n } from "@/i18n";

export interface WagashiShapePanelProps {
  season: WagashiSeason;
  state: WagashiState;
  glStatus: GlStatus;
  use3d: boolean;
  kneadProgress: number;
  kneadAngle: number;
  pressStrokes: WagashiPressStroke[];
  goldPlacements: WagashiPoint[];
  kneadPoint: Point | null;
  bursts: CraftBurst[];
  handlers: CanvasHandlers;
  onPointerDown: (event: ReactPointerEvent<Element>) => void;
  onPointerMove: (event: ReactPointerEvent<Element>) => void;
  onPointerUp: (event: ReactPointerEvent<Element>) => void;
  onCanvasError: () => void;
}

export function WagashiShapePanel({
  season,
  state,
  glStatus,
  use3d,
  kneadProgress,
  kneadAngle,
  pressStrokes,
  goldPlacements,
  kneadPoint,
  bursts,
  handlers,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onCanvasError,
}: WagashiShapePanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        {t("按住麵團繞著中心畫圈揉捏：累計繞行角度，不規則的麵團就會漸漸收斂成飽滿的圓球。")}
        <span className="craft-ja">生地を丸めます。</span>
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label={STAGE_PREPARING_LABEL} />
          : use3d
            ? <WagashiStage3D
              season={season}
              step="shape"
              kneadProgress={kneadProgress}
              kneadAngle={kneadAngle}
              pressStrokes={pressStrokes}
              pressPreview={null}
              goldPlacements={goldPlacements}
              interactive
              hint={SHAPE_STAGE_HINT}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onCanvasError={onCanvasError}
            />
            : <WagashiCanvas
              season={season}
              state={state}
              mode="shape"
              doughPath={buildWagashiDoughPath(state.seasonId, kneadProgress)}
              kneadPoint={kneadPoint}
              handlers={handlers}
            />}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <div className="matcha-progress">
        <div className="matcha-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(kneadProgress * 100)}>
          <span style={{ width: `${kneadProgress * 100}%` }} />
        </div>
        <p className="matcha-progress-label">{t("揉捏 {percent}%（目標繞行 {turns} 圈）", { percent: Math.round(kneadProgress * 100), turns: WAGASHI_KNEAD_TURNS })}</p>
      </div>
    </div>;
}
