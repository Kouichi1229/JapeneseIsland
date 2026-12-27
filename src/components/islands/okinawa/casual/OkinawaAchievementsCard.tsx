'use client';

import { OKINAWA_GRANDMA_ENCOUNTER } from '../../../../data/okinawa/travelCasualChats';
import type { OkinawaEasterEggId } from '../../../../features/okinawa/persistence/okinawaEasterEggStorage';
import type { ActiveLocale } from '../../../../i18n/types';
import { getOkinawaCasualCopy } from './okinawaCasualCopy';
import {
  AchievementMedalIcon,
  CasualCloseIcon,
  CasualLockIcon,
  GrandmaCaneIcon,
  PokagoBallIcon,
} from './okinawaCasualIcons';

/** 護照／成就小卡：查看已解鎖的沖繩隱藏稱號。 */
export default function OkinawaAchievementsCard({
  locale,
  unlockedIds,
  onClose,
}: {
  locale: ActiveLocale;
  unlockedIds: OkinawaEasterEggId[];
  onClose: () => void;
}) {
  const copy = getOkinawaCasualCopy(locale);
  const achievement = OKINAWA_GRANDMA_ENCOUNTER.achievement;
  const unlocked = (unlockedIds as string[]).includes(achievement.id);

  return <div className="okinawa-modal-backdrop" role="presentation" onClick={onClose}>
    <div
      className="max-h-[calc(100dvh-24px)] w-[min(94vw,460px)] overflow-y-auto rounded-[26px] border-[3px] border-[#e0b483] bg-[#fffaf0] p-4 shadow-[0_22px_60px_rgba(60,32,14,0.4)]"
      role="dialog"
      aria-modal="true"
      aria-label={copy.achievementsTitle}
      onClick={(event) => event.stopPropagation()}
    >
      <header className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 flex-none place-items-center rounded-full border-2 border-[#f0c98f] bg-[#fff3d6] text-[#b07d1c]">
          <AchievementMedalIcon size={21} />
        </span>
        <h2 className="flex-1 text-[15px] font-black text-[#3d2b1f]">{copy.achievementsTitle}</h2>
        <button type="button" onClick={onClose} className="okinawa-icon-btn" aria-label={copy.close}>
          <CasualCloseIcon size={14} />
        </button>
      </header>

      <p className="mt-2 text-[11px] leading-relaxed text-[#7a5a3a]">{copy.achievementsBody}</p>

      <div className={`mt-3 rounded-2xl border-2 px-3 py-3 ${unlocked
        ? 'border-[#e7b859] bg-[linear-gradient(135deg,#fff7da,#ffe7ae)]'
        : 'border-[#dcc7a7] bg-[#fffdf6] opacity-85'}`}>
        <div className="flex items-start gap-2.5">
          <span className={`grid h-10 w-10 flex-none place-items-center rounded-full border ${unlocked ? 'border-[#e7b859] bg-[#fffaf0] text-[#b07d1c]' : 'border-[#d9c3a2] bg-[#f6efe2] text-[#9b8064]'}`}>
            {unlocked ? <GrandmaCaneIcon size={19} /> : <CasualLockIcon size={17} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-black leading-tight text-[#4a341f]">
              {locale === 'en' ? achievement.nameEn : achievement.nameZh}
            </p>
            <p className="font-jp mt-0.5 flex items-center gap-1 text-[10px] font-bold text-[#8a6a2a]" lang="ja">
              <PokagoBallIcon size={10} /> {achievement.nameJa}
            </p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-[#6b5236]">
              {locale === 'en' ? achievement.descriptionEn : achievement.descriptionZh}
            </p>
          </div>
          <span className={`flex-none rounded-full px-2 py-1 text-[9.5px] font-black ${unlocked ? 'bg-[#e7b859] text-[#4a341f]' : 'bg-[#eadfcd] text-[#8a705a]'}`}>
            {unlocked ? copy.unlocked : copy.locked}
          </span>
        </div>
        <p className="mt-2 rounded-full bg-[#fffaf0] px-2.5 py-1 text-[9.5px] font-black text-[#8a5a12]">
          {copy.reward}：{locale === 'en' ? achievement.rewardEn : achievement.rewardZh}
        </p>
      </div>

      {!unlocked && <p className="mt-2 text-[10.5px] leading-relaxed text-[#9b8064]">{copy.achievementsEmpty}</p>}
    </div>
  </div>;
}
