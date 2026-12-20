'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { GameIcon } from '../ui/GameIcons';

const WISH_BOX_URL = 'https://marshmallow-qa.com/hj134jvlr0nbzp3';
const KOFI_URL = 'https://ko-fi.com/cyrus_japneseisland';

/**
 * Header 右側的許願箱與贊助入口。
 * 許願箱直接開新分頁；贊助先顯示一張說明卡片，再由卡片前往 Ko-fi。
 */
export default function SupportNav() {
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
      aria-label="開啟站長匿名許願箱（新分頁）"
    >
      <span className="nav-capsule-emoji" aria-hidden="true"><GameIcon name="mail" size={15} /></span>
      <span className="nav-capsule-label">許願箱</span>
    </a>
    <button
      type="button"
      className="nav-capsule nav-capsule-coffee"
      onClick={() => setSupportOpen(true)}
      aria-haspopup="dialog"
      aria-expanded={supportOpen}
      aria-label="支持太陽島ポカポカ・請站長喝咖啡"
    >
      <span className="nav-capsule-emoji" aria-hidden="true"><GameIcon name="coffee" size={15} /></span>
      <span className="nav-capsule-label">請站長喝咖啡</span>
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
          aria-label="關閉贊助說明"
        >×</button>
        <p className="support-modal-eyebrow">SUPPORT THE ISLAND</p>
        <h2 id="support-modal-title">支持《<span lang="ja" className="font-jp">太陽島ポカポカ</span>》</h2>
        <p className="support-modal-copy">
          這座療癒的日語學習小島由站長獨立開發與維護。若你喜歡這裡的 3D 群島、
          文法比較與和風小遊戲，歡迎請站長喝杯咖啡，讓小島持續長出新的風景。
        </p>
        <a
          className="support-kofi-button"
          href={KOFI_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <GameIcon name="coffee" size={16} /> 前往 Ko-fi 請站長喝咖啡
        </a>
        <p className="support-modal-note">小額贊助將用於伺服器、素材與內容製作；不影響任何學習功能。</p>
      </div>
    </div>, document.body)}
  </div>;
}
