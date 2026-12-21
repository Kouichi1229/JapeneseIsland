/**
 * 篩抹茶粉步驟：操作說明與 3D／2D 舞台。
 */

import { MatchaStage, type MatchaStageProps } from "./MatchaStage";
import { POWDER_TARGET, WEBGL_FALLBACK_NOTE } from "./matchaGameData";

export interface MatchaPowderPanelProps {
  stage: MatchaStageProps;
  showFallbackNote: boolean;
}

export function MatchaPowderPanel({ stage, showFallbackNote }: MatchaPowderPanelProps) {
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        在碗內來回輕點或拖曳，把抹茶粉篩進碗裡（{stage.motes.length} / {POWDER_TARGET}）。粉越細，之後的泡沫越綿密。
        <span className="craft-ja">抹茶の粉をふるいます。</span>
      </p>

      <div className="craft-stage">
        <MatchaStage {...stage} />
      </div>

      {showFallbackNote && <p className="craft-note">{WEBGL_FALLBACK_NOTE}</p>}
    </div>;
}
