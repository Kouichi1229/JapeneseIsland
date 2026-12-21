/**
 * 抹茶舞台切換：依 WebGL 能力與載入狀態，選擇 3D 料理台、2D 備援或佔位畫面。
 */

import type { PointerEvent as ReactPointerEvent } from "react";
import type { CraftPoint as Point } from "../craftMath";
import { CraftBurstLayer, type CraftBurst } from "../craftFeedback";
import { STAGE_PREPARING_LABEL, type GlStatus, type MatchaStep } from "./matchaGameData";
import { MatchaCanvas, type MatchaCanvasHandlers } from "./MatchaBowlSvg";
import { StagePlaceholder } from "./MatchaStagePlaceholder";
import { MatchaStage3D } from "./three/MatchaStage3D";

export interface MatchaStageProps {
  step: MatchaStep;
  glStatus: GlStatus;
  use3d: boolean;
  powderCount: number;
  powdering: boolean;
  waterLevel: number;
  pouring: boolean;
  progress: number;
  intensity: number;
  whisking: boolean;
  tilt: number;
  chasen: Point;
  motes: Point[];
  bursts: CraftBurst[];
  handlers: MatchaCanvasHandlers;
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onCanvasError: () => void;
}

export function MatchaStage({
  step,
  glStatus,
  use3d,
  powderCount,
  powdering,
  waterLevel,
  pouring,
  progress,
  intensity,
  whisking,
  tilt,
  chasen,
  motes,
  bursts,
  handlers,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onCanvasError,
}: MatchaStageProps) {
  return <>
    {glStatus === "checking"
      ? <StagePlaceholder label={STAGE_PREPARING_LABEL} />
      : use3d
        ? <MatchaStage3D
          step={step}
          powderCount={powderCount}
          powdering={powdering}
          waterLevel={waterLevel}
          pouring={pouring}
          progress={progress}
          intensity={intensity}
          whisking={whisking}
          tilt={tilt}
          chasenPoint={chasen}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onCanvasError={onCanvasError}
        />
        : <MatchaCanvas
          step={step}
          motes={motes}
          waterLevel={waterLevel}
          pouring={pouring}
          progress={progress}
          intensity={intensity}
          chasen={chasen}
          tilt={tilt}
          handlers={handlers}
        />}
    <CraftBurstLayer bursts={bursts} />
  </>;
}
