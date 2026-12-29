/**
 * 注熱水步驟：操作說明、3D／2D 舞台與注水量。
 */

import { MatchaStage, type MatchaStageProps } from "./MatchaStage";
import { WEBGL_FALLBACK_NOTE } from "./matchaGameData";
import { useI18n } from "@/i18n";

export interface MatchaWaterPanelProps {
  stage: MatchaStageProps;
  showFallbackNote: boolean;
}

export function MatchaWaterPanel({ stage, showFallbackNote }: MatchaWaterPanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        {t("按住碗口注入約 80°C 的熱水，水量蓋過茶粉即可。按住不放會持續注水。")}
        <span className="craft-ja">お湯を注ぎます。</span>
      </p>

      <div className="craft-stage">
        <MatchaStage {...stage} />
      </div>

      <div className="matcha-progress">
        <div className="matcha-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(stage.waterLevel * 100)}>
          <span style={{ width: `${stage.waterLevel * 100}%` }} />
        </div>
        <p className="matcha-progress-label">{t("注水量 {percent}%", { percent: Math.round(stage.waterLevel * 100) })}</p>
      </div>

      {showFallbackNote && <p className="craft-note">{WEBGL_FALLBACK_NOTE}</p>}
    </div>;
}
