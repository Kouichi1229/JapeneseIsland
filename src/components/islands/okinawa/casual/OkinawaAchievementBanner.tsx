'use client';

import { useEffect, useRef } from 'react';
import { OKINAWA_GRANDMA_ENCOUNTER } from '../../../../data/okinawa/travelCasualChats';
import type { ActiveLocale } from '../../../../i18n/types';
import { getOkinawaCasualCopy } from './okinawaCasualCopy';
import {
  AchievementMedalIcon,
  CasualCloseIcon,
  CasualSparkIcon,
  PokagoBallIcon,
} from './okinawaCasualIcons';

/** 首次協助老奶奶後，畫面頂端的金色隱藏成就橫幅（全原創 SVG，無 emoji）。 */
export default function OkinawaAchievementBanner({
  locale,
  onClose,
}: {
  locale: ActiveLocale;
  onClose: () => void;
}) {
  const copy = getOkinawaCasualCopy(locale);
  const achievement = OKINAWA_GRANDMA_ENCOUNTER.achievement;

  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const timer = window.setTimeout(() => closeRef.current(), 7000);
    return () => window.clearTimeout(timer);
  }, []);

  return <div className="pointer-events-none fixed inset-x-0 top-3 z-[70] flex justify-center px-3" role="status" aria-live="polite">
    <div className="pointer-events-auto flex w-[min(94vw,460px)] items-center gap-3 rounded-2xl border-2 border-[#f2d17a] bg-[linear-gradient(135deg,#fff7da,#ffe1a0)] px-3.5 py-2.5 shadow-[0_18px_44px_rgba(140,96,24,0.4)]">
      <span className="grid h-11 w-11 flex-none place-items-center rounded-full border-2 border-[#e7b859] bg-[#fffaf0] text-[#b07d1c]">
        <AchievementMedalIcon size={24} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 text-[9.5px] font-black tracking-[0.16em] text-[#a2761f]">
          <CasualSparkIcon size={10} /> {copy.achievementUnlocked}
        </p>
        <p className="truncate text-[14px] font-black leading-tight text-[#6b4208]">
          {locale === 'en' ? achievement.nameEn : achievement.nameZh}
        </p>
        <p className="font-jp flex items-center gap-1 text-[10px] font-bold text-[#8a6a2a]" lang="ja">
          <PokagoBallIcon size={10} /> {achievement.nameJa}
        </p>
      </div>
      <button type="button" onClick={onClose} className="okinawa-icon-btn" aria-label={copy.close}>
        <CasualCloseIcon size={13} />
      </button>
    </div>
  </div>;
}
