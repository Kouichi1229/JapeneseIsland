'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { formatSavedAt } from '../../features/progress/selectors/progressFormatting';
import { useI18n } from '../../i18n';
import { OKINAWA_INN_BOOKMARK, OKINAWA_INN_BOOKMARK_COPY } from '../../data/okinawa/innBookmark';
import { useOkinawaInnBookmark } from '../../features/okinawa/hooks/useOkinawaInnBookmark';
import GoshuinSvg from '../culture/GoshuinSvg';
import OkinawaInnBookmarkSvg from '../culture/OkinawaInnBookmarkSvg';
import KanazawaCertificateSection from './KanazawaCertificateSection';
import ShirakawaCertificateSection from './ShirakawaCertificateSection';
import { GameIcon } from '../ui/GameIcons';
import { seasonIcon, type GoshuinViewEntry, type PassportTab, type ProgressIslandRow } from './progressView';

interface Props {
  islandsCount: number;
  title: string;
  promotionText: string;
  coins: number;
  updatedAt: string;
  mounted: boolean;
  completionPercent: number;
  stampedCount: number;
  goshuinEntries: GoshuinViewEntry[];
  rows: ProgressIslandRow[];
  passportTab: PassportTab;
  onTabChange: (tab: PassportTab) => void;
  onZoomGoshuin: (shrineId: string) => void;
  /** 冒險者護照是否已收藏金澤見習證書。 */
  certificateOwned?: boolean;
  /** 冒險者護照是否已收藏白川鄉點燈見證御朱印。 */
  shirakawaCertificateOwned?: boolean;
  /** 冒險者護照是否已收藏白川鄉金色合掌印章。 */
  shirakawaGoldSealOwned?: boolean;
}

