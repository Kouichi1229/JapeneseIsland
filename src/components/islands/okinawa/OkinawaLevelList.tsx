'use client';

import { OKINAWA_LEVELS, type OkinawaLevelId } from '../../../data/okinawa';
import type { ActiveLocale } from '../../../i18n/types';
import { getOkinawaCopy } from './okinawaCopy';

/** 左側八大關卡清單：完成的顯示狀態，未完成的可以直接「前往」。 */
export default function OkinawaLevelList({
  locale,
  completedLevelIds,
  onGoLevel,
}: {
  locale: ActiveLocale;
  completedLevelIds: string[];
  onGoLevel: (levelId: OkinawaLevelId) => void;
}) {
  const copy = getOkinawaCopy(locale);
  return <aside className="okinawa-levels" aria-label={copy.levels.title}>
    <p className="okinawa-levels-title">{copy.levels.title}</p>
    {OKINAWA_LEVELS.map((level) => {
      const done = completedLevelIds.includes(level.id);
      return <div key={level.id} className={`okinawa-level-row ${done ? 'is-done' : ''} ${!level.implemented ? 'is-locked' : ''}`}>
        <span className="okinawa-level-order">{level.order}</span>
        <div className="min-w-0 flex-1">
          <p className="font-jp truncate text-[11px] font-black leading-tight" lang="ja">{level.titleJa}</p>
          <p className="font-jp truncate text-[9px] font-semibold opacity-75">{locale === 'en' ? level.titleEn : level.titleZh}</p>
        </div>
        {done
          ? <span className="okinawa-level-status is-done">{copy.levels.completed}</span>
          : level.implemented
            ? <button type="button" onClick={() => onGoLevel(level.id)} className="okinawa-level-go">{copy.levels.jump}</button>
            : <span className="okinawa-level-status">{copy.levels.comingSoon}</span>}
      </div>;
    })}
    <p className="okinawa-levels-hint">{copy.levels.hint}</p>
  </aside>;
}
