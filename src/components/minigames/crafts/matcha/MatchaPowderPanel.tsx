/**
 * 篩抹茶粉步驟：操作說明與 3D／2D 舞台。
 */

import { MatchaStage, type MatchaStageProps } from "./MatchaStage";
import { POWDER_TARGET, WEBGL_FALLBACK_NOTE } from "./matchaGameData";
import { useI18n } from "@/i18n";

export interface MatchaPowderPanelProps {
  stage: MatchaStageProps;
  showFallbackNote: boolean;
}

export function MatchaPowderPanel({ stage, showFallbackNote }: MatchaPowderPanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        {t("在碗內來回輕點或拖曳，把抹茶粉篩進碗裡（{done} / {target}）。粉越細，之後的泡沫越綿密。", { done: stage.motes.length, target: POWDER_TARGET })}
        <span className="craft-ja">抹茶の粉をふるいます。</span>
      </p>

      <div className="craft-stage">
        <MatchaStage {...stage} />
      </div>

      {showFallbackNote && <p className="craft-note">{WEBGL_FALLBACK_NOTE}</p>}
    </div>;
}
