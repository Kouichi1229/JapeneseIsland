'use client';

/**
 * 全螢幕賞圖檢視器：點擊畫面隱藏／顯示 UI，左右鍵或箭頭切換其他已解鎖 CG。
 */
import { useEffect, useState } from 'react';
import type { LoveCgMeta } from '../../../data/love/loveCgs';
import { useI18n } from '../../../i18n';

type LoveCgLightboxProps = {
  items: LoveCgMeta[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

export default function LoveCgLightbox({ items, index, onIndexChange, onClose }: LoveCgLightboxProps) {
  const { t, locale } = useI18n();
  const [uiHidden, setUiHidden] = useState(false);
  const [failed, setFailed] = useState(false);
  const cg = items[index];
  const title = cg ? (locale === 'en' ? cg.titleEn : cg.titleZh) : '';

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onIndexChange((index - 1 + items.length) % items.length);
      if (event.key === 'ArrowRight') onIndexChange((index + 1) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, items.length, onClose, onIndexChange]);

  if (!cg) return null;
  const step = (delta: number) => {
    setFailed(false);
    onIndexChange((index + delta + items.length) % items.length);
  };

  return <div
    className={`love-cg-lightbox ${uiHidden ? 'is-pure' : ''}`}
    role="dialog"
    aria-modal="true"
    aria-label={t('賞圖：{title}', { title })}
    onClick={(event) => { event.stopPropagation(); setUiHidden((value) => !value); }}
  >
    {failed
      ? <div className="love-cg-lightbox-fallback"><span>{cg.numberLabel}</span><b>{title}</b></div>
      : <img className="love-cg-lightbox-img" src={cg.imageUrl} alt={title} onError={() => setFailed(true)} />}

    {!uiHidden && <>
      <header className="love-cg-lightbox-head">
        <span className="love-cg-lightbox-number">{cg.numberLabel}</span>
        <b>{title}</b>
        <small>{index + 1} / {items.length}</small>
      </header>
      <button type="button" className="love-cg-lightbox-close" aria-label={t('關閉賞圖')} onClick={(event) => { event.stopPropagation(); onClose(); }}>×</button>
      {items.length > 1 && <>
        <button type="button" className="love-cg-lightbox-nav is-prev" aria-label={t('上一張')} onClick={(event) => { event.stopPropagation(); step(-1); }}>‹</button>
        <button type="button" className="love-cg-lightbox-nav is-next" aria-label={t('下一張')} onClick={(event) => { event.stopPropagation(); step(1); }}>›</button>
      </>}
      <p className="love-cg-lightbox-tip">{t('👁️ 點擊畫面隱藏介面純賞圖・← → 切換')}</p>
    </>}
  </div>;
}
