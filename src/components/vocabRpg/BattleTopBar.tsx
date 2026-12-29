import React from 'react';
import { CoinPurse } from './CoinPurse';
import type { VrpgT } from './text';

export interface BattleTopBarProps {
  t: VrpgT;
  progress: { current: number; total: number };
  combo: number;
  /** 連擊達門檻時改用金橘火焰徽章的 FEVER 文案。 */
  reachedFever: boolean;
  onRetreat: () => void;
  /** 旅行金幣；僅短螢幕橫式顯示，讓金幣與血量、格數同在一屏。 */
  gold?: number;
}

function RetreatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="vrpg-retreat-icon" focusable="false">
      <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 12h9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="m9.5 8 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ScrollIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="vrpg-stage-scroll-icon" focusable="false">
      <path d="M7 4h12v13H7z" fill="currentColor" opacity="0.22" />
      <path d="M7 4h12v13H7zM5 17h14a2 2 0 0 1 0 3H5a2 2 0 0 1 0-3Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M10 8h6M10 11h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function FlameIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="vrpg-combo-flame-icon" focusable="false">
      <path
        d="M12 2c1.6 3.2.4 4.8-1 6.4-1.3 1.5-2.6 2.9-2.6 5.1 0 2.9 2.4 5.2 5.6 5.2s5.6-2.3 5.6-5.2c0-3.6-2.7-5.4-4.2-8.3-.6 1.5-.9 2.5-1.4 3.2-.6-1.4-.9-3.6-2-6.4Z"
        fill="currentColor"
      />
      <path d="M12 20.5c-2 0-3.5-1.3-3.5-3.1 0-1.6 1.2-2.5 2.2-3.6.5 1 1 1.4 1.6 2 .7-1 1.1-2.1 1.6-3.1 1.4 1.2 2.6 2.6 2.6 4.7 0 1.8-1.5 3.1-4.5 3.1Z" fill="#FFF8E7" opacity="0.92" />
    </svg>
  );
}

/** 戰鬥頂列：朱紅撤退印章、和風卷軸關卡進度牌與金橘火焰連擊徽章。 */
export const BattleTopBar: React.FC<BattleTopBarProps> = ({
  t,
  progress,
  combo,
  reachedFever,
  onRetreat,
  gold,
}) => (
  <header className="vrpg-topbar">
    <button
      type="button"
      className="vrpg-retreat-btn"
      onClick={onRetreat}
      aria-label={t('vrpg.battle.retreat')}
      title={t('vrpg.battle.retreat')}
    >
      <RetreatIcon />
      <span className="vrpg-retreat-label font-serif font-extrabold tracking-wider">{t('vrpg.battle.retreat')}</span>
    </button>

    <span className="vrpg-stage-scroll">
      <ScrollIcon />
      <span className="vrpg-stage-scroll-text font-serif font-extrabold tracking-wider">
        {t('vrpg.battle.stageProgress', progress)}
      </span>
    </span>

    {typeof gold === 'number' ? <CoinPurse t={t} gold={gold} className="vrpg-battle-coins" /> : null}

    <span className={reachedFever ? 'vrpg-combo-flame fever' : 'vrpg-combo-flame'}>
      <FlameIcon />
      <span className="vrpg-combo-flame-text font-serif font-extrabold tracking-wider">
        {reachedFever ? t('vrpg.battle.fever') : t('vrpg.battle.combo', { count: combo })}
      </span>
    </span>
  </header>
);

export default BattleTopBar;
