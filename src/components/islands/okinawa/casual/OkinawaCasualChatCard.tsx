'use client';

import { useState, type ReactNode } from 'react';
import type { OkinawaCasualChatLine, OkinawaCasualNpc } from '../../../../data/okinawa/travelCasualChats';
import type { ActiveLocale } from '../../../../i18n/types';
import { getOkinawaCasualCopy } from './okinawaCasualCopy';
import {
  CasualChatIcon,
  CasualCloseIcon,
  CasualNoteIcon,
  CasualRefreshIcon,
} from './okinawaCasualIcons';

/** 自由對話的共用卡片：日文原文、自然翻譯與可展開的旅遊小知識摺疊區。 */
export default function OkinawaCasualChatCard({
  npc,
  locale,
  line,
  index,
  total,
  onNext,
  onClose,
  headerBadge,
}: {
  npc: OkinawaCasualNpc;
  locale: ActiveLocale;
  line: OkinawaCasualChatLine;
  index: number;
  total: number;
  onNext: () => void;
  onClose: () => void;
  headerBadge?: ReactNode;
}) {
  const copy = getOkinawaCasualCopy(locale);
  const [noteOpen, setNoteOpen] = useState(false);

  return <div className="okinawa-modal-backdrop" role="presentation" onClick={onClose}>
    <div
      className="max-h-[calc(100dvh-24px)] w-[min(94vw,520px)] overflow-y-auto rounded-[26px] border-[3px] border-[#e0b483] bg-[#fffaf0] p-4 shadow-[0_22px_60px_rgba(60,32,14,0.4)]"
      role="dialog"
      aria-modal="true"
      aria-label={`${npc.nameJa} ${npc.nameZh}`}
      onClick={(event) => event.stopPropagation()}
    >
      <header className="flex items-start gap-2.5">
        <span className="grid h-10 w-10 flex-none place-items-center rounded-full border-2 border-[#f0c98f] bg-[#fff3d6] text-[#a35a24]">
          <CasualChatIcon size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-jp text-[13px] font-black leading-tight text-[#3d2b1f]" lang="ja">{npc.nameJa}</p>
          <p className="mt-0.5 truncate text-[11px] font-bold text-[#7a5a3a]">{locale === 'en' ? npc.roleEn : npc.roleZh}</p>
          {headerBadge}
        </div>
        <button type="button" onClick={onClose} className="okinawa-icon-btn" aria-label={copy.close}>
          <CasualCloseIcon size={14} />
        </button>
      </header>

      <div className="mt-3 rounded-2xl border border-[#f0d3a6] bg-[#fff4dc] px-3.5 py-3">
        <p className="font-jp text-[15px] font-black leading-relaxed text-[#3d2b1f]" lang="ja">{line.jp}</p>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5b4430]">{locale === 'en' ? line.en : line.zh}</p>
        {locale === 'en' && <p className="mt-1 text-[11px] leading-relaxed text-[#8a705a]">{line.zh}</p>}
      </div>

      <button
        type="button"
        aria-expanded={noteOpen}
        onClick={() => setNoteOpen((open) => !open)}
        className="mt-2.5 flex w-full items-center gap-2 rounded-xl border border-[#e6cba0] bg-[#fffdf6] px-3 py-2 text-left"
      >
        <span className="text-[#b06a1f]"><CasualNoteIcon size={15} /></span>
        <span className="flex-1 text-[11.5px] font-black text-[#7a4a22]">{copy.note}</span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`text-[#a07a52] transition-transform ${noteOpen ? 'rotate-180' : ''}`}>
          <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {noteOpen && <div className="mt-2 rounded-xl border border-dashed border-[#e2c391] bg-[#fff8e8] px-3 py-2.5">
        <p className="text-[11.5px] leading-relaxed text-[#6b5236]">{locale === 'en' ? line.noteEn : line.noteZh}</p>
        <p className="font-jp mt-1 text-[10.5px] leading-relaxed text-[#9b7c58]" lang="ja">{line.kana}</p>
      </div>}

      <footer className="mt-3 flex items-center gap-2">
        <span className="rounded-full bg-[#f3e2c6] px-2.5 py-1 text-[10px] font-black text-[#8a6a45]">
          {copy.lineCounter(index + 1, total)}
        </span>
        <span className="flex-1" />
        <button type="button" onClick={onNext} className="okinawa-primary inline-flex items-center gap-1.5">
          <CasualRefreshIcon size={14} /> {copy.changeTopic}
        </button>
      </footer>
    </div>
  </div>;
}
