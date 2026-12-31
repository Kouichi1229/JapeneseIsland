'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  SHIRAKAWA_GOLD_SEAL_SOUVENIR,
  SHIRAKAWA_GOSHUIN_SOUVENIR,
  SHIRAKAWA_PASSPORT_SECTION,
  SHIRAKAWA_PASSPORT_SOUVENIRS,
  type ShirakawaPassportSouvenir,
} from '../../data/shirakawa/passport';
import { useI18n } from '../../i18n';
import { GameIcon } from '../ui/GameIcons';

/** 紀念品小圖：純 CSS 疊字與朱紅方印，不新增 public/ 素材。 */
function SouvenirArt({ souvenir }: { souvenir: ShirakawaPassportSouvenir }) {
  return <div className="kanazawa-certificate-art" aria-hidden="true">
    <span className="kanazawa-certificate-art-emoji">{souvenir.emoji}</span>
    <span className="kanazawa-certificate-art-title" lang="ja">{souvenir.sealJa}</span>
    <span className="kanazawa-certificate-art-seal" lang="ja">{souvenir.sealJa}</span>
  </div>;
}

/**
 * 冒險者護照的「白川鄉冬夜」紀念品展示區。
 *
 * 兩項紀念品（點燈見證御朱印、金色合掌印章）都只讀既有紀念品欄位
 * （`purchasedSouvenirIds`），本身不新增任何存檔 key。
 */
