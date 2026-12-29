/**
 * 選季節步驟：3D 季節預覽與季節卡片。
 */

import type { WagashiSeason, WagashiSeasonId } from "@/features/culture/crafts/wagashiSculpt";
import { WAGASHI_SEASONS } from "@/features/culture/crafts/wagashiSculpt";
import {
  EMPTY_GOLD,
  EMPTY_STROKES,
  SEASON_STAGE_HINT,
  STAGE_PREPARING_LABEL,
  type GlStatus,
} from "./wagashiGameData";
import { StagePlaceholder } from "./WagashiStagePlaceholder";
import { WagashiStage3D } from "./three/WagashiStage3D";
import { useI18n } from "@/i18n";

export interface WagashiSeasonPanelProps {
  glStatus: GlStatus;
  use3d: boolean;
  previewSeason: WagashiSeason;
  onPreviewSeason: (seasonId: WagashiSeasonId) => void;
  onChooseSeason: (seasonId: WagashiSeasonId) => void;
  onCanvasError: () => void;
}

export function WagashiSeasonPanel({
  glStatus,
  use3d,
  previewSeason,
  onPreviewSeason,
  onChooseSeason,
  onCanvasError,
}: WagashiSeasonPanelProps) {
  const { t } = useI18n();
  return <div className="craft-step-panel">
      <p className="craft-step-copy">{t("選一個季節主題。和菓子最重視「季節感」，顏色與紋樣都跟著季節走。")}<span className="craft-ja">季節を選びます。</span></p>
      {glStatus === "checking"
        ? <div className="craft-stage"><StagePlaceholder label={STAGE_PREPARING_LABEL} /></div>
        : use3d && <div className="craft-stage craft-stage-preview">
          <WagashiStage3D
            season={previewSeason}
            step="season"
            kneadProgress={0}
            kneadAngle={0}
            pressStrokes={EMPTY_STROKES}
            pressPreview={null}
            goldPlacements={EMPTY_GOLD}
            interactive={false}
            hint={SEASON_STAGE_HINT}
            onCanvasError={onCanvasError}
          />
        </div>}
      <div className="craft-landscape-dock">
        <div className="wagashi-season-grid">
          {WAGASHI_SEASONS.map((entry) => <button
            key={entry.id}
            type="button"
            className="wagashi-season-card"
            style={{ ["--wagashi-petal" as string]: entry.petalColor, ["--wagashi-accent" as string]: entry.accentColor }}
            onMouseEnter={() => onPreviewSeason(entry.id)}
            onFocus={() => onPreviewSeason(entry.id)}
            onClick={() => onChooseSeason(entry.id)}
          >
            <span className="wagashi-season-swatch" aria-hidden="true" />
            <strong lang="ja" className="font-jp">{entry.nameJa}</strong>
            <span>{entry.nameZh}</span>
            <small>{entry.motifZh}</small>
          </button>)}
        </div>
      </div>
    </div>;
}
