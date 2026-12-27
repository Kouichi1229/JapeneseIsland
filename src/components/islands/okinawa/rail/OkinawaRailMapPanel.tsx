'use client';

import { useMemo, useState } from 'react';
import {
  OKINAWA_RAIL_STATIONS,
  okinawaRailDestinations,
  okinawaRailFare,
  type OkinawaRailStation,
  type OkinawaRailStationId,
} from '../../../../data/okinawa/railStations';
import type { ActiveLocale } from '../../../../i18n/types';
import { OKINAWA_RAIL_TICKET_COINS } from '../../../../features/okinawa/engine/okinawaRailTicket';
import { getOkinawaRailCopy } from './okinawaRailCopy';
import { BusIcon, MonorailIcon, RailCloseIcon, RailStationDot, TicketIcon } from './okinawaRailIcons';

/**
 * 「ゆいレール 沖繩都市單軌電車路線圖」彈窗。
 *
 * 顯示三座真實車站、目前所在站、目的地票價與售票機實用句型；
 * 選好目的地按「購票上車」即交給乘車狀態機播放行駛演出。
 */
export default function OkinawaRailMapPanel({
  locale,
  current,
  onBuy,
  onShuttle,
  onClose,
}: {
  locale: ActiveLocale;
  current: OkinawaRailStationId;
  onBuy: (to: OkinawaRailStationId) => void;
  /** 牧志／首里站可轉乘接駁巴士前往瀬長島度假區地圖；其他站不提供。 */
  onShuttle?: () => void;
  onClose: () => void;
}) {
  const copy = getOkinawaRailCopy(locale);
  const currentStation = OKINAWA_RAIL_STATIONS.find((station) => station.id === current) ?? OKINAWA_RAIL_STATIONS[0];
  const destinations = useMemo(() => okinawaRailDestinations(current), [current]);
  const [selectedId, setSelectedId] = useState<OkinawaRailStationId>(destinations[0]?.id ?? current);
  const selected = destinations.find((station) => station.id === selectedId) ?? destinations[0];
  const realFare = selected ? okinawaRailFare(current, selected.id) : 0;

  return <div className="okinawa-rail-backdrop" role="dialog" aria-modal="true" aria-label={copy.panelTitle}>
    <div className="okinawa-rail-panel">
      <header className="okinawa-rail-panel-head">
        <span className="okinawa-rail-panel-mark"><MonorailIcon size={20} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="font-jp text-[15px] font-black leading-tight text-[#3d2b1f]" lang="ja">{copy.panelTitle}</h2>
          <p className="mt-0.5 text-[11px] leading-snug text-[#6b5844]">{copy.panelSubtitle}</p>
        </div>
        <button type="button" className="okinawa-icon-btn" onClick={onClose} aria-label={copy.close}>
          <RailCloseIcon size={14} />
        </button>
      </header>

      <ol className="okinawa-rail-route">
        {OKINAWA_RAIL_STATIONS.map((station, index) => {
          const isCurrent = station.id === current;
          const isSelected = station.id === selectedId;
          return <li key={station.id} className={`okinawa-rail-route-row ${isCurrent ? 'is-current' : ''} ${isSelected ? 'is-selected' : ''}`}>
            <span className="okinawa-rail-route-line" aria-hidden="true" data-first={index === 0} data-last={index === OKINAWA_RAIL_STATIONS.length - 1} />
            <span className="okinawa-rail-route-dot" aria-hidden="true" style={{ color: isCurrent ? station.accent : '#b9ac97' }}>
              <RailStationDot current={isCurrent} size={16} />
            </span>
            <button
              type="button"
              className="okinawa-rail-route-body"
              onClick={() => setSelectedId(station.id)}
              disabled={isCurrent}
              aria-pressed={isSelected}
            >
              <span className="font-jp block text-[13px] font-black leading-tight text-[#3d2b1f]" lang="ja">{station.nameJa}</span>
              <span className="font-jp block text-[10px] font-bold leading-tight text-[#8a6a45]" lang="ja">{station.kana}</span>
              <span className="block text-[10px] font-semibold leading-tight text-[#6b5844]">{locale === 'en' ? station.nameEn : station.nameZh}</span>
            </button>
            {isCurrent
              ? <span className="okinawa-rail-badge">{copy.current}</span>
              : <span className="okinawa-rail-fare-tag">{copy.fareCoins(OKINAWA_RAIL_TICKET_COINS)}</span>}
          </li>;
        })}
      </ol>

      {selected && <div className="okinawa-rail-detail">
        <div className="okinawa-rail-detail-head">
          <StationHeading station={selected} locale={locale} />
          <span className="okinawa-rail-fare">
            <span className="text-[9px] font-black tracking-wider text-[#8a6a45]">{copy.fareLabel}</span>
            <strong className="font-jp text-[17px] font-black leading-none text-[#c1572f]" lang="ja">{copy.fareCoins(OKINAWA_RAIL_TICKET_COINS)}</strong>
            <span className="text-[9px] font-semibold leading-tight text-[#8a6a45]">{copy.realFareNote(realFare)}</span>
          </span>
        </div>
        <p className="mt-2 text-[9px] font-black tracking-wider text-[#8a6a45]">{copy.phraseLabel}</p>
        <p className="font-jp mt-0.5 rounded-lg bg-[#fff3d6] px-2.5 py-1.5 text-[13px] font-bold leading-snug text-[#3d2b1f]" lang="ja">
          {selected.phraseJa}
        </p>
        <p className="mt-1 text-[11px] leading-snug text-[#6b5844]">{locale === 'en' ? selected.phraseEn : selected.phraseZh}</p>
        <button type="button" className="okinawa-rail-buy" onClick={() => onBuy(selected.id)}>
          <TicketIcon size={15} /> {copy.buy}
        </button>
      </div>}

      {onShuttle && <div className="okinawa-rail-shuttle">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 text-[#2f9fb5]"><BusIcon size={18} /></span>
          <div className="min-w-0 flex-1">
            <p className="font-jp text-[12px] font-black text-[#3d2b1f]" lang="ja">{copy.shuttleTitle}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-[#6b5844]">{copy.shuttleBody}</p>
          </div>
        </div>
        <button type="button" className="okinawa-rail-buy is-shuttle mt-2" onClick={onShuttle}>
          <BusIcon size={15} /> {copy.shuttleCta}
        </button>
      </div>}
    </div>
  </div>;
}

function StationHeading({ station, locale }: { station: OkinawaRailStation; locale: ActiveLocale }) {
  return <div className="min-w-0 flex-1">
    <p className="font-jp text-[14px] font-black leading-tight text-[#3d2b1f]" lang="ja">{station.nameJa}</p>
    <p className="font-jp text-[10px] font-bold leading-tight text-[#8a6a45]" lang="ja">
      {station.kana}・{station.romaji}
    </p>
    <p className="mt-0.5 text-[10px] font-semibold leading-tight text-[#6b5844]">{locale === 'en' ? station.nameEn : station.nameZh}</p>
  </div>;
}
