'use client';

import React from 'react';
import type { VrpgT } from './text';
import type { VocabRpgZoneId } from './zones';

const CHAPTER_SEAL: Record<VocabRpgZoneId, string> = { low: 'I', mid: 'II', high: 'III' };

export interface VrpgMapHeaderProps {
  t: VrpgT;
  zone: VocabRpgZoneId;
  chapterNameKey: string;
  chapterLevelKey: string;
}

/**
 * 和風奇幻標題區：朱紅金邊小徽章＋放大墨色島名＋章節印章與裝飾線，
 * 副標改成易讀的捲軸膠囊，與右側「回到群島地圖」形成對稱重心。
 */
export const VrpgMapHeader: React.FC<VrpgMapHeaderProps> = ({ t, zone, chapterNameKey, chapterLevelKey }) => (
  <div className="vrpg-map-title">
    <span className="vrpg-title-badge">{t('vrpg.island.subtitle')}</span>
    <div className="vrpg-title-row">
      <h1 className="vrpg-title-name">{t('vrpg.island.name')}</h1>
      <span className="vrpg-title-rule" aria-hidden="true" />
      <span className="vrpg-title-seal" aria-hidden="true">{CHAPTER_SEAL[zone]}</span>
    </div>
    <p className="vrpg-title-scroll">
      <span className="vrpg-title-scroll-knot" aria-hidden="true" />
      {t(chapterNameKey)} · {t(chapterLevelKey)}
    </p>
  </div>
);

export default VrpgMapHeader;
