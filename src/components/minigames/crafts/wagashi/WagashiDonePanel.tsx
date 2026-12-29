/**
 * 完成步驟：3D 漆器展示台（或 2D 成品）、單字表與完成按鈕。
 */

import type { CraftDefinition } from "@/features/culture/types";
import type {
  WagashiPoint,
  WagashiPressStroke,
  WagashiSeason,
  WagashiState,
} from "@/features/culture/crafts/wagashiSculpt";
import { CraftBurstLayer, type CraftBurst } from "../craftFeedback";
import {
  DONE_STAGE_HINT,
  STAGE_PREPARING_LABEL,
  type GlStatus,
} from "./wagashiGameData";
import { WagashiCanvas } from "./WagashiCanvas";
import { StagePlaceholder } from "./WagashiStagePlaceholder";
import { WagashiStage3D } from "./three/WagashiStage3D";
import { useI18n } from "@/i18n";

export interface WagashiDonePanelProps {
  season: WagashiSeason;
  state: WagashiState;
  craft: CraftDefinition;
  glStatus: GlStatus;
  use3d: boolean;
  kneadProgress: number;
  kneadAngle: number;
  pressStrokes: WagashiPressStroke[];
  goldPlacements: WagashiPoint[];
  turntableDeg: number;
  bursts: CraftBurst[];
  onFinish: () => void;
  onCanvasError: () => void;
}

export function WagashiDonePanel({
  season,
  state,
  craft,
  glStatus,
  use3d,
  kneadProgress,
  kneadAngle,
  pressStrokes,
  goldPlacements,
  turntableDeg,
  bursts,
  onFinish,
  onCanvasError,
}: WagashiDonePanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">
        {t("{season} 練切完成！「{ja}」（{reading}）就是這款菓子的季節主題。", { season: t(season.nameZh), ja: season.vocabulary.ja, reading: season.vocabulary.reading })}
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label={STAGE_PREPARING_LABEL} />
          : use3d
            ? <WagashiStage3D
              season={season}
              step="done"
              kneadProgress={kneadProgress}
              kneadAngle={kneadAngle}
              pressStrokes={pressStrokes}
              pressPreview={null}
              goldPlacements={goldPlacements}
              turntableDeg={turntableDeg}
              interactive={false}
              hint={DONE_STAGE_HINT}
              onCanvasError={onCanvasError}
            />
            : <WagashiCanvas season={season} state={state} mode="done" />}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <p className="craft-note">{t("拖曳可 360° 旋轉、滾輪或雙指縮放，從斜角欣賞花瓣的立體陰影與金箔光澤。")}</p>
      <ul className="craft-word-list">
        {craft.vocabulary.map((word) => <li key={word.ja}>
          <strong lang="ja" className="font-jp">{word.ja}</strong><small lang="ja" className="font-jp">{word.reading}</small><span>{word.zh}</span>
        </li>)}
      </ul>
      <button type="button" className="craft-primary-button" onClick={onFinish}>
        🌸 {t("完成並領取獎勵")}
      </button>
    </div>;
}
