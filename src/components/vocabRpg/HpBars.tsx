import React from 'react';
import type { VrpgT } from './text';

export interface HpBarsProps {
  t: VrpgT;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  enemyName: string;
}

function ratio(value: number, max: number): number {
  if (max <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((value / max) * 100)));
}

/**
 * 雙方血條：固定貼齊 3D 戰場上緣左右兩側（各 42% 寬），
 * 不跟隨模型浮動，避免手機直向時飛出畫面。
 */
export const HpBars: React.FC<HpBarsProps> = ({
  t,
  playerHp,
  playerMaxHp,
  enemyHp,
  enemyMaxHp,
  enemyName,
}) => (
  <div className="vrpg-hp-bars" aria-live="polite">
    <div className="vrpg-hp player">
      <div className="vrpg-hp-label">
        <span>{t('vrpg.battle.playerHp')}</span>
        <span>{Math.max(0, playerHp)} / {playerMaxHp}</span>
      </div>
      <div className="vrpg-hp-track" role="progressbar" aria-valuenow={Math.max(0, playerHp)} aria-valuemin={0} aria-valuemax={playerMaxHp} aria-label={t('vrpg.battle.playerHp')}>
        <i style={{ width: `${ratio(playerHp, playerMaxHp)}%` }} />
      </div>
    </div>
    <div className="vrpg-hp enemy">
      <div className="vrpg-enemy-plate">
        <span className="vrpg-enemy-plate-rank" aria-hidden="true">{t('vrpg.battle.yokaiRank')}</span>
        <span className="vrpg-enemy-plate-name font-serif font-extrabold tracking-wider">{enemyName}</span>
        <span className="vrpg-enemy-plate-tag">{t('vrpg.battle.yokaiPlate')}</span>
      </div>
      <div className="vrpg-hp-label">
        <span>{t('vrpg.battle.enemyHp')}</span>
        <span>{Math.max(0, enemyHp)} / {enemyMaxHp}</span>
      </div>
      <div className="vrpg-hp-track" role="progressbar" aria-valuenow={Math.max(0, enemyHp)} aria-valuemin={0} aria-valuemax={enemyMaxHp} aria-label={t('vrpg.battle.enemyHp')}>
        <i style={{ width: `${ratio(enemyHp, enemyMaxHp)}%` }} />
      </div>
    </div>
  </div>
);
