'use client';

/**
 * 接駁巴士購票面板：空港與牧志只開往瀬長島；瀬長島只開往空港與牧志。
 * 20 金幣；金幣不足時沿用新手免費觀光體驗券，按鈕改為免費搭乘。
 */
import type { ActiveLocale } from '../../../../i18n/types';
import type {
  OkinawaShuttleBusDestinationId,
  OkinawaShuttleDestination,
} from '../../../../data/okinawa/shuttleBus';
import { OKINAWA_SHUTTLE_BUS_FARE_COINS } from '../../../../data/okinawa/shuttleBus';
import { getOkinawaShuttleBusCopy } from './okinawaShuttleBusCopy';

export default function SenagaShuttleBusPanel({
  locale,
  coins,
  destinations,
  stopLabelJa,
  onBuy,
  onClose,
}: {
  locale: ActiveLocale;
  coins: number;
  destinations: readonly OkinawaShuttleDestination[];
  stopLabelJa: string;
  onBuy: (destination: OkinawaShuttleBusDestinationId) => void;
  onClose: () => void;
}) {
  const copy = getOkinawaShuttleBusCopy(locale);
  const freePass = coins < OKINAWA_SHUTTLE_BUS_FARE_COINS;
  return <div
    className="okinawa-shuttle-bus-backdrop"
    role="presentation"
    onClick={onClose}
  >
    <div
      className="okinawa-shuttle-bus-panel okinawa-safe-bottom"
      role="dialog"
      aria-label={copy.panelTitle}
      onClick={(event) => event.stopPropagation()}
    >
      <header className="okinawa-shuttle-bus-panel-head">
        <div className="min-w-0">
          <p className="font-jp text-[11px] font-black leading-tight" lang="ja">{stopLabelJa}</p>
          <p className="mt-0.5 text-[10px] font-bold opacity-70">{copy.panelSub}</p>
        </div>
        <button type="button" className="okinawa-rail-close" aria-label={copy.close} onClick={onClose}>
          <span aria-hidden="true">✕</span>
        </button>
      </header>
      <p className="okinawa-shuttle-bus-fare">
        {freePass ? copy.freePass : copy.fare.replace('{n}', String(OKINAWA_SHUTTLE_BUS_FARE_COINS))}
      </p>
      <div className="okinawa-shuttle-bus-destinations">
        {destinations.map((destination) => <button
          key={destination.id}
          type="button"
          className="okinawa-shuttle-bus-destination"
          onClick={() => onBuy(destination.id)}
        >
          <span className="okinawa-shuttle-bus-destination-dot" style={{ background: destination.accent }} aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="font-jp block text-[12px] font-black leading-tight" lang="ja">{destination.nameJa}</span>
            <span className="block text-[10px] font-bold opacity-70">{locale === 'zh-TW' ? destination.nameZh : destination.nameEn}</span>
          </span>
        </button>)}
      </div>
    </div>
  </div>;
}
