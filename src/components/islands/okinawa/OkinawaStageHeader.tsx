'use client';

import { useState } from 'react';
import Link from 'next/link';
import { OkinawaCompassIcon } from './OkinawaGuideRadar';
import { AchievementMedalIcon } from './casual/okinawaCasualIcons';
import { GameIcon } from '../../ui/GameIcons';
import { useMobileViewport } from '../../../hooks/useMobileViewport';
import type { getOkinawaCopy } from './okinawaCopy';

type OkinawaCopy = ReturnType<typeof getOkinawaCopy>;

/** 沖繩街景的標題列：關卡進度、地圖名稱、圖鑑／雷達／成就入口。 */
export default function OkinawaStageHeader({
  copy,
  completed,
  total,
  mapName,
  radarOpen,
  achievementHud,
  onOpenBook,
  onOpenRadar,
  onOpenAchievements,
}: {
  copy: OkinawaCopy;
  completed: number;
  total: number;
  mapName: string;
  radarOpen: boolean;
  achievementHud: string;
  onOpenBook: () => void;
  onOpenRadar: () => void;
  onOpenAchievements: () => void;
}) {
  const mobile = useMobileViewport();
  const [expanded, setExpanded] = useState(false);
  // 手機預設只留島名與進度膠囊，展開才顯示圖鑑／雷達／成就等次要入口。
  const open = !mobile || expanded;
  return <header className={`okinawa-header ${open ? 'is-open' : 'is-collapsed'}`}>
    <div className="okinawa-title-card">
      <div className="okinawa-title-row">
        <div className="okinawa-title-main">
          <p className="text-[10px] font-black tracking-[0.2em] text-[#c1572f]">{copy.header.eyebrow}</p>
          <h1 className="text-xl font-black leading-tight text-[#3d2b1f]">{copy.header.title}</h1>
        </div>
        <button
          type="button"
          className="okinawa-collapse-toggle"
          aria-expanded={open}
          aria-controls="okinawa-header-details"
          onClick={() => setExpanded((value) => !value)}
        >
          <GameIcon name="chevronDown" size={13} /> {open ? copy.header.collapse : copy.header.expand}
        </button>
      </div>
      {open && <div id="okinawa-header-details" className="okinawa-title-details">
        <p className="okinawa-title-subtitle mt-0.5 max-w-[52ch] text-[11px] leading-snug text-[#6b5844]">{copy.header.subtitle}</p>
        <div className="okinawa-title-chips mt-1 flex flex-wrap items-center gap-2">
          <span className="okinawa-progress-pill">{copy.header.progress(completed, total)}</span>
          <span className="okinawa-map-pill">{mapName}</span>
          <button type="button" onClick={onOpenBook} className="okinawa-chip">📖 {copy.header.book}</button>
          <button type="button" onClick={onOpenRadar} className="okinawa-chip okinawa-chip-radar" aria-pressed={radarOpen}>
            <OkinawaCompassIcon size={13} /> {copy.radar.button}
          </button>
          <button type="button" onClick={onOpenAchievements} className="okinawa-chip">
            <AchievementMedalIcon size={13} /> {achievementHud}
          </button>
          <span className="okinawa-admin-pill">{copy.header.adminBadge}</span>
        </div>
      </div>}
    </div>
    <Link href="/?island=okinawa-island" className="okinawa-chip">{copy.backToExploration}</Link>
  </header>;
}
