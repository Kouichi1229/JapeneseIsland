'use client';

import Link from 'next/link';
import { useI18n } from '../../i18n';
import { GameIcon } from '../ui/GameIcons';
import type { ProgressIslandRow } from './progressView';

interface Props {
  rows: ProgressIslandRow[];
  islandsCount: number;
  grammarDone: number;
  grammarTotal: number;
  quizTotal: number;
  stampedCount: number;
  correctCount: number;
  inaccurateCount: number;
  accuracy: number;
  grammarPercent: number;
  quizPercent: number;
  title: string;
  nextTitle: { min: number; title: string; note: string } | undefined;
  promotionText: string;
}

export default function ProgressStatsGrid({
  rows,
  islandsCount,
  grammarDone,
  grammarTotal,
  quizTotal,
  stampedCount,
  correctCount,
  inaccurateCount,
  accuracy,
  grammarPercent,
  quizPercent,
  title,
  nextTitle,
  promotionText,
}: Props) {
  const { t } = useI18n();
  return <section className="progress-stats grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4" aria-label={t('冒險者戰績總覽')}>
    <article className="passport-stat">
      <div className="passport-stat-top">
        <span className="passport-stat-icon" aria-hidden="true"><GameIcon name="book" size={20} /></span>
        <span className="passport-stat-label">掌握句型數</span>
      </div>
      <p className="passport-stat-value"><b>{grammarDone}</b><span>／ {grammarTotal} {t('句型')}</span></p>
      <div className="passport-stat-track" role="presentation"><i style={{ width: `${grammarPercent}%` }} /></div>
      <p className="passport-stat-note">{t('句型圖鑑已點亮')} {grammarPercent}%{t('，全群島共')} {grammarTotal} {t('個句型。')}</p>
    </article>

    <article className="passport-stat">
      <div className="passport-stat-top">
        <span className="passport-stat-icon" aria-hidden="true"><GameIcon name="target" size={20} /></span>
        <span className="passport-stat-label">完成測驗題數</span>
      </div>
      <p className="passport-stat-value"><b>{correctCount}</b><span>{t('題答對')}</span></p>
      <div className="passport-stat-track" role="presentation"><i style={{ width: `${Math.min(100, quizPercent)}%` }} /></div>
      <p className="passport-stat-note">{t('正確率')} <b className="passport-stat-em">{accuracy}%</b> · {t('全群島共')} {quizTotal} {t('題可挑戰。')}</p>
    </article>

    <article className="passport-stat">
      <div className="passport-stat-top">
        <span className="passport-stat-icon" aria-hidden="true"><GameIcon name="pencil" size={20} /></span>
        <span className="passport-stat-label">待複習錯題</span>
      </div>
      <p className="passport-stat-value"><b>{inaccurateCount}</b><span>{t('題待複習')}</span></p>
      <Link href="/review" className="passport-stat-link">前往筆記本複習 →</Link>
      <p className="passport-stat-note">{t('練錯的題目會自動收進錯題複習本，翻一頁就能重新練習。')}</p>
    </article>

    <article className="passport-stat">
      <div className="passport-stat-top">
        <span className="passport-stat-icon" aria-hidden="true"><GameIcon name="medal" size={20} /></span>
        <span className="passport-stat-label">收集島章進度</span>
      </div>
      <p className="passport-stat-value"><b>{stampedCount}</b><span>／ {islandsCount} {t('座')}</span></p>
      <div className="passport-stat-dots" role="presentation">
        {rows.map((row) => <i key={row.island.id} className={row.stamped ? 'is-on' : ''} />)}
      </div>
      <p className="passport-stat-note">
        {t('目前稱號「{title}」').replace('{title}', t(title))}{nextTitle ? ` · ${promotionText}` : ''}
      </p>
    </article>
  </section>;
}
