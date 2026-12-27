'use client';

import React from 'react';
import type { VrpgT } from './text';

export interface PrepShopBannerProps {
  t: VrpgT;
  gold: number;
  onOpenShop: () => void;
}

/**
 * 行前整備道具屋橫幅：放在難度分頁列右側、關卡清單之前，
 * 內含高辨識度旅行金幣徽章與功能副標，進島第一眼即可點擊。
 */
export const PrepShopBanner: React.FC<PrepShopBannerProps> = ({ t, gold, onOpenShop }) => (
  <div className="vrpg-prep-banner">
    <button type="button" className="vrpg-prep-cta" onClick={onOpenShop}>
      <span className="vrpg-prep-cta-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 10.5 6 5h12l2 5.5" />
          <path d="M4.5 10.5h15V19a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z" />
          <path d="M9 10.5v2.2a3 3 0 0 0 6 0v-2.2" />
        </svg>
      </span>
      <span className="vrpg-prep-cta-text">
        <small>{t('vrpg.map.prepEyebrow')}</small>
        <b>{t('vrpg.map.teaShop')}</b>
      </span>
    </button>
    <div className="vrpg-coin-badge" role="status" aria-label={`${t('vrpg.map.goldLabel')} ${gold}`}>
      <span className="vrpg-coin-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="8.4" />
          <circle cx="12" cy="12" r="5.2" strokeDasharray="1.6 2.2" />
          <path d="M12 8.6v6.8M9.6 12h4.8" strokeLinecap="round" />
        </svg>
      </span>
      <span className="vrpg-coin-text">
        <small>{t('vrpg.map.goldLabel')}</small>
        <b>{gold.toLocaleString('en-US')}</b>
      </span>
    </div>
    <p className="vrpg-prep-sub">{t('vrpg.map.prepSubtitle')}</p>
  </div>
);

export default PrepShopBanner;
