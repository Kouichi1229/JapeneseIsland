/**
 * 刷茶步驟：操作說明、3D／2D 舞台、折返次數與泡沫進度。
 */

import { MATCHA_WHISK_TARGET_STROKES } from "@/features/culture/crafts/matchaWhisk";
import { MatchaStage, type MatchaStageProps } from "./MatchaStage";
import { WEBGL_FALLBACK_NOTE } from "./matchaGameData";
import { useI18n } from "@/i18n";

export interface MatchaWhiskPanelProps {
  stage: MatchaStageProps;
  strokes: number;
  showFallbackNote: boolean;
}

export function MatchaWhiskPanel({ stage, strokes, showFallbackNote }: MatchaWhiskPanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        {t("按住碗內快速來回刷動茶筅：偵測「移動速度」與「X／Y 方向折返次數」，像寫 M、W 一樣的節奏最有效。")}
        <span className="craft-ja">茶筅で点てます。</span>
      </p>

      <div className="craft-stage">
        <MatchaStage {...stage} />
      </div>

      <div className="matcha-progress">
        <div className="matcha-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(stage.progress * 100)}>
          <span style={{ width: `${stage.progress * 100}%` }} />
        </div>
        <p className="matcha-progress-label">
          {t("有效方向折返")} <b>{strokes} / {MATCHA_WHISK_TARGET_STROKES}</b>・{t("泡沫 {percent}%", { percent: Math.round(stage.progress * 100) })}
        </p>
      </div>
      <p className="craft-note">{t("速度太慢、只往同一方向推、或只是按住不動都不算有效刷動。")}</p>

      {showFallbackNote && <p className="craft-note">{WEBGL_FALLBACK_NOTE}</p>}
    </div>;
}
