'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { StageGrid } from './StageGrid';
import { VrpgNavButton } from './VrpgNavButton';
import { BattleZoneTabs } from './BattleZoneTabs';
import { zoneDefOf, type VocabRpgZoneId } from './zones';
import { CHAPTER_1_ID } from '../../utils/vocabRpg/constants';
import type { VrpgT } from './text';
import type { VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';

const IslandOverviewCanvas = dynamic(() => import('./IslandOverviewCanvas'), { ssr: false });

export interface ChapterMapViewProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  save: VocabRpgSaveData;
  gold: number;
  /** 目前選取的戰區分頁。 */
  zone: VocabRpgZoneId;
  onZoneChange: (zone: VocabRpgZoneId) => void;
  onSelectStage: (stageId: string) => void;
  onOpenShop: () => void;
  onExit: () => void;
}

/** 島嶼首頁：戰區分頁、浮空島全景、章節資訊、10 小關＋首領＋錯題戰與茶屋入口。 */
export const ChapterMapView: React.FC<ChapterMapViewProps> = ({
  t,
  theme,
  save,
  gold,
  zone,
  onZoneChange,
  onSelectStage,
  onOpenShop,
  onExit,
}) => {
  const zoneDef = zoneDefOf(zone);
  const chapterId = zoneDef.chapterId ?? CHAPTER_1_ID;

  return (
    <main className="vrpg-shell vrpg-map">
      <div className="vrpg-map-head">
        <div>
          <p className="vrpg-eyebrow">{t('vrpg.island.subtitle')}</p>
          <h1>{t('vrpg.island.name')}</h1>
          <p className="vrpg-sub" style={{ margin: 0, fontSize: 12 }}>
            {t(zoneDef.chapterNameKey)} · {t(zoneDef.chapterLevelKey)}
          </p>
        </div>
        <VrpgNavButton icon="torii" label={t('vrpg.island.backHome')} onClick={onExit} />
      </div>

      <BattleZoneTabs t={t} zone={zone} onChange={onZoneChange} />

      <div className="vrpg-map-hero">
        <IslandOverviewCanvas theme={theme} chapterId={chapterId} />
        {/* 章節說明疊在會隨章節變色的 3D 畫布上，需自帶深色磨砂襯底才能在三章背景都維持對比。 */}
        <p className="vrpg-map-hero-note text-amber-50 font-medium bg-stone-950/65 backdrop-blur-sm border border-amber-200/30 rounded-lg px-3 py-1.5">
          {t(zoneDef.chapterDescKey)}
        </p>
      </div>

      <StageGrid t={t} save={save} chapterId={chapterId} onSelectStage={onSelectStage} />

      <div className="vrpg-map-actions">
        <button type="button" className="vrpg-btn primary" onClick={onOpenShop}>
          {t('vrpg.map.teaShop')}
        </button>
        <span className="vrpg-sub" style={{ alignSelf: 'center', fontSize: 12 }}>
          {t('vrpg.map.teaShopDesc')} · {t('vrpg.shop.gold', { gold })}
        </span>
      </div>

      <p className="vrpg-sub" style={{ fontSize: 11, margin: 0 }}>{t('vrpg.island.credits')}</p>
    </main>
  );
};

export default ChapterMapView;
