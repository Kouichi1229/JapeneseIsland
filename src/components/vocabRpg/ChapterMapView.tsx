'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { StageGrid } from './StageGrid';
import { VrpgNavButton } from './VrpgNavButton';
import type { VrpgT } from './text';
import type { VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';

const IslandOverviewCanvas = dynamic(() => import('./IslandOverviewCanvas'), { ssr: false });

export interface ChapterMapViewProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  save: VocabRpgSaveData;
  gold: number;
  onSelectStage: (stageId: string) => void;
  onOpenShop: () => void;
  onExit: () => void;
}

/** 島嶼首頁：浮空島全景、章節資訊、10 小關＋首領＋錯題戰與茶屋入口。 */
export const ChapterMapView: React.FC<ChapterMapViewProps> = ({
  t,
  theme,
  save,
  gold,
  onSelectStage,
  onOpenShop,
  onExit,
}) => (
  <main className="vrpg-shell vrpg-map">
    <div className="vrpg-map-head">
      <div>
        <p className="vrpg-eyebrow">{t('vrpg.island.subtitle')}</p>
        <h1>{t('vrpg.island.name')}</h1>
        <p className="vrpg-sub" style={{ margin: 0, fontSize: 12 }}>
          {t('vrpg.island.chapterName')} · {t('vrpg.island.chapterLevel')}
        </p>
      </div>
      <VrpgNavButton icon="torii" label={t('vrpg.island.backHome')} onClick={onExit} />
    </div>

    <div className="vrpg-map-hero">
      <IslandOverviewCanvas theme={theme} />
      <p className="vrpg-map-hero-note">{t('vrpg.island.description')}</p>
    </div>

    <StageGrid t={t} save={save} onSelectStage={onSelectStage} />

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

export default ChapterMapView;
