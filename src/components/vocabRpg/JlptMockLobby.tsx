'use client';

import React from 'react';
import type { VrpgT } from './text';
import type { JlptMockLevel } from '../../features/vocabRpg/jlptMockTypes';

export interface JlptMockLobbyProps {
  t: VrpgT;
  timed: boolean;
  onToggleTimed: (timed: boolean) => void;
  onStartExam: (level: JlptMockLevel) => void;
}

interface MockLevelCardDef {
  level: JlptMockLevel;
  badge: string;
  titleKey: string;
  metaKey: string;
  descKey: string;
}

const MOCK_LEVEL_CARDS: readonly MockLevelCardDef[] = [
  {
    level: 'N3',
    badge: 'N3',
    titleKey: 'vrpg.mock.cardN3Title',
    metaKey: 'vrpg.mock.cardN3Meta',
    descKey: 'vrpg.mock.cardN3Desc',
  },
  {
    level: 'N2',
    badge: 'N2',
    titleKey: 'vrpg.mock.cardN2Title',
    metaKey: 'vrpg.mock.cardN2Meta',
    descKey: 'vrpg.mock.cardN2Desc',
  },
  {
    level: 'N1',
    badge: 'N1',
    titleKey: 'vrpg.mock.cardN1Title',
    metaKey: 'vrpg.mock.cardN1Meta',
    descKey: 'vrpg.mock.cardN1Desc',
  },
];

/** JLPT 模擬試卷級別選擇大廳：計時切換開關 + N3／N2／N1 三張和風等級卡片。 */
export const JlptMockLobby: React.FC<JlptMockLobbyProps> = ({
  t,
  timed,
  onToggleTimed,
  onStartExam,
}) => (
  <section className="vrpg-mock-lobby" aria-label={t('vrpg.mock.lobbyTitle')}>
    <div className="vrpg-card vrpg-mock-lobby-bar">
      <div className="vrpg-mock-lobby-copy">
        <h2 className="vrpg-mock-lobby-title">{t('vrpg.mock.lobbyTitle')}</h2>
        <p className="vrpg-mock-lobby-sub">{t('vrpg.mock.lobbySubtitle')}</p>
      </div>
      <div className="vrpg-mock-mode-switch" role="group" aria-label={t('vrpg.mock.modeLabel')}>
        <button
          type="button"
          className={`vrpg-mock-mode-btn${!timed ? ' active' : ''}`}
          aria-pressed={!timed}
          onClick={() => onToggleTimed(false)}
        >
          {t('vrpg.mock.modeFree')}
        </button>
        <button
          type="button"
          className={`vrpg-mock-mode-btn${timed ? ' active' : ''}`}
          aria-pressed={timed}
          onClick={() => onToggleTimed(true)}
        >
          {t('vrpg.mock.modeTimed')}
        </button>
      </div>
    </div>
    <p className="vrpg-mock-mode-hint">{t(timed ? 'vrpg.mock.timedHintOn' : 'vrpg.mock.timedHintOff')}</p>

    <div className="vrpg-mock-cards">
      {MOCK_LEVEL_CARDS.map((card) => (
        <article key={card.level} className={`vrpg-card vrpg-mock-card level-${card.level.toLowerCase()}`}>
          <div className="vrpg-mock-card-head">
            <span className="vrpg-mock-seal" aria-hidden="true">{card.badge}</span>
            <h3 className="vrpg-mock-card-title">{t(card.titleKey)}</h3>
          </div>
          <p className="vrpg-mock-card-meta">{t(card.metaKey)}</p>
          <p className="vrpg-mock-card-desc">{t(card.descKey)}</p>
          <button
            type="button"
            className="vrpg-btn vrpg-btn-primary vrpg-mock-start-btn"
            onClick={() => onStartExam(card.level)}
          >
            {t('vrpg.mock.startExam')}
          </button>
        </article>
      ))}
    </div>
  </section>
);

export default JlptMockLobby;
