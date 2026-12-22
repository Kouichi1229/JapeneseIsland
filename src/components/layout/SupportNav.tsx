'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { GameIcon } from '../ui/GameIcons';
import { useI18n } from '../../i18n';

const WISH_BOX_URL = 'https://marshmallow-qa.com/hj134jvlr0nbzp3';
const KOFI_URL = 'https://ko-fi.com/cyrus_japneseisland';

/**
 * Header 右側的許願箱與贊助入口。
 * 許願箱直接開新分頁；贊助先顯示一張說明卡片，再由卡片前往 Ko-fi。
 */
export default function SupportNav() {
  const { t, isEnglish } = useI18n();
  const [supportOpen, setSupportOpen] = useState(false);

  useEffect(() => {
    if (!supportOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSupportOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [supportOpen]);

  return <div className="site-nav-support">
    <a
      className="nav-capsule nav-capsule-wish"
      href={WISH_BOX_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('support.wishBoxAria')}
    >
      <span className="nav-capsule-emoji" aria-hidden="true"><GameIcon name="mail" size={15} /></span>
      <span className="nav-capsule-label">{t('support.wishBox')}</span>
    </a>
    <button
      type="button"
      className="nav-capsule nav-capsule-coffee"
      onClick={() => setSupportOpen(true)}
      aria-haspopup="dialog"
      aria-expanded={supportOpen}
      aria-label={t('support.coffeeAria')}
    >
      <span className="nav-capsule-emoji" aria-hidden="true"><GameIcon name="coffee" size={15} /></span>
      <span className="nav-capsule-label">{t('support.coffee')}</span>
    </button>

    {supportOpen && typeof document !== 'undefined' && createPortal(<div
      className="support-modal-backdrop"
      role="presentation"
      onClick={() => setSupportOpen(false)}
    >
      <div
        className="support-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="support-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="support-modal-close"
          onClick={() => setSupportOpen(false)}
          aria-label={t('common.close')}
        >×</button>
        <p className="support-modal-eyebrow">{t('support.eyebrow')}</p>
        <h2 id="support-modal-title">{t('support.title')}</h2>
        <p className="support-modal-copy">{t('support.copy')}</p>
        <a
          className="support-kofi-button"
          href={KOFI_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <GameIcon name="coffee" size={16} /> {t('support.kofiCta')}
        </a>
        <p className="support-modal-note">{t('support.note')}</p>
        {isEnglish && <p className="support-modal-note">{t('support.kofiOnlyNote')}</p>}
      </div>
    </div>, document.body)}
  </div>;
}
