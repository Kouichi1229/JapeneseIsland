/**
 * 摺布步驟：摺法卡片、3D 摺法預覽與 2D 摺法圖示。
 */

import type { IndigoFoldType } from "@/features/culture/crafts/indigoDye";
import { INDIGO_FOLDS } from "@/features/culture/crafts/indigoDye";
import {
  EMPTY_BANDS,
  FOLD_NOTE,
  FOLD_PREVIEW_HINT,
  STAGE_PREPARING_LABEL,
  type IndigoGlStatus,
} from "./indigoGameData";
import { StagePlaceholder } from "./IndigoStagePlaceholder";
import { IndigoStage3D } from "./three/IndigoStage3D";
import { useI18n } from "@/i18n";

export interface IndigoFoldPanelProps {
  glStatus: IndigoGlStatus;
  use3d: boolean;
  previewFold: IndigoFoldType;
  clothTop: string;
  onPreviewFold: (fold: IndigoFoldType) => void;
  onChooseFold: (fold: IndigoFoldType) => void;
  onCanvasError: () => void;
}

export function IndigoFoldPanel({
  glStatus,
  use3d,
  previewFold,
  clothTop,
  onPreviewFold,
  onChooseFold,
  onCanvasError,
}: IndigoFoldPanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">{t("先選一種摺法。摺法決定花紋的對稱方式，之後展開就會看到結果。")}<span className="craft-ja">布を折ります。</span></p>
      {glStatus === "checking"
        ? <div className="craft-stage"><StagePlaceholder label={STAGE_PREPARING_LABEL} /></div>
        : use3d && <div className="craft-stage craft-stage-preview">
          <IndigoStage3D
            step="fold"
            foldType={null}
            previewFold={previewFold}
            bands={EMPTY_BANDS}
            drag={null}
            clothOffset={0}
            dyeProgress={0}
            clothColor={clothTop}
            pattern={null}
            droplets={false}
            interactive={false}
            hint={FOLD_PREVIEW_HINT}
            onCanvasError={onCanvasError}
          />
        </div>}
      <div className="craft-landscape-dock">
        <div className="indigo-fold-grid">
          {INDIGO_FOLDS.map((entry) => <button
            key={entry.id}
            type="button"
            className="indigo-fold-card"
            onMouseEnter={() => onPreviewFold(entry.id)}
            onFocus={() => onPreviewFold(entry.id)}
            onClick={() => onChooseFold(entry.id)}
          >
            <FoldDiagram fold={entry.id} />
            <strong lang="ja" className="font-jp">{entry.nameJa}</strong>
            <span>{entry.nameZh}</span>
            <small>{entry.descriptionZh}</small>
          </button>)}
        </div>
      </div>
      {use3d && <p className="craft-note">{t(FOLD_NOTE)}</p>}
    </div>;
}

function FoldDiagram({ fold }: { fold: IndigoFoldType }) {
  return <svg viewBox="0 0 80 80" className="indigo-fold-diagram" aria-hidden="true">
    <rect x="10" y="10" width="60" height="60" rx="4" fill="#eef4f8" stroke="#9cb8cc" strokeWidth="1.5" />
    {fold === "triangle"
      ? <path d="M10 70 L40 10 L70 70 Z" fill="#9cc3dd" stroke="#3f6f96" strokeWidth="1.5" />
      : [0, 1, 2, 3].map((index) => <rect
        key={index}
        x={12}
        y={12 + index * 14}
        width={56}
        height={10}
        fill={index % 2 === 0 ? "#9cc3dd" : "#cfe4f2"}
        stroke="#3f6f96"
        strokeWidth="1"
      />)}
  </svg>;
}
