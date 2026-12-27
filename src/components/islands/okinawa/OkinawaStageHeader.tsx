'use client';

import Link from 'next/link';
import { OkinawaCompassIcon } from './OkinawaGuideRadar';
import { AchievementMedalIcon } from './casual/okinawaCasualIcons';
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
  return <header className="okinawa-header">
    <div className="okinawa-title-card">
      <p className="text-[10px] font-black tracking-[0.2em] text-[#c1572f]">{copy.header.eyebrow}</p>
      <h1 className="text-xl font-black leading-tight text-[#3d2b1f]">{copy.header.title}</h1>
      <p className="mt-0.5 max-w-[52ch] text-[11px] leading-snug text-[#6b5844]">{copy.header.subtitle}</p>
      <div className="mt-1 flex flex-wrap items-center gap-2">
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
    </div>
    <Link href="/?island=okinawa-island" className="okinawa-chip">{copy.backToExploration}</Link>
  </header>;
}
