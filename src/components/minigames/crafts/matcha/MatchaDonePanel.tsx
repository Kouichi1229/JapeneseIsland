/**
 * 完成步驟：成品展示、單字表與完成按鈕。
 */

import type { CraftDefinition } from "@/features/culture/types";
import { MatchaStage, type MatchaStageProps } from "./MatchaStage";
import { WEBGL_FALLBACK_NOTE } from "./matchaGameData";
import { useI18n } from "@/i18n";

export interface MatchaDonePanelProps {
  stage: MatchaStageProps;
  craft: CraftDefinition;
  showFallbackNote: boolean;
  onFinish: () => void;
}

export function MatchaDonePanel({ stage, craft, showFallbackNote, onFinish }: MatchaDonePanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        {t("茶面鼓起細緻泡沫，就是「ふわふわ」的完成狀態。喝起來會帶一點「苦い」回甘。")}
      </p>

      <div className="craft-stage">
        <MatchaStage {...stage} />
      </div>

      <ul className="craft-word-list">
        {craft.vocabulary.map((word) => <li key={word.ja}>
          <strong lang="ja" className="font-jp">{word.ja}</strong><small lang="ja" className="font-jp">{word.reading}</small><span>{word.zh}</span>
        </li>)}
      </ul>
      <button type="button" className="craft-primary-button" onClick={onFinish}>
        🍵 {t("完成並領取獎勵")}
      </button>

      {showFallbackNote && <p className="craft-note">{WEBGL_FALLBACK_NOTE}</p>}
    </div>;
}
