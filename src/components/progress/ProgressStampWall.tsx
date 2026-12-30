'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { useI18n } from '../../i18n';
import { GameIcon } from '../ui/GameIcons';
import { seasonIcon, type ProgressRegionGroup } from './progressView';

interface Props {
  islandsCount: number;
  stampedCount: number;
  groups: ProgressRegionGroup[];
}

export default function ProgressStampWall({ islandsCount, stampedCount, groups }: Props) {
  const { t } = useI18n();
  return <section className="stamp-wall" aria-label={`${islandsCount} ${t('島御朱印集章牆')}`}>
    <div className="stamp-wall-head">
      <div>
        <p className="progress-eyebrow">GOSHUIN STAMP RALLY · 御朱印ラリー</p>
        <h2>{islandsCount} {t('島・御朱印集章牆')}</h2>
        <p className="progress-section-copy">
          完成一座島的全部測驗即可蓋上島章；秘境島則以景點打卡集滿。點開卡片就能回到島上繼續旅程。
        </p>
      </div>
      <div className="stamp-wall-total">
        <span aria-hidden="true"><GameIcon name="medal" size={18} /></span>
        <b>{stampedCount}</b>
        <span>／ {islandsCount} 枚</span>
      </div>
    </div>

    {groups.map((group) => (
      <div className="stamp-group" key={group.key}>
        <div className="stamp-group-head">
          <h3>
            {group.label}
            <small lang="ja">{group.kana}</small>
          </h3>
          <span className="stamp-group-count">{group.stamped} / {group.rows.length} 枚</span>
        </div>
        <p className="stamp-group-note">{group.note}</p>

        <div className="stamp-grid grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {group.rows.map((row) => (
            <article
              key={row.island.id}
              className={`stamp-card ${row.stamped ? 'is-earned' : ''}`}
              style={{ '--island-accent': row.island.themeColor } as CSSProperties}
            >
              {row.stamped && (
                <span className="stamp-seal" role="img" aria-label={t('已獲得島章')}>
                  <b>島章</b>
                  <small>達成</small>
                </span>
              )}

              <header className="stamp-card-head">
                <span className="stamp-season" aria-hidden="true"><GameIcon name={seasonIcon(row.island)} size={16} /></span>
                <div className="stamp-card-title">
                  <h4>{row.island.name}</h4>
                  <p>{row.island.prefecture}</p>
                </div>
              </header>

              <p className="stamp-card-sub">{row.island.subtitle}</p>

              <div className="stamp-card-tags">
                <span className="stamp-chip"><GameIcon name="pin" size={12} />{row.island.landmarkName}</span>
              </div>

              <div className="stamp-card-progress">
                <div className="stamp-progress-row">
                  <span>
                    {row.totals
                      ? `${t('句型')} ${row.grammarDone}/${row.totals.grammar} · ${t('測驗')} ${row.quizDone}/${row.totals.quizzes}`
                      : `${t('景點打卡')} ${row.spotDone}/${row.island.spots.length}`}
                  </span>
                  <b>{row.percent}%</b>
                </div>
                <div className="stamp-track" role="presentation"><i style={{ width: `${row.percent}%` }} /></div>
              </div>

              <footer className="stamp-card-foot">
                <span className={`stamp-state ${row.stamped ? 'is-stamped' : ''}`}>
                  {row.stamped ? <><GameIcon name="medal" size={13} /> 御朱印已收集</> : '尚未蓋章'}
                </span>
                <Link href={`/island/${row.island.id}`} className="stamp-enter">
                  {row.island.hidden ? <><GameIcon name="map" size={13} /> 前往觀光 <GameIcon name="arrowRight" size={12} /></> : <><GameIcon name="book" size={13} /> 進入學習 <GameIcon name="arrowRight" size={12} /></>}
                </Link>
              </footer>
            </article>
          ))}
        </div>
      </div>
    ))}
  </section>;
}
