/**
 * 展開步驟：3D 花紋布（或 2D 花紋）、成品資訊、單字表與完成按鈕。
 */

import type { CraftDefinition } from "@/features/culture/types";
import type { IndigoFoldDefinition, IndigoFoldType, IndigoPattern } from "@/features/culture/crafts/indigoDye";
import { CraftBurstLayer, type CraftBurst } from "../craftFeedback";
import {
  EMPTY_BANDS,
  LEVEL_LABEL,
  REVEAL_STAGE_HINT,
  STAGE_PREPARING_LABEL,
  type IndigoGlStatus,
} from "./indigoGameData";
import { IndigoPatternSvg } from "./IndigoPatternSvg";
import { StagePlaceholder } from "./IndigoStagePlaceholder";
import { IndigoStage3D } from "./three/IndigoStage3D";
import { useI18n } from "@/i18n";

export interface IndigoRevealPanelProps {
  pattern: IndigoPattern;
  fold: IndigoFoldDefinition;
  /** 展開階段必定已選定摺法，但型別沿用原元件的可空形式。 */
  foldType: IndigoFoldType | null;
  previewFold: IndigoFoldType;
  clothTop: string;
  glStatus: IndigoGlStatus;
  use3d: boolean;
  bursts: CraftBurst[];
  craft: CraftDefinition;
  onFinish: () => void;
  onCanvasError: () => void;
}

export function IndigoRevealPanel({
  pattern,
  fold,
  foldType,
  previewFold,
  clothTop,
  glStatus,
  use3d,
  bursts,
  craft,
  onFinish,
  onCanvasError,
}: IndigoRevealPanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        {pattern.symmetry === "radial-180"
          ? t("{fold}＋{level}，展開後是旋轉 180° 仍對稱的放射花紋。", { fold: t(fold.nameZh), level: t(LEVEL_LABEL[pattern.dyeLevel]) })
          : t("{fold}＋{level}，展開後是上下鏡射的條紋花紋。", { fold: t(fold.nameZh), level: t(LEVEL_LABEL[pattern.dyeLevel]) })}
        <span className="craft-ja">布を広げます。</span>
      </p>
      <div className="indigo-reveal">
        {glStatus === "checking"
          ? <StagePlaceholder label={STAGE_PREPARING_LABEL} />
          : use3d
            ? <div className="craft-stage">
              <IndigoStage3D
                step="reveal"
                foldType={foldType}
                previewFold={previewFold}
                bands={EMPTY_BANDS}
                drag={null}
                clothOffset={0}
                dyeProgress={1}
                clothColor={clothTop}
                pattern={pattern}
                droplets={false}
                interactive={false}
                hint={REVEAL_STAGE_HINT}
                onCanvasError={onCanvasError}
              />
              <CraftBurstLayer bursts={bursts} />
            </div>
            : <IndigoPatternSvg pattern={pattern} />}
        <dl className="indigo-facts">
          <div><dt>{t("折法")}</dt><dd><span lang="ja" className="font-jp">{fold.nameJa}</span>・{t(fold.nameZh)}</dd></div>
          <div><dt>{t("染色")}</dt><dd>{t(LEVEL_LABEL[pattern.dyeLevel])}</dd></div>
          <div><dt>{t("橡皮筋")}</dt><dd>{t("{count} 條", { count: pattern.bandCount })}</dd></div>
          <div><dt>{t("花紋種子")}</dt><dd>{pattern.seed}</dd></div>
        </dl>
      </div>
      <ul className="craft-word-list">
        {craft.vocabulary.map((word) => <li key={word.ja}>
          <strong lang="ja" className="font-jp">{word.ja}</strong><small lang="ja" className="font-jp">{word.reading}</small><span>{word.zh}</span>
        </li>)}
      </ul>
      <button type="button" className="craft-primary-button" onClick={onFinish}>
        🌀 {t("完成並領取獎勵")}
      </button>
    </div>;
}