/** 手機橫向掌機模式：一屏雙欄，不與下方長版護照同時顯示。 */
export default function ProgressHandheldPassport({
  islandsCount,
  title,
  promotionText,
  coins,
  updatedAt,
  mounted,
  completionPercent,
  stampedCount,
  goshuinEntries,
  rows,
  passportTab,
  onTabChange,
  onZoomGoshuin,
  certificateOwned = false,
  shirakawaCertificateOwned = false,
  shirakawaGoldSealOwned = false,
}: Props) {
  const { t, locale } = useI18n();
  const bookmark = useOkinawaInnBookmark();
  const isEn = locale === 'en';
  const bookmarkTitle = isEn ? OKINAWA_INN_BOOKMARK.titleEn : OKINAWA_INN_BOOKMARK.titleZh;
  const bookmarkNote = bookmark.unlocked
    ? (isEn ? OKINAWA_INN_BOOKMARK_COPY.statusNoteEn : OKINAWA_INN_BOOKMARK_COPY.statusNoteZh)
    : (isEn ? OKINAWA_INN_BOOKMARK_COPY.lockedNoteEn : OKINAWA_INN_BOOKMARK_COPY.lockedNoteZh);
  return <section className="progress-handheld" aria-label={t('冒險者護照掌機模式')}>
    <header className="progress-handheld-top">
      <Link href="/" className="progress-handheld-back">← 返回群島地圖</Link>
      <div className="progress-handheld-heading">
        <p>{t('冒險者護照')}</p>
        <h1>{t('冒險者護照')}</h1>
      </div>
      <div className="progress-handheld-top-chips">
        <span><GameIcon name="medal" size={13} />{t(title)}</span>
        <span><GameIcon name="coin" size={13} />{coins}</span>
      </div>
    </header>

    <div className="progress-handheld-body">
      <aside className="progress-handheld-left" aria-label={t('冒險者摘要')}>
        <div className="progress-handheld-badge">
          <span>冒險者等級</span>
          <strong>{t(title)}</strong>
          <small>{promotionText}</small>
        </div>
        <div className="progress-handheld-metrics">
          <div><span><GameIcon name="coin" size={13} />金幣</span><b>{coins}</b></div>
          <div><span><GameIcon name="clock" size={13} />{t('最後存檔')}</span><b>{mounted ? formatSavedAt(updatedAt) : '—'}</b></div>
        </div>
        <div className="progress-handheld-ring-wrap">
          <div
            className="progress-handheld-ring"
            style={{ '--pct': `${completionPercent * 3.6}deg` } as CSSProperties}
            role="img"
            aria-label={`全島制霸進度 ${completionPercent}%`}
          >
            <span><b>{stampedCount}</b><small>／{islandsCount}</small></span>
          </div>
          <p>{t('全島制霸')} {completionPercent}%</p>
        </div>
      </aside>

      <div className="progress-handheld-right">
        <div className="progress-handheld-tabs" role="tablist" aria-label={t('護照分頁')}>
          <button
            type="button"
            role="tab"
            aria-selected={passportTab === 'goshuin'}
            className={passportTab === 'goshuin' ? 'is-active' : ''}
            onClick={() => onTabChange('goshuin')}
          >御朱印收集冊 <b>{goshuinEntries.length}</b></button>
          <button
            type="button"
            role="tab"
            aria-selected={passportTab === 'stamps'}
            className={passportTab === 'stamps' ? 'is-active' : ''}
            onClick={() => onTabChange('stamps')}
          >島嶼印章牆 <b>{stampedCount}/{islandsCount}</b></button>
          <button
            type="button"
            role="tab"
            aria-selected={passportTab === 'bookmark'}
            className={passportTab === 'bookmark' ? 'is-active' : ''}
            onClick={() => onTabChange('bookmark')}
          >{t('旅宿書籤')} <b>{(bookmark.unlocked ? 1 : 0) + (certificateOwned ? 1 : 0)}</b></button>
        </div>

        <div className="progress-handheld-panel" role="tabpanel">
          {passportTab === 'goshuin'
            ? (goshuinEntries.length === 0
              ? <p className="progress-handheld-empty">{t('還沒有文化御朱印。前往神社與御朱印島完成參拜，或到日本地理觀光島連續答對 3 題。')}</p>
              : <div className="progress-handheld-goshuin">
                {goshuinEntries.map(({ record, display }) => (
                  <button
                    type="button"
                    key={record.shrineId}
                    className={`progress-handheld-goshuin-card ${display.source === 'geography-master' ? 'is-master' : ''}`}
                    onClick={() => onZoomGoshuin(record.shrineId)}
                    aria-label={`放大檢視 ${display.title} 御朱印`}
                  >
                    <GoshuinSvg style={display.style} eraLabel={record.eraLabel} title={display.title} compact />
                    <span><strong>{display.title}</strong><small>{record.eraLabel}</small></span>
                  </button>
                ))}
              </div>)
            : passportTab === 'bookmark'
              ? <div className="progress-handheld-keepsakes">
                <div className={`progress-handheld-bookmark ${bookmark.unlocked ? 'is-unlocked' : 'is-locked'}`}>
                  <OkinawaInnBookmarkSvg />
                  <div>
                    <strong>{bookmarkTitle}</strong>
                    <small>
                      <GameIcon name={bookmark.unlocked ? 'check' : 'lock'} size={12} />
                      {bookmark.unlocked ? t('已解鎖') : t('尚未解鎖')} · {bookmark.actsCompleted}/{bookmark.actsTotal}
                    </small>
                    <p>{bookmarkNote}</p>
                  </div>
                </div>
                <KanazawaCertificateSection owned={certificateOwned} compact />
                <ShirakawaCertificateSection owned={shirakawaCertificateOwned} goldSealOwned={shirakawaGoldSealOwned} compact />
              </div>
              : <div className="progress-handheld-stamps">
              {rows.map((row) => (
                <article
                  key={row.island.id}
                  className={`progress-handheld-stamp ${row.stamped ? 'is-earned' : ''}`}
                  style={{ '--island-accent': row.island.themeColor } as CSSProperties}
                >
                  <span className="progress-handheld-stamp-icon" aria-hidden="true"><GameIcon name={seasonIcon(row.island)} size={13} /></span>
                  <div>
                    <strong>{row.island.name}</strong>
                    <small>{row.percent}% · {row.stamped ? '御朱印已收集' : '尚未蓋章'}</small>
                  </div>
                  <i aria-hidden="true" />
                </article>
              ))}
            </div>}
        </div>
      </div>
    </div>
  </section>;
}
