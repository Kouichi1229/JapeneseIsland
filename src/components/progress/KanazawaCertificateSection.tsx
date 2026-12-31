'use client';

import Link from 'next/link';
import { useState } from 'react';
import { KANAZAWA_CERTIFICATE } from '../../data/keigo/certificate';
import { useI18nOrDefault } from '../../i18n';
import { GameIcon } from '../ui/GameIcons';

/** 和紙證書小圖：純 CSS 疊字與朱紅方印，不新增 public/ 素材。 */
function CertificateArt() {
  return <div className="kanazawa-certificate-art" aria-hidden="true">
    <span className="kanazawa-certificate-art-emoji">{KANAZAWA_CERTIFICATE.emoji}</span>
    <span className="kanazawa-certificate-art-title" lang="ja">{KANAZAWA_CERTIFICATE.sealJa}</span>
    <span className="kanazawa-certificate-art-seal" lang="ja">{KANAZAWA_CERTIFICATE.sealJa.slice(-4)}</span>
  </div>;
}

/**
 * 冒險者護照的「金澤茶屋街・見習修了證書」展示區。
 * 只讀取既有紀念品欄位（purchasedSouvenirIds），證書本身不新增任何存檔 key。
 */
export default function KanazawaCertificateSection({
  owned,
  compact = false,
}: {
  owned: boolean;
  /** 手機掌機護照：只畫一張卡片，不加區塊標頭。 */
  compact?: boolean;
}) {
  const { t, locale } = useI18nOrDefault();
  const [open, setOpen] = useState(false);
  const isEn = locale === 'en';
  const title = isEn ? KANAZAWA_CERTIFICATE.titleEn : KANAZAWA_CERTIFICATE.titleZh;
  const subtitle = isEn ? KANAZAWA_CERTIFICATE.subtitleEn : KANAZAWA_CERTIFICATE.subtitleZh;
  const description = isEn ? KANAZAWA_CERTIFICATE.descriptionEn : KANAZAWA_CERTIFICATE.descriptionZh;
  const lockedHint = isEn ? KANAZAWA_CERTIFICATE.lockedHintEn : KANAZAWA_CERTIFICATE.lockedHintZh;
  const status = isEn ? KANAZAWA_CERTIFICATE.statusEn : KANAZAWA_CERTIFICATE.statusZh;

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
      aria-labelledby="kanazawa-certificate-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={() => setOpen(false)} aria-label={t('關閉')}>×</button>
      <p className="eyebrow">{KANAZAWA_CERTIFICATE.eyebrow}</p>
      <h2 id="kanazawa-certificate-title">{title}</h2>
      <p className="inn-bookmark-zoom-sub">{subtitle}</p>
      <div className="kanazawa-certificate-zoom"><CertificateArt /></div>
      <p className="inn-bookmark-zoom-desc">{description}</p>
      <p className="inn-bookmark-zoom-note"><GameIcon name="check" size={14} /> {status}</p>
      <Link className="kanazawa-certificate-review" href={KANAZAWA_CERTIFICATE.reviewHref}>
        <GameIcon name="arrowRight" size={14} /> {isEn ? KANAZAWA_CERTIFICATE.reviewEn : KANAZAWA_CERTIFICATE.reviewZh}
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
        <p className="progress-eyebrow">{KANAZAWA_CERTIFICATE.eyebrow}</p>
        <h2>{isEn ? KANAZAWA_CERTIFICATE.sectionTitleEn : KANAZAWA_CERTIFICATE.sectionTitleZh}</h2>
        <p className="progress-section-copy">
          {isEn ? KANAZAWA_CERTIFICATE.sectionCopyEn : KANAZAWA_CERTIFICATE.sectionCopyZh}
        </p>
      </div>
      <div className="stamp-wall-total">
        <span aria-hidden="true"><GameIcon name={owned ? 'scroll' : 'lock'} size={18} /></span>
        <b>{owned ? 1 : 0}</b>
        <span>/ {KANAZAWA_CERTIFICATE.total}</span>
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
