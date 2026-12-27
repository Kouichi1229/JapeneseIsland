'use client';

import React from 'react';
import type { VrpgT } from './text';

export interface CoinPurseProps {
  t: VrpgT;
  gold: number;
  /** `lg` 用於行前整備頁右上角，與地圖橫幅共用同一組金幣視覺語言。 */
  size?: 'md' | 'lg';
  className?: string;
}

/**
 * 立體金幣＋鎏金邊框數字膠囊：主地圖行前整備橫幅與整備頁右上角共用，
 * 千分位數字以 tabular-nums 對齊，避免每次結算跳動。
 */
export const CoinPurse: React.FC<CoinPurseProps> = ({ t, gold, size = 'md', className }) => {
  const amount = gold.toLocaleString('en-US');
  return (
    <div
      className={`vrpg-coin-badge vrpg-coin-purse${size === 'lg' ? ' lg' : ''}${className ? ` ${className}` : ''}`}
      role="status"
      aria-label={`${t('vrpg.map.goldLabel')} ${amount}`}
      data-vrpg-coin-purse={size}
    >
      <span className="vrpg-coin-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="8.4" />
          <circle cx="12" cy="12" r="5.2" strokeDasharray="1.6 2.2" />
          <path d="M12 8.6v6.8M9.6 12h4.8" strokeLinecap="round" />
        </svg>
      </span>
      <span className="vrpg-coin-text">
        <small>{t('vrpg.map.goldLabel')}</small>
        <b>{amount}</b>
      </span>
    </div>
  );
};

export default CoinPurse;