export default function ShirakawaCertificateSection({
  owned,
  goldSealOwned = false,
  compact = false,
}: {
  /** 主線六站御朱印是否已收藏。 */
  owned: boolean;
  /** 村長九題語序重組的金色合掌印章是否已收藏。 */
  goldSealOwned?: boolean;
  /** 手機掌機護照：只畫卡片，不加區塊標頭。 */
  compact?: boolean;
}) {
  const { t, locale } = useI18n();
  const [openId, setOpenId] = useState<string | null>(null);
  const isEn = locale === 'en';
  const ownedIds = new Set<string>([
    ...(owned ? [SHIRAKAWA_GOSHUIN_SOUVENIR.id] : []),
    ...(goldSealOwned ? [SHIRAKAWA_GOLD_SEAL_SOUVENIR.id] : []),
  ]);
  const ownedCount = ownedIds.size;
  const openSouvenir = openId
    ? SHIRAKAWA_PASSPORT_SOUVENIRS.find((entry) => entry.id === openId) ?? null
    : null;
  const sectionTitle = isEn ? SHIRAKAWA_PASSPORT_SECTION.titleEn : SHIRAKAWA_PASSPORT_SECTION.titleZh;

  const view = (souvenir: ShirakawaPassportSouvenir) => ({
    title: isEn ? souvenir.titleEn : souvenir.titleZh,
    subtitle: isEn ? souvenir.subtitleEn : souvenir.subtitleZh,
    description: isEn ? souvenir.descriptionEn : souvenir.descriptionZh,
    lockedHint: isEn ? souvenir.lockedHintEn : souvenir.lockedHintZh,
    status: isEn ? souvenir.statusEn : souvenir.statusZh,
    review: isEn ? souvenir.reviewEn : souvenir.reviewZh,
  });

  const card = (souvenir: ShirakawaPassportSouvenir) => {
    const isOwned = ownedIds.has(souvenir.id);
    const copy = view(souvenir);
    return isOwned
      ? <button
        key={souvenir.id}
        type="button"
        className="inn-bookmark-card kanazawa-certificate-card"
        data-souvenir={souvenir.id}
        onClick={() => setOpenId(souvenir.id)}
        aria-label={copy.title}
      >
        <SouvenirArt souvenir={souvenir} />
        <span className="inn-bookmark-meta">
          <strong>{copy.title}</strong>
          <small>{copy.subtitle}</small>
        </span>
      </button>
      : <div
        key={souvenir.id}
        className="inn-bookmark-card kanazawa-certificate-card is-locked"
        data-souvenir={souvenir.id}
        aria-disabled="true"
      >
        <SouvenirArt souvenir={souvenir} />
        <div className="inn-bookmark-lock">
          <span className="inn-bookmark-lock-icon" aria-hidden="true"><GameIcon name="lock" size={18} /></span>
          <strong>{t('尚未解鎖')}</strong>
          <p>{copy.lockedHint}</p>
        </div>
      </div>;
  };

  const cards = <div className="shirakawa-passport-cards">
    {SHIRAKAWA_PASSPORT_SOUVENIRS.map((souvenir) => card(souvenir))}
  </div>;

  const modal = openSouvenir && <div className="daily-modal-backdrop" role="presentation" onClick={() => setOpenId(null)}>
    <section
      className="daily-modal kanazawa-certificate-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shirakawa-certificate-passport-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={() => setOpenId(null)} aria-label={t('關閉')}>×</button>
      <p className="eyebrow">{isEn ? SHIRAKAWA_PASSPORT_SECTION.eyebrowEn : SHIRAKAWA_PASSPORT_SECTION.eyebrow}</p>
      <h2 id="shirakawa-certificate-passport-title">{view(openSouvenir).title}</h2>
      <p className="inn-bookmark-zoom-sub">{view(openSouvenir).subtitle}</p>
      <div className="kanazawa-certificate-zoom"><SouvenirArt souvenir={openSouvenir} /></div>
      <p className="inn-bookmark-zoom-desc">{view(openSouvenir).description}</p>
      <p className="inn-bookmark-zoom-note"><GameIcon name="check" size={14} /> {view(openSouvenir).status}</p>
      <Link className="kanazawa-certificate-review" href={openSouvenir.reviewHref}>
        <GameIcon name="arrowRight" size={14} /> {view(openSouvenir).review}
      </Link>
    </section>
  </div>;

  if (compact) return <>
    <div className={`progress-handheld-certificate ${ownedCount > 0 ? 'is-unlocked' : 'is-locked'}`}>
      <div className="shirakawa-passport-cards is-compact">
        {SHIRAKAWA_PASSPORT_SOUVENIRS.map((souvenir) => card(souvenir))}
      </div>
    </div>
    {modal}
  </>;

  return <section className="inn-bookmark-wall kanazawa-certificate-wall" aria-label={sectionTitle}>
    <div className="stamp-wall-head">
      <div>
        <p className="progress-eyebrow">{isEn ? SHIRAKAWA_PASSPORT_SECTION.eyebrowEn : SHIRAKAWA_PASSPORT_SECTION.eyebrow}</p>
        <h2>{sectionTitle}</h2>
        <p className="progress-section-copy">
          {isEn ? SHIRAKAWA_PASSPORT_SECTION.copyEn : SHIRAKAWA_PASSPORT_SECTION.copyZh}
        </p>
      </div>
      <div className="stamp-wall-total">
        <span aria-hidden="true"><GameIcon name={ownedCount > 0 ? 'scroll' : 'lock'} size={18} /></span>
        <b>{ownedCount}</b>
        <span>/ {SHIRAKAWA_PASSPORT_SOUVENIRS.length}</span>
      </div>
    </div>

    <div className={`inn-bookmark-spot shirakawa-passport-spot ${ownedCount > 0 ? 'is-unlocked' : 'is-locked'}`}>
      {cards}
      <aside className="inn-bookmark-status" aria-live="polite">
        <span className={`inn-bookmark-pill ${ownedCount > 0 ? 'is-on' : ''}`}>
          <GameIcon name={ownedCount > 0 ? 'check' : 'lock'} size={13} />
          {ownedCount > 0 ? t('已解鎖') : t('尚未解鎖')}
        </span>
        <p>{ownedCount === SHIRAKAWA_PASSPORT_SOUVENIRS.length
          ? (isEn ? SHIRAKAWA_PASSPORT_SECTION.statusAllEn : SHIRAKAWA_PASSPORT_SECTION.statusAllZh)
          : (isEn ? SHIRAKAWA_PASSPORT_SECTION.statusPartialEn : SHIRAKAWA_PASSPORT_SECTION.statusPartialZh)}</p>
      </aside>
    </div>

    {modal}
  </section>;
}
