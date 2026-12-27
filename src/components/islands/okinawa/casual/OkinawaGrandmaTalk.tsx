'use client';

import { useState } from 'react';
import {
  OKINAWA_GRANDMA_ENCOUNTER,
  type OkinawaCasualNpc,
  type OkinawaCasualScriptLine,
} from '../../../../data/okinawa/travelCasualChats';
import type { ActiveLocale } from '../../../../i18n/types';
import { getOkinawaCasualCopy } from './okinawaCasualCopy';
import {
  AchievementMedalIcon,
  CasualCloseIcon,
  CasualSparkIcon,
  GrandmaCaneIcon,
  PokagoBallIcon,
} from './okinawaCasualIcons';

type GrandmaStage = 'question' | 'helped' | 'declined';

function ScriptLine({ line, locale, tone = 'normal' }: {
  line: OkinawaCasualScriptLine;
  locale: ActiveLocale;
  tone?: 'normal' | 'choice';
}) {
  return <div className={tone === 'choice'
    ? 'rounded-xl border border-[#e6cba0] bg-[#fffdf6] px-3 py-2 text-left'
    : 'rounded-2xl border border-[#f0d3a6] bg-[#fff4dc] px-3.5 py-3 text-left'}>
    <p className="font-jp text-[14px] font-black leading-relaxed text-[#3d2b1f]" lang="ja">{line.jp}</p>
    <p className="mt-1.5 text-[12px] leading-relaxed text-[#5b4430]">{locale === 'en' ? line.en : line.zh}</p>
  </div>;
}

/** 慢步老奶奶的《ポカポカGO》互動劇情：困惑提問 → 雙選項 → 溫馨結尾與隱藏成就。 */
export default function OkinawaGrandmaTalk({
  npc,
  locale,
  onHelp,
  onClose,
}: {
  npc: OkinawaCasualNpc;
  locale: ActiveLocale;
  /** 選擇協助時呼叫：由頁面寫入獨立成就存檔並彈出金色橫幅。 */
  onHelp: () => void;
  onClose: () => void;
}) {
  const copy = getOkinawaCasualCopy(locale);
  const encounter = OKINAWA_GRANDMA_ENCOUNTER;
  const [stage, setStage] = useState<GrandmaStage>('question');

  const chooseHelp = () => {
    onHelp();
    setStage('helped');
  };

  return <div className="okinawa-modal-backdrop" role="presentation" onClick={onClose}>
    <div
      className="max-h-[calc(100dvh-24px)] w-[min(94vw,530px)] overflow-y-auto rounded-[26px] border-[3px] border-[#e0b483] bg-[#fffaf0] p-4 shadow-[0_22px_60px_rgba(60,32,14,0.4)]"
      role="dialog"
      aria-modal="true"
      aria-label={`${npc.nameJa} ${npc.nameZh}`}
      onClick={(event) => event.stopPropagation()}
    >
      <header className="flex items-start gap-2.5">
        <span className="grid h-10 w-10 flex-none place-items-center rounded-full border-2 border-[#f0c98f] bg-[#fff3d6] text-[#a35a24]">
          <GrandmaCaneIcon size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-jp text-[13px] font-black leading-tight text-[#3d2b1f]" lang="ja">{npc.nameJa}</p>
          <p className="mt-0.5 text-[11px] font-bold text-[#7a5a3a]">{copy.grandmaHint}</p>
        </div>
        <button type="button" onClick={onClose} className="okinawa-icon-btn" aria-label={copy.close}>
          <CasualCloseIcon size={14} />
        </button>
      </header>

      {stage === 'question' && <>
        <div className="mt-3 flex items-center gap-1.5 text-[11px] font-black text-[#b06a1f]">
          <CasualSparkIcon size={12} /> <span>{copy.grandmaQuestion}</span>
        </div>
        <div className="mt-2"><ScriptLine line={encounter.question} locale={locale} /></div>

        <div className="mt-3 space-y-2">
          <button type="button" onClick={chooseHelp} className="flex w-full items-start gap-2 rounded-xl border-2 border-[#e5a35a] bg-[#fff7e6] px-3 py-2 text-left transition hover:bg-[#ffefd3]">
            <span className="mt-0.5 flex-none text-[#d9532f]"><PokagoBallIcon size={16} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-black text-[#a34a22]">{copy.helpChoice}</span>
              <span className="font-jp mt-0.5 block text-[11px] leading-snug text-[#5b4430]" lang="ja">{encounter.choices.help.jp}</span>
            </span>
          </button>
          <button type="button" onClick={() => setStage('declined')} className="flex w-full items-start gap-2 rounded-xl border border-[#d9c3a2] bg-[#fffdf6] px-3 py-2 text-left transition hover:bg-[#f7ecd9]">
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-black text-[#7a5a3a]">{copy.declineChoice}</span>
              <span className="font-jp mt-0.5 block text-[11px] leading-snug text-[#5b4430]" lang="ja">{encounter.choices.decline.jp}</span>
            </span>
          </button>
        </div>
      </>}

      {stage === 'helped' && <>
        <div className="mt-3"><ScriptLine line={encounter.helpEnding} locale={locale} /></div>
        <div className="mt-3 rounded-2xl border-2 border-[#e7b859] bg-[linear-gradient(135deg,#fff4cf,#ffe6a3)] px-3.5 py-3">
          <div className="flex items-center gap-2 text-[#8a5a12]">
            <AchievementMedalIcon size={22} />
            <div>
              <p className="text-[10px] font-black tracking-[0.12em]">{copy.achievementUnlocked}</p>
              <p className="text-[15px] font-black leading-tight text-[#6b4208]">
                {locale === 'en' ? encounter.achievement.nameEn : encounter.achievement.nameZh}
              </p>
              <p className="font-jp text-[10px] font-bold text-[#8a6a2a]" lang="ja">{encounter.achievement.nameJa}</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-[#6b5236]">
            {locale === 'en' ? encounter.achievement.descriptionEn : encounter.achievement.descriptionZh}
          </p>
          <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#fffaf0] px-2.5 py-1 text-[10px] font-black text-[#8a5a12]">
            <CasualSparkIcon size={11} /> {copy.reward}：{locale === 'en' ? encounter.achievement.rewardEn : encounter.achievement.rewardZh}
          </p>
        </div>
        <button type="button" onClick={onClose} className="okinawa-primary mt-3 w-full">{copy.close}</button>
      </>}

      {stage === 'declined' && <>
        <div className="mt-3"><ScriptLine line={encounter.declineReply} locale={locale} /></div>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => setStage('question')} className="okinawa-primary flex-1">{copy.retry}</button>
          <button type="button" onClick={onClose} className="okinawa-chip">{copy.close}</button>
        </div>
      </>}
    </div>
  </div>;
}
