'use client';

import { useEffect } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import { KEIGO_UI } from '../../../data/keigo/ui';
import type { KeigoShopChatLine } from '../../../data/keigo/shopChats';

/**
 * 店員日常寒暄／未解鎖引導的小浮層：只有一句台詞與一顆按鈕。
 * 已完成的店面不會重跑題目，還沒輪到的店面也不會偷跑後面的題目。
 */
export default function KeigoShopChatOverlay({
  nameJa,
  nameZh,
  nameEn,
  line,
  english,
  onClose,
}: {
  nameJa: string;
  nameZh: string;
  nameEn: string;
  line: KeigoShopChatLine;
  english: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const name = english ? nameEn : nameZh;
  return <div className="keigo-frost-layer" role="presentation">
    <section className="keigo-frost-panel keigo-chat-panel" role="dialog" aria-modal="true" aria-labelledby="keigo-chat-title">
      <button type="button" className="keigo-frost-close" onClick={onClose} aria-label={english ? 'Close dialogue' : KEIGO_UI.closeDialogue}>×</button>
      <header className="keigo-frost-head">
        <p className="keigo-frost-eyebrow"><GameIcon name="torii" size={12} /> KANAZAWA KEIGO</p>
        <h3 id="keigo-chat-title">{name}{!english && nameJa !== name && <small lang="ja">{nameJa}</small>}</h3>
      </header>
      <div className="keigo-frost-body">
        <p className="keigo-frost-line" lang="ja">{line.ja}</p>
        <p className="keigo-frost-trans">{english ? line.en : line.zh}</p>
        <button type="button" className="keigo-frost-primary" onClick={onClose}>
          <GameIcon name="arrowRight" size={14} /> {english ? 'Continue' : KEIGO_UI.continueLabel}
        </button>
      </div>
    </section>
  </div>;
}
