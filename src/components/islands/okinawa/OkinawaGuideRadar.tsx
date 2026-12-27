'use client';

import { OKINAWA_LEVELS, type OkinawaLevelId } from '../../../data/okinawa';
import { OKINAWA_TOUR_ZONE_BY_ID, OKINAWA_TOUR_ZONES, type OkinawaTourZoneId } from '../../../data/okinawa/tourZones';
import {
  OKINAWA_SCENE_MAPS,
  type OkinawaSceneMapId,
} from '../../../features/okinawa/engine/okinawaSceneMaps';
import type { ActiveLocale } from '../../../i18n/types';
import { getOkinawaCopy } from './okinawaCopy';

/** 原創地圖羅盤圖標：外圈指北刻度＋中心指針。 */
export function OkinawaCompassIcon({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M12 3.1v2.1M12 18.8v2.1M3.1 12h2.1M18.8 12h2.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M15.6 8.4 13.2 13.2 8.4 15.6l2.4-4.8z" fill="currentColor" />
  </svg>;
}

/** 原創傳送箭頭圖標：破框而出的短箭。 */
function WarpIcon() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M13.5 4.5h6v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19.5 4.5 11 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M9 5.5H5.5v13h13V15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function PinIcon() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 21s6.5-6.1 6.5-10.6A6.5 6.5 0 0 0 5.5 10.4C5.5 14.9 12 21 12 21Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    <circle cx="12" cy="10.2" r="2.3" stroke="currentColor" strokeWidth="1.6" />
  </svg>;
}

function CheckIcon() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m4.8 12.6 4.4 4.4 10-10.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

export default function OkinawaGuideRadar({
  locale,
  mapId,
  completedLevelIds,
  onTeleportZone,
  onSelectMap,
  onSelectLevel,
  onClose,
}: {
  locale: ActiveLocale;
  /** 目前載入的獨立分區地圖。 */
  mapId: OkinawaSceneMapId;
  completedLevelIds: string[];
  onTeleportZone: (zoneId: OkinawaTourZoneId) => void;
  /** 跨地圖快速傳送：直接切換到目標分區地圖並落在安全入口。 */
  onSelectMap: (mapId: OkinawaSceneMapId) => void;
  onSelectLevel: (levelId: OkinawaLevelId) => void;
  onClose: () => void;
}) {
  const copy = getOkinawaCopy(locale).radar;
  return <aside className="okinawa-radar" role="dialog" aria-label={copy.title}>
    <div className="okinawa-radar-head">
      <span className="okinawa-radar-eyebrow"><OkinawaCompassIcon size={15} /> OKINAWA GUIDE RADAR</span>
      <button type="button" className="okinawa-radar-close" onClick={onClose} aria-label={copy.close}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <h2 className="okinawa-radar-title">{copy.title}</h2>
      <p className="okinawa-radar-subtitle">{copy.subtitle}</p>
    </div>

    <div className="okinawa-radar-body">
      <section>
        <p className="okinawa-radar-section">{copy.maps}</p>
        <div className="okinawa-radar-list">
          {OKINAWA_SCENE_MAPS.map((map) => {
            const zone = OKINAWA_TOUR_ZONE_BY_ID.get(map.zoneIds[0]);
            const active = map.id === mapId;
            return <button
              key={map.id}
              type="button"
              className={`okinawa-radar-row is-map ${active ? 'is-current' : ''}`}
              onClick={() => onSelectMap(map.id)}
              disabled={active}
              style={{ ['--radar-accent' as string]: zone?.accent ?? '#2f9fb5' }}
            >
              <span className="okinawa-radar-dot" />
              <span className="okinawa-radar-main">
                <b>{locale === 'en' ? (zone?.nameEn ?? map.id) : (zone?.nameZh ?? map.id)}</b>
                <small>{map.zoneIds.map((id) => OKINAWA_TOUR_ZONE_BY_ID.get(id)?.nameJa ?? id).join('・')}</small>
              </span>
              <span className="okinawa-radar-warp">
                {active ? copy.done : <><WarpIcon /> {copy.teleport}</>}
              </span>
            </button>;
          })}
        </div>
      </section>

      <section>
        <p className="okinawa-radar-section">{copy.zones}</p>
        <div className="okinawa-radar-list">
          {OKINAWA_TOUR_ZONES.map((zone) => <button
            key={zone.id}
            type="button"
            className="okinawa-radar-row is-zone"
            onClick={() => onTeleportZone(zone.id)}
            style={{ ['--radar-accent' as string]: zone.accent }}
          >
            <span className="okinawa-radar-dot" />
            <span className="okinawa-radar-main">
              <b>{locale === 'en' ? zone.nameEn : zone.nameZh}</b>
              <small>{zone.nameJa}</small>
            </span>
            <span className="okinawa-radar-warp"><WarpIcon /> {copy.teleport}</span>
          </button>)}
        </div>
      </section>

      <section>
        <p className="okinawa-radar-section">{copy.levels}</p>
        <div className="okinawa-radar-list">
          {OKINAWA_LEVELS.map((level) => {
            const done = completedLevelIds.includes(level.id);
            return <button
              key={level.id}
              type="button"
              className={`okinawa-radar-row ${done ? 'is-done' : ''}`}
              onClick={() => onSelectLevel(level.id)}
            >
              <span className="okinawa-radar-order">{level.order}</span>
              <span className="okinawa-radar-main">
                <b>{locale === 'en' ? level.titleEn : level.titleZh}</b>
                <small><PinIcon /> {locale === 'en' ? level.npcNameEn : level.npcNameZh}</small>
              </span>
              <span className={`okinawa-radar-status ${done ? 'is-done' : ''}`}>
                {done ? <><CheckIcon /> {copy.done}</> : <><WarpIcon /> {copy.teleport}</>}
              </span>
            </button>;
          })}
        </div>
      </section>
    </div>
    <p className="okinawa-radar-hint"><OkinawaCompassIcon size={12} /> {copy.hint}</p>
  </aside>;
}
