'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { StageGrid } from './StageGrid';
import { VrpgNavButton } from './VrpgNavButton';
import { BattleZoneTabs } from './BattleZoneTabs';
import { VrpgMapHeader } from './VrpgMapHeader';
import { PrepShopBanner } from './PrepShopBanner';
import { JlptMockLobby } from './JlptMockLobby';
import { zoneDefOf, type VocabRpgZoneId } from './zones';
import { CHAPTER_1_ID } from '../../utils/vocabRpg/constants';
import type { VrpgT } from './text';
import type { VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';
import type { JlptMockLevel } from '../../features/vocabRpg/jlptMockTypes';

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
  mockTimed?: boolean;
  onToggleMockTimed?: (timed: boolean) => void;
  onStartMockExam?: (level: JlptMockLevel) => void;
}

/** 島嶼首頁：和風標題區、戰區分頁＋行前整備橫幅、浮空島全景、10 小關＋首領＋錯題戰。 */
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
  mockTimed = false,
  onToggleMockTimed,
  onStartMockExam,
}) => {
  const zoneDef = zoneDefOf(zone);
  const chapterId = zoneDef.chapterId ?? CHAPTER_1_ID;

  return (
    <main className="vrpg-shell vrpg-map">
      <div className="vrpg-map-head">
        <VrpgMapHeader
          t={t}
          zone={zone}
          chapterNameKey={zoneDef.chapterNameKey}
          chapterLevelKey={zoneDef.chapterLevelKey}
        />
        <VrpgNavButton icon="torii" label={t('vrpg.island.backHome')} onClick={onExit} />
      </div>

      <div className="vrpg-map-toolbar">
        <BattleZoneTabs t={t} zone={zone} onChange={onZoneChange} />
        <PrepShopBanner t={t} gold={gold} onOpenShop={onOpenShop} />
      </div>

      {zone === 'mock' ? (
        <JlptMockLobby
          t={t}
          timed={mockTimed}
          onToggleTimed={(next) => onToggleMockTimed?.(next)}
          onStartExam={(level) => onStartMockExam?.(level)}
        />
      ) : (
        <>
          <div className="vrpg-map-hero">
            <IslandOverviewCanvas theme={theme} chapterId={chapterId} />
            {/* 章節說明疊在會隨章節變色的 3D 畫布上，需自帶深色磨砂襯底才能在三章背景都維持對比。 */}
            <p className="vrpg-map-hero-note text-amber-50 font-medium bg-stone-950/65 backdrop-blur-sm border border-amber-200/30 rounded-lg px-3 py-1.5">
              {t(zoneDef.chapterDescKey)}
            </p>
          </div>

          <StageGrid t={t} save={save} chapterId={chapterId} onSelectStage={onSelectStage} />
        </>
      )}

      <p className="vrpg-sub" style={{ fontSize: 11, margin: 0 }}>{t('vrpg.island.credits')}</p>
    </main>
  );
};

export default ChapterMapView;
