'use client';

import { useState } from 'react';
import { OKINAWA_LEVELS, type OkinawaLevelId } from '../../../data/okinawa';
import { GameIcon } from '../../ui/GameIcons';
import { useMobileViewport } from '../../../hooks/useMobileViewport';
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
  const mobile = useMobileViewport();
  const [expanded, setExpanded] = useState(false);
  // 手機預設收成右側小膠囊，避免八列關卡長時間遮住 3D 街景。
  const open = !mobile || expanded;
  const doneCount = OKINAWA_LEVELS.filter((level) => completedLevelIds.includes(level.id)).length;

  if (!open) {
    return <aside className="okinawa-levels is-collapsed" aria-label={copy.levels.title}>
      <button
        type="button"
        className="okinawa-levels-toggle"
        aria-expanded="false"
        aria-controls="okinawa-level-list"
        onClick={() => setExpanded(true)}
      >
        <GameIcon name="list" size={13} /> {copy.levels.title}
        <span>{doneCount}/{OKINAWA_LEVELS.length}</span>
        <GameIcon name="chevronDown" size={12} />
      </button>
    </aside>;
  }

  return <aside id="okinawa-level-list" className="okinawa-levels" aria-label={copy.levels.title}>
    <div className="okinawa-levels-head">
      <p className="okinawa-levels-title">{copy.levels.title}</p>
      {mobile && <button
        type="button"
        className="okinawa-levels-collapse"
        aria-expanded="true"
        aria-controls="okinawa-level-list"
        onClick={() => setExpanded(false)}
      >
        <GameIcon name="chevronDown" size={12} /> {copy.header.collapse}
      </button>}
    </div>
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
