'use client';

import type { ComponentType } from 'react';
import { OKINAWA_GRANDMA_ENCOUNTER } from '../../../../data/okinawa/travelCasualChats';
import { OKINAWA_GOYA_ACHIEVEMENT } from '../../../../data/okinawa/shavedIce';
import type { OkinawaEasterEggId } from '../../../../features/okinawa/persistence/okinawaEasterEggStorage';
import type { ActiveLocale } from '../../../../i18n/types';
import { getOkinawaCasualCopy } from './okinawaCasualCopy';
import {
  AchievementMedalIcon,
  CasualCloseIcon,
  PhoneGlowIcon,
  PokagoFriendBadge,
} from './okinawaCasualIcons';
import { TasteAdventurerBadge } from './OkinawaTasteAdventurerBadge';

interface AchievementEntry {
  id: OkinawaEasterEggId;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  descriptionZh: string;
  descriptionEn: string;
  rewardZh?: string;
  rewardEn?: string;
  Badge: ComponentType<{ size?: number; unlocked?: boolean }>;
}

/** 沖繩旅行島目前收錄的隱藏成就：老奶奶彩蛋＋味覺冒險家。 */
const ENTRIES: readonly AchievementEntry[] = [
  {
    id: 'pokago-friend',
    nameJa: OKINAWA_GRANDMA_ENCOUNTER.achievement.nameJa,
    nameZh: OKINAWA_GRANDMA_ENCOUNTER.achievement.nameZh,
    nameEn: OKINAWA_GRANDMA_ENCOUNTER.achievement.nameEn,
    descriptionZh: OKINAWA_GRANDMA_ENCOUNTER.achievement.descriptionZh,
    descriptionEn: OKINAWA_GRANDMA_ENCOUNTER.achievement.descriptionEn,
    rewardZh: OKINAWA_GRANDMA_ENCOUNTER.achievement.rewardZh,
    rewardEn: OKINAWA_GRANDMA_ENCOUNTER.achievement.rewardEn,
    Badge: PokagoFriendBadge,
  },
  {
    id: OKINAWA_GOYA_ACHIEVEMENT.id,
    nameJa: OKINAWA_GOYA_ACHIEVEMENT.nameJa,
    nameZh: OKINAWA_GOYA_ACHIEVEMENT.nameZh,
    nameEn: OKINAWA_GOYA_ACHIEVEMENT.nameEn,
    descriptionZh: OKINAWA_GOYA_ACHIEVEMENT.descriptionZh,
    descriptionEn: OKINAWA_GOYA_ACHIEVEMENT.descriptionEn,
    Badge: TasteAdventurerBadge,
  },
];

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
  const anyUnlocked = ENTRIES.some((entry) => (unlockedIds as string[]).includes(entry.id));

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

      <div className="mt-3 flex flex-col gap-2.5">
        {ENTRIES.map((entry) => {
          const unlocked = (unlockedIds as string[]).includes(entry.id);
          const Badge = entry.Badge;
          return <div
            key={entry.id}
            className={`rounded-2xl border-2 px-3 py-3 ${unlocked
              ? 'border-[#e7b859] bg-[linear-gradient(135deg,#fff7da,#ffe7ae)]'
              : 'border-[#dcc7a7] bg-[#fffdf6] opacity-85'}`}
          >
            <div className="flex items-start gap-2.5">
              <span className={`grid h-12 w-12 flex-none place-items-center rounded-full border-2 ${unlocked ? 'border-[#e7b859] bg-[#fffaf0] shadow-[0_2px_6px_rgba(176,125,28,0.25)]' : 'border-[#d9c3a2] bg-[#f6efe2]'}`}>
                <Badge size={40} unlocked={unlocked} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-black leading-tight text-[#4a341f]">
                  {locale === 'en' ? entry.nameEn : entry.nameZh}
                </p>
                <p className="font-jp mt-0.5 flex items-center gap-1 text-[10px] font-bold text-[#8a6a2a]" lang="ja">
                  <PhoneGlowIcon size={10} /> {entry.nameJa}
                </p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-[#6b5236]">
                  {locale === 'en' ? entry.descriptionEn : entry.descriptionZh}
                </p>
              </div>
              <span className={`flex-none rounded-full px-2 py-1 text-[9.5px] font-black ${unlocked ? 'bg-[#e7b859] text-[#4a341f]' : 'bg-[#eadfcd] text-[#8a705a]'}`}>
                {unlocked ? copy.unlocked : copy.locked}
              </span>
            </div>
            {entry.rewardZh && <p className="mt-2 rounded-full bg-[#fffaf0] px-2.5 py-1 text-[9.5px] font-black text-[#8a5a12]">
              {copy.reward}{locale === 'en' ? ': ' : '：'}{locale === 'en' ? entry.rewardEn : entry.rewardZh}
            </p>}
          </div>;
        })}
      </div>

      {!anyUnlocked && <p className="mt-2 text-[10.5px] leading-relaxed text-[#9b8064]">{copy.achievementsEmpty}</p>}
    </div>
  </div>;
}
