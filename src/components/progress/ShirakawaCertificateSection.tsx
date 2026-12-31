'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SHIRAKAWA_CERTIFICATE } from '../../data/shirakawa/stamps';
import { useI18n } from '../../i18n';
import { GameIcon } from '../ui/GameIcons';

/** 和紙點燈紀念證書小圖：純 CSS 疊字與朱紅方印，不新增 public/ 素材。 */
function CertificateArt() {
  return <div className="kanazawa-certificate-art" aria-hidden="true">
    <span className="kanazawa-certificate-art-emoji">{SHIRAKAWA_CERTIFICATE.emoji}</span>
    <span className="kanazawa-certificate-art-title" lang="ja">{SHIRAKAWA_CERTIFICATE.sealJa}</span>
    <span className="kanazawa-certificate-art-seal" lang="ja">{SHIRAKAWA_CERTIFICATE.sealJa}</span>
  </div>;
}

/**
 * 冒險者護照的「白川鄉冬夜・和紙點燈紀念證書」展示區。
 * 只讀取既有紀念品欄位（purchasedSouvenirIds），證書本身不新增任何存檔 key。
 */
export default function ShirakawaCertificateSection({
  owned,
  compact = false,
}: {
  owned: boolean;
  /** 手機掌機護照：只畫一張卡片，不加區塊標頭。 */
  compact?: boolean;
}) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const isEn = locale === 'en';
  const title = isEn ? SHIRAKAWA_CERTIFICATE.titleEn : SHIRAKAWA_CERTIFICATE.titleZh;
  const subtitle = isEn ? SHIRAKAWA_CERTIFICATE.subtitleEn : SHIRAKAWA_CERTIFICATE.subtitleZh;
  const description = isEn ? SHIRAKAWA_CERTIFICATE.descriptionEn : SHIRAKAWA_CERTIFICATE.descriptionZh;
  const lockedHint = isEn ? SHIRAKAWA_CERTIFICATE.lockedHintEn : SHIRAKAWA_CERTIFICATE.lockedHintZh;
  const status = isEn ? SHIRAKAWA_CERTIFICATE.statusEn : SHIRAKAWA_CERTIFICATE.statusZh;

  const card = owned
    ? <button type="button" className="inn-bookmark-card kanazawa-certificate-card" onClick={() => setOpen(true)} aria-label={title}>
      <CertificateArt />
      <span className="inn-bookmark-meta">
        <strong>{title}</strong>
        <small>{subtitle}</small>
      </span>
    </button>
    : <div className="inn-bookmark-card kanazawa-certificate-card is-locked" aria-disabled="true">
      <CertificateArt />
      <div className="inn-bookmark-lock">
        <span className="inn-bookmark-lock-icon" aria-hidden="true"><GameIcon name="lock" size={18} /></span>
        <strong>{t('尚未解鎖')}</strong>
        <p>{lockedHint}</p>
      </div>
    </div>;

  const modal = open && owned && <div className="daily-modal-backdrop" role="presentation" onClick={() => setOpen(false)}>
    <section
      className="daily-modal kanazawa-certificate-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shirakawa-certificate-passport-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={() => setOpen(false)} aria-label={t('關閉')}>×</button>
      <p className="eyebrow">{isEn ? SHIRAKAWA_CERTIFICATE.eyebrowEn : SHIRAKAWA_CERTIFICATE.eyebrow}</p>
      <h2 id="shirakawa-certificate-passport-title">{title}</h2>
      <p className="inn-bookmark-zoom-sub">{subtitle}</p>
      <div className="kanazawa-certificate-zoom"><CertificateArt /></div>
      <p className="inn-bookmark-zoom-desc">{description}</p>
      <p className="inn-bookmark-zoom-note"><GameIcon name="check" size={14} /> {status}</p>
      <Link className="kanazawa-certificate-review" href={SHIRAKAWA_CERTIFICATE.reviewHref}>
        <GameIcon name="arrowRight" size={14} /> {isEn ? SHIRAKAWA_CERTIFICATE.reviewEn : SHIRAKAWA_CERTIFICATE.reviewZh}
      </Link>
    </section>
  </div>;

  if (compact) return <>
    <div className={`progress-handheld-certificate ${owned ? 'is-unlocked' : 'is-locked'}`}>{card}</div>
    {modal}
  </>;

  return <section className="inn-bookmark-wall kanazawa-certificate-wall" aria-label={title}>
    <div className="stamp-wall-head">
      <div>
        <p className="progress-eyebrow">{isEn ? SHIRAKAWA_CERTIFICATE.eyebrowEn : SHIRAKAWA_CERTIFICATE.eyebrow}</p>
        <h2>{isEn ? SHIRAKAWA_CERTIFICATE.sectionTitleEn : SHIRAKAWA_CERTIFICATE.sectionTitleZh}</h2>
        <p className="progress-section-copy">
          {isEn ? SHIRAKAWA_CERTIFICATE.sectionCopyEn : SHIRAKAWA_CERTIFICATE.sectionCopyZh}
        </p>
      </div>
      <div className="stamp-wall-total">
        <span aria-hidden="true"><GameIcon name={owned ? 'scroll' : 'lock'} size={18} /></span>
        <b>{owned ? 1 : 0}</b>
        <span>/ {SHIRAKAWA_CERTIFICATE.total}</span>
      </div>
    </div>

    <div className={`inn-bookmark-spot ${owned ? 'is-unlocked' : 'is-locked'}`}>
      {card}
      <aside className="inn-bookmark-status" aria-live="polite">
        <span className={`inn-bookmark-pill ${owned ? 'is-on' : ''}`}>
          <GameIcon name={owned ? 'check' : 'lock'} size={13} />
          {owned ? t('已解鎖') : t('尚未解鎖')}
        </span>
        <p>{owned ? status : lockedHint}</p>
      </aside>
    </div>

    {modal}
  </section>;
}
