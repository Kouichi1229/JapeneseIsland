/**
 * 浸染步驟：3D 染缸（或 2D 備援畫布）、浸染計時與深淺刻度。
 */

import type { PointerEvent as ReactPointerEvent } from "react";
import type { IndigoBand, IndigoFoldDefinition, IndigoFoldType } from "@/features/culture/crafts/indigoDye";
import {
  INDIGO_DYE_DEEP_MS,
  INDIGO_DYE_LIGHT_MS,
  INDIGO_MAX_DYE_MS,
} from "@/features/culture/crafts/indigoDye";
import { CraftBurstLayer, type CraftBurst } from "../craftFeedback";
import {
  DYE_NOTE,
  DYE_STAGE_HINT,
  LEVEL_LABEL,
  STAGE_PREPARING_LABEL,
  UNDYED_LABEL,
  type IndigoGlStatus,
} from "./indigoGameData";
import { IndigoVatCanvas } from "./IndigoVatCanvas";
import { StagePlaceholder } from "./IndigoStagePlaceholder";
import { IndigoStage3D } from "./three/IndigoStage3D";
import { useI18n } from "@/i18n";

export interface IndigoDyePanelProps {
  fold: IndigoFoldDefinition;
  foldType: IndigoFoldType;
  previewFold: IndigoFoldType;
  bands: IndigoBand[];
  clothOffset: number;
  dyeMs: number;
  dyeProgress: number;
  liveLevel: "light" | "deep" | null;
  dragging: boolean;
  droplets: boolean;
  clothTop: string;
  clothBottom: string;
  pinchedCloth: string;
  notice: string | null;
  glStatus: IndigoGlStatus;
  use3d: boolean;
  bursts: CraftBurst[];
  onStageDyeDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onStageDyeMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onStageDyeUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onDyeDown: (event: ReactPointerEvent<SVGGElement>) => void;
  onDyeMove: (event: ReactPointerEvent<SVGGElement>) => void;
  onDyeUp: (event: ReactPointerEvent<SVGGElement>) => void;
  onCanvasError: () => void;
}

export function IndigoDyePanel({
  fold,
  foldType,
  previewFold,
  bands,
  clothOffset,
  dyeMs,
  dyeProgress,
  liveLevel,
  dragging,
  droplets,
  clothTop,
  clothBottom,
  pinchedCloth,
  notice,
  glStatus,
  use3d,
  bursts,
  onStageDyeDown,
  onStageDyeMove,
  onStageDyeUp,
  onDyeDown,
  onDyeMove,
  onDyeUp,
  onCanvasError,
}: IndigoDyePanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        {t("按住布塊往下拖進染缸，或按住布塊不放讓它慢慢沉入；維持按壓，顏色會從水色漸變成濃紺。放開即決定深淺（最長 {seconds} 秒）。", { seconds: INDIGO_MAX_DYE_MS / 1000 })}
        <span className="craft-ja">藍に浸します。</span>
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label={STAGE_PREPARING_LABEL} />
          : use3d
            ? <IndigoStage3D
              step="dye"
              foldType={foldType}
              previewFold={previewFold}
              bands={bands}
              drag={null}
              clothOffset={clothOffset}
              dyeProgress={dyeProgress}
              clothColor={clothTop}
              pattern={null}
              droplets={droplets}
              interactive
              hint={dragging ? DYE_STAGE_HINT.active : DYE_STAGE_HINT.idle}
              onPointerDown={onStageDyeDown}
              onPointerMove={onStageDyeMove}
              onPointerUp={onStageDyeUp}
              onCanvasError={onCanvasError}
            />
            : <IndigoVatCanvas
            foldType={foldType}
            pinchedCloth={pinchedCloth}
            bands={bands}
            clothOffset={clothOffset}
            dragging={dragging}
            dyeProgress={dyeProgress}
            clothTop={clothTop}
            clothBottom={clothBottom}
            onDyeDown={onDyeDown}
            onDyeMove={onDyeMove}
            onDyeUp={onDyeUp}
          />}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <div className="indigo-dye-meta">
        <p className="indigo-timer">{t("浸染 {seconds} 秒", { seconds: (dyeMs / 1000).toFixed(1) })}</p>
        <p className="indigo-level">{t(liveLevel ? LEVEL_LABEL[liveLevel] : UNDYED_LABEL)}</p>
        <div className="indigo-dye-marks" aria-hidden="true">
          <span style={{ left: `${(INDIGO_DYE_LIGHT_MS / INDIGO_MAX_DYE_MS) * 100}%` }}>{INDIGO_DYE_LIGHT_MS / 1000}s</span>
          <span style={{ left: `${(INDIGO_DYE_DEEP_MS / INDIGO_MAX_DYE_MS) * 100}%` }}>{INDIGO_DYE_DEEP_MS / 1000}s</span>
          <i style={{ width: `${Math.min(100, dyeProgress * 100)}%` }} />
        </div>
      </div>
      <p className="craft-note">{t(dragging ? DYE_NOTE.active : DYE_NOTE.idle)}</p>
      {notice && <p className="craft-notice" role="status">{notice}</p>}
    </div>;
}
