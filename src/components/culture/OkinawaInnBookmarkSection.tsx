'use client';

import { useState } from 'react';
import { OKINAWA_INN_BOOKMARK, OKINAWA_INN_BOOKMARK_COPY } from '../../data/okinawa/innBookmark';
import { useOkinawaInnBookmark } from '../../features/okinawa/hooks/useOkinawaInnBookmark';
import { useI18n } from '../../i18n';
import { GameIcon } from '../ui/GameIcons';
import OkinawaInnBookmarkSvg from './OkinawaInnBookmarkSvg';

/** 冒險者護照的「旅宿記念の栞」展示區：被動讀取沖繩民宿進度，不寫入任何存檔。 */
export default function OkinawaInnBookmarkSection() {
  const { t, locale } = useI18n();
  const { unlocked, actsCompleted, actsTotal } = useOkinawaInnBookmark();
  const [open, setOpen] = useState(false);
  const isEn = locale === 'en';
  const title = isEn ? OKINAWA_INN_BOOKMARK.titleEn : OKINAWA_INN_BOOKMARK.titleZh;
  const subtitle = isEn ? OKINAWA_INN_BOOKMARK.subtitleEn : OKINAWA_INN_BOOKMARK.subtitleZh;
  const description = isEn ? OKINAWA_INN_BOOKMARK.descriptionEn : OKINAWA_INN_BOOKMARK.descriptionZh;
  const lockedHint = isEn ? OKINAWA_INN_BOOKMARK.lockedHintEn : OKINAWA_INN_BOOKMARK.lockedHintZh;

  return <section className="inn-bookmark-wall" aria-label={t('旅宿記念の栞')}>
    <div className="stamp-wall-head">
      <div>
        <p className="progress-eyebrow">INN KEEPSAKE · 旅宿記念の栞</p>
        <h2>{t('旅宿記念の栞（住宿紀念書籤）')}</h2>
        <p className="progress-section-copy">
          {isEn ? OKINAWA_INN_BOOKMARK_COPY.sectionCopyEn : OKINAWA_INN_BOOKMARK_COPY.sectionCopyZh}
        </p>
      </div>
      <div className="stamp-wall-total">
        <span aria-hidden="true"><GameIcon name={unlocked ? 'bookmark' : 'lock'} size={18} /></span>
        <b>{unlocked ? 1 : 0}</b>
        <span>/ 1</span>
      </div>
    </div>

    <div className={`inn-bookmark-spot ${unlocked ? 'is-unlocked' : 'is-locked'}`}>
      {unlocked
        ? <button
          type="button"
          className="inn-bookmark-card"
          onClick={() => setOpen(true)}
          aria-label={t('放大檢視三線書籤')}
        >
          <OkinawaInnBookmarkSvg />
          <span className="inn-bookmark-meta">
            <strong>{title}</strong>
            <small>{subtitle}</small>
          </span>
        </button>
        : <div className="inn-bookmark-card" aria-disabled="true">
          <OkinawaInnBookmarkSvg />
          <div className="inn-bookmark-lock">
            <span className="inn-bookmark-lock-icon" aria-hidden="true"><GameIcon name="lock" size={18} /></span>
            <strong>{t('尚未解鎖')}</strong>
            <p>{lockedHint}</p>
          </div>
        </div>}

      <aside className="inn-bookmark-status" aria-live="polite">
        <span className={`inn-bookmark-pill ${unlocked ? 'is-on' : ''}`}>
          <GameIcon name={unlocked ? 'check' : 'lock'} size={13} />
          {unlocked ? t('已解鎖') : t('尚未解鎖')}
        </span>
        <b>{actsCompleted}/{actsTotal}</b>
        <p>{unlocked
          ? (isEn ? OKINAWA_INN_BOOKMARK_COPY.statusNoteEn : OKINAWA_INN_BOOKMARK_COPY.statusNoteZh)
          : (isEn ? OKINAWA_INN_BOOKMARK_COPY.lockedNoteEn : OKINAWA_INN_BOOKMARK_COPY.lockedNoteZh)}</p>
      </aside>
    </div>

    {open && unlocked && <div className="daily-modal-backdrop" role="presentation" onClick={() => setOpen(false)}>
      <section
        className="daily-modal inn-bookmark-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="inn-bookmark-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="daily-modal-close" onClick={() => setOpen(false)} aria-label={t('關閉書籤檢視')}>×</button>
        <p className="eyebrow">INN KEEPSAKE · 旅宿記念の栞</p>
        <h2 id="inn-bookmark-title">{OKINAWA_INN_BOOKMARK.titleJa}</h2>
        <p className="inn-bookmark-zoom-sub">{subtitle}</p>
        <div className="inn-bookmark-zoom-figure"><OkinawaInnBookmarkSvg /></div>
        <p className="inn-bookmark-zoom-desc">{description}</p>
        <p className="inn-bookmark-zoom-note"><GameIcon name="bookmark" size={14} /> {isEn ? OKINAWA_INN_BOOKMARK_COPY.statusNoteEn : OKINAWA_INN_BOOKMARK_COPY.statusNoteZh}</p>
      </section>
    </div>}
  </section>;
}
