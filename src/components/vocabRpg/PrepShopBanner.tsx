'use client';

import React from 'react';
import { CoinPurse } from './CoinPurse';
import type { VrpgT } from './text';

export interface PrepShopBannerProps {
  t: VrpgT;
  gold: number;
  onOpenShop: () => void;
}

/**
 * 行前整備道具屋橫幅：放在難度分頁列右側、關卡清單之前。
 * 按鈕刻意採和風靛藍（藍染）漸層＋鎏金雙線邊框，與朱紅難度分頁形成明確的「選擇難度／進入整備」區隔。
 */
export const PrepShopBanner: React.FC<PrepShopBannerProps> = ({ t, gold, onOpenShop }) => (
  <div className="vrpg-prep-banner">
    <button
      type="button"
      className="vrpg-prep-cta"
      data-vrpg-variant="indigo-gold"
      onClick={onOpenShop}
    >
      <span className="vrpg-prep-cta-icon" aria-hidden="true">
        {/* 行囊＋御守垂結：一眼辨識「整備行囊」而非難度切換。 */}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8.6 8.2V6.6a3.4 3.4 0 0 1 6.8 0v1.6" />
          <path d="M4.6 10.4h14.8l-1.2 8.1a1.6 1.6 0 0 1-1.6 1.4H7.4a1.6 1.6 0 0 1-1.6-1.4z" />
          <path d="M9.2 10.4v2.2a2.8 2.8 0 0 0 5.6 0v-2.2" />
          <path d="M12 15.4v3.4" />
          <path d="m10.4 18.8 1.6-1.3 1.6 1.3" />
        </svg>
      </span>
      <span className="vrpg-prep-cta-text">
        <small>{t('vrpg.map.prepEyebrow')}</small>
        <b>{t('vrpg.map.teaShop')}</b>
      </span>
      <span className="vrpg-prep-cta-arrow" aria-hidden="true">›</span>
    </button>
    <CoinPurse t={t} gold={gold} size="md" />
    <p className="vrpg-prep-sub">{t('vrpg.map.prepSubtitle')}</p>
  </div>
);

export default PrepShopBanner;
