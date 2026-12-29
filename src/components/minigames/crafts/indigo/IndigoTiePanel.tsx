/**
 * 綁橡皮筋步驟：3D 舞台（或 2D 備援畫布）、綁帶數量提示與下一步／重綁按鈕。
 */

import type { PointerEvent as ReactPointerEvent } from "react";
import type { IndigoBand, IndigoFoldDefinition, IndigoFoldType } from "@/features/culture/crafts/indigoDye";
import { INDIGO_MAX_BANDS } from "@/features/culture/crafts/indigoDye";
import type { CraftPoint as Point } from "../craftMath";
import { CraftBurstLayer, type CraftBurst } from "../craftFeedback";
import {
  STAGE_PREPARING_LABEL,
  TIE_STAGE_HINT,
  type IndigoGlStatus,
} from "./indigoGameData";
import { IndigoTieCanvas } from "./IndigoTieCanvas";
import { StagePlaceholder } from "./IndigoStagePlaceholder";
import { IndigoStage3D } from "./three/IndigoStage3D";
import { useI18n } from "@/i18n";

export interface IndigoTiePanelProps {
  fold: IndigoFoldDefinition;
  foldType: IndigoFoldType;
  previewFold: IndigoFoldType;
  bands: IndigoBand[];
  drag: { start: Point; current: Point } | null;
  clothTop: string;
  pinchedCloth: string;
  notice: string | null;
  glStatus: IndigoGlStatus;
  use3d: boolean;
  bursts: CraftBurst[];
  onStageTieDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onStageTieMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onStageTieUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onTieDown: (event: ReactPointerEvent<SVGPathElement>) => void;
  onTieMove: (event: ReactPointerEvent<SVGPathElement>) => void;
  onTieUp: (event: ReactPointerEvent<SVGPathElement>) => void;
  onNext: () => void;
  onReset: () => void;
  onCanvasError: () => void;
}

export function IndigoTiePanel({
  fold,
  foldType,
  previewFold,
  bands,
  drag,
  clothTop,
  pinchedCloth,
  notice,
  glStatus,
  use3d,
  bursts,
  onStageTieDown,
  onStageTieMove,
  onStageTieUp,
  onTieDown,
  onTieMove,
  onTieUp,
  onNext,
  onReset,
  onCanvasError,
}: IndigoTiePanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        {t("用手指或滑鼠從布的一側往任意方向拉出綁線：橫向、縱向或斜角交叉都可以，最多綁 {max} 條。拖曳時布面會亮起預覽綁線，拉得越長越緊越亮。放開就「ギュッ！」箍住布。", { max: INDIGO_MAX_BANDS })}
        <span className="craft-ja">輪ゴムで縛ります。</span>
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label={STAGE_PREPARING_LABEL} />
          : use3d
            ? <IndigoStage3D
              step="tie"
              foldType={foldType}
              previewFold={previewFold}
              bands={bands}
              drag={drag}
              clothOffset={0}
              dyeProgress={0}
              clothColor={clothTop}
              pattern={null}
              droplets={false}
              interactive
              hint={drag ? TIE_STAGE_HINT.active : TIE_STAGE_HINT.idle}
              onPointerDown={onStageTieDown}
              onPointerMove={onStageTieMove}
              onPointerUp={onStageTieUp}
              onCanvasError={onCanvasError}
            />
            : <IndigoTieCanvas
            foldType={foldType}
            pinchedCloth={pinchedCloth}
            bands={bands}
            drag={drag}
            onTieDown={onTieDown}
            onTieMove={onTieMove}
            onTieUp={onTieUp}
          />}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <p className="craft-note">{t("已綁 {done} / {max} 條・每條的角度、位置與緊度都會改變展開後的防染白紋（交叉綁會多出星芒）", { done: bands.length, max: INDIGO_MAX_BANDS })}</p>
      <div className="craft-button-row">
        <button
          type="button"
          className="craft-primary-button"
          onClick={onNext}
          disabled={bands.length === 0}
        >{t("綁好了，下一步（染缸へ）")}</button>
        <button
          type="button"
          className="craft-secondary-button"
          onClick={onReset}
          disabled={bands.length === 0}
        >{t("全部拆掉重綁")}</button>
      </div>
      {notice && <p className="craft-notice" role="status">{notice}</p>}
    </div>;
}
