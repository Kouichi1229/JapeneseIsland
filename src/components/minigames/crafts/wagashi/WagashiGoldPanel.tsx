/**
 * 點綴金箔步驟：3D 舞台（或 2D 備援畫布）與金箔提示。
 */

import type { PointerEvent as ReactPointerEvent } from "react";
import type {
  WagashiPoint,
  WagashiPressStroke,
  WagashiSeason,
  WagashiState,
} from "@/features/culture/crafts/wagashiSculpt";
import { WAGASHI_GOLD_TARGET } from "@/features/culture/crafts/wagashiSculpt";
import { CraftBurstLayer, type CraftBurst } from "../craftFeedback";
import {
  GOLD_STAGE_HINT,
  STAGE_PREPARING_LABEL,
  type GlStatus,
} from "./wagashiGameData";
import { WagashiCanvas, type CanvasHandlers } from "./WagashiCanvas";
import { StagePlaceholder } from "./WagashiStagePlaceholder";
import { WagashiStage3D } from "./three/WagashiStage3D";
import { useI18n } from "@/i18n";

export interface WagashiGoldPanelProps {
  season: WagashiSeason;
  state: WagashiState;
  glStatus: GlStatus;
  use3d: boolean;
  kneadProgress: number;
  kneadAngle: number;
  pressStrokes: WagashiPressStroke[];
  goldPlacements: WagashiPoint[];
  turntableDeg: number;
  bursts: CraftBurst[];
  handlers: CanvasHandlers;
  onPointerDown: (event: ReactPointerEvent<Element>) => void;
  onPointerMove: (event: ReactPointerEvent<Element>) => void;
  onPointerUp: (event: ReactPointerEvent<Element>) => void;
  onCanvasError: () => void;
}

export function WagashiGoldPanel({
  season,
  state,
  glStatus,
  use3d,
  kneadProgress,
  kneadAngle,
  pressStrokes,
  goldPlacements,
  turntableDeg,
  bursts,
  handlers,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onCanvasError,
}: WagashiGoldPanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        {t("用竹鑷子夾起金箔，點擊或拖曳放到喜歡的位置（{done} / {target} 片）。", { done: state.goldPlacements.length, target: WAGASHI_GOLD_TARGET })}
        <span className="craft-ja">金箔を飾ります。</span>
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label={STAGE_PREPARING_LABEL} />
          : use3d
            ? <WagashiStage3D
              season={season}
              step="gold"
              kneadProgress={kneadProgress}
              kneadAngle={kneadAngle}
              pressStrokes={pressStrokes}
              pressPreview={null}
              goldPlacements={goldPlacements}
              turntableDeg={turntableDeg}
              interactive
              hint={GOLD_STAGE_HINT}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onCanvasError={onCanvasError}
            />
            : <WagashiCanvas
              season={season}
              state={state}
              mode="gold"
              handlers={handlers}
            />}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <p className="craft-note">{t("金箔越靠近菓子中心越亮；拖曳可連續撒上多片。")}</p>
    </div>;
}
