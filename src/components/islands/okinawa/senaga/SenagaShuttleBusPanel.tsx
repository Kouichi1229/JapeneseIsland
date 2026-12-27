'use client';

/**
 * 「瀬長島接駁巴士」目的地面板：牧志駅／那霸空港駅／首里駅三個目的地、
 * 與單軌同價的 20 金幣票價、上車實用句型與新手免費觀光體驗券提示。
 */
import { useState } from 'react';
import type { OkinawaRailStationId } from '../../../../data/okinawa/railStations';
import {
  OKINAWA_SHUTTLE_BUS_DESTINATIONS,
  OKINAWA_SHUTTLE_BUS_FARE_COINS,
  OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA,
} from '../../../../data/okinawa/shuttleBus';
import type { ActiveLocale } from '../../../../i18n/types';
import { getOkinawaShuttleBusCopy } from './okinawaShuttleBusCopy';
import { BusIcon, RailCloseIcon, RailStationDot, TicketIcon } from '../rail/okinawaRailIcons';

export default function SenagaShuttleBusPanel({
  locale,
  coins,
  onBuy,
  onClose,
}: {
  locale: ActiveLocale;
  coins: number;
  onBuy: (destination: OkinawaRailStationId) => void;
  onClose: () => void;
}) {
  const copy = getOkinawaShuttleBusCopy(locale);
  const [selectedId, setSelectedId] = useState<OkinawaRailStationId>('makishi');
  const selected = OKINAWA_SHUTTLE_BUS_DESTINATIONS.find((station) => station.id === selectedId)
    ?? OKINAWA_SHUTTLE_BUS_DESTINATIONS[0];
  const freePass = coins < OKINAWA_SHUTTLE_BUS_FARE_COINS;

  return <div className="okinawa-rail-backdrop" role="dialog" aria-modal="true" aria-label={copy.panelTitle}>
    <div className="okinawa-rail-panel">
      <header className="okinawa-rail-panel-head">
        <span className="okinawa-rail-panel-mark" style={{ background: '#2f9fb5' }}><BusIcon size={20} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="font-jp text-[15px] font-black leading-tight text-[#3d2b1f]" lang="ja">{copy.title}</h2>
          <p className="font-jp text-[11px] font-bold leading-tight text-[#2f7c8d]" lang="ja">{OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-[#6b5844]">{copy.subtitle}</p>
        </div>
        <button type="button" className="okinawa-icon-btn" onClick={onClose} aria-label={copy.close}>
          <RailCloseIcon size={14} />
        </button>
      </header>

      <p className="mt-2 text-[9px] font-black tracking-wider text-[#8a6a45]">{copy.destinationLabel}</p>
      <ol className="okinawa-rail-route">
        {OKINAWA_SHUTTLE_BUS_DESTINATIONS.map((station, index) => {
          const isSelected = station.id === selectedId;
          return <li key={station.id} className={`okinawa-rail-route-row ${isSelected ? 'is-selected' : ''}`}>
            <span className="okinawa-rail-route-line" aria-hidden="true" data-first={index === 0} data-last={index === OKINAWA_SHUTTLE_BUS_DESTINATIONS.length - 1} />
            <span className="okinawa-rail-route-dot" aria-hidden="true" style={{ color: isSelected ? station.accent : '#b9ac97' }}>
              <RailStationDot current={isSelected} size={16} />
            </span>
            <button
              type="button"
              className="okinawa-rail-route-body"
              onClick={() => setSelectedId(station.id)}
              aria-pressed={isSelected}
            >
              <span className="font-jp block text-[13px] font-black leading-tight text-[#3d2b1f]" lang="ja">{station.nameJa}</span>
              <span className="font-jp block text-[10px] font-bold leading-tight text-[#8a6a45]" lang="ja">{station.kana}</span>
              <span className="block text-[10px] font-semibold leading-tight text-[#6b5844]">{locale === 'en' ? station.nameEn : station.nameZh}</span>
            </button>
            <span className="okinawa-rail-fare-tag">{copy.fareCoins(OKINAWA_SHUTTLE_BUS_FARE_COINS)}</span>
          </li>;
        })}
      </ol>

      {selected && <div className="okinawa-rail-detail">
        <div className="okinawa-rail-detail-head">
          <div className="min-w-0 flex-1">
            <p className="font-jp text-[14px] font-black leading-tight text-[#3d2b1f]" lang="ja">{selected.nameJa}</p>
            <p className="font-jp text-[10px] font-bold leading-tight text-[#8a6a45]" lang="ja">{selected.kana}・{selected.romaji}</p>
          </div>
          <span className="okinawa-rail-fare">
            <span className="text-[9px] font-black tracking-wider text-[#8a6a45]">{copy.fareLabel}</span>
            <strong className="font-jp text-[17px] font-black leading-none text-[#c1572f]" lang="ja">{copy.fareCoins(OKINAWA_SHUTTLE_BUS_FARE_COINS)}</strong>
          </span>
        </div>
        <p className="mt-2 text-[9px] font-black tracking-wider text-[#8a6a45]">{copy.phraseLabel}</p>
        <p className="font-jp mt-0.5 rounded-lg bg-[#e8f7fb] px-2.5 py-1.5 text-[13px] font-bold leading-snug text-[#123f63]" lang="ja">
          {selected.phraseJa}
        </p>
        <p className="mt-1 text-[11px] leading-snug text-[#6b5844]">{locale === 'en' ? selected.phraseEn : selected.phraseZh}</p>
        {freePass && <p className="mt-2 rounded-lg bg-[#fff3d6] px-2.5 py-1.5 text-[10px] font-bold leading-snug text-[#8a5a1f]">{copy.freePassNotice}</p>}
        <button type="button" className="okinawa-rail-buy is-shuttle" onClick={() => onBuy(selected.id)}>
          <TicketIcon size={15} /> {copy.buy}
        </button>
      </div>}
    </div>
  </div>;
}
