'use client';

/**
 * 接駁巴士的整組 UI 疊層：靠近提示、目的地面板與車內雙語字幕。
 *
 * 由 `SenagaShuttleBusFeature` 傳入狀態，讓島嶼頁面維持精簡；
 * 購票扣款仍交給頁面的 `spendCoins`，搭車狀態機在 features/okinawa。
 */
import type { ActiveLocale } from '../../../../i18n/types';
import type { OkinawaShuttleBusDestinationId } from '../../../../data/okinawa/shuttleBus';
import type { OkinawaShuttleDestination } from '../../../../data/okinawa/shuttleBus';
import type { OkinawaShuttleBusRideRequest } from '../../../../features/okinawa/hooks/useOkinawaShuttleBus';
import type { OkinawaShuttleBusStage } from '../../../../features/okinawa/engine/okinawaShuttleBus';
import { getOkinawaShuttleBusCopy } from './okinawaShuttleBusCopy';
import { BusIcon } from '../rail/okinawaRailIcons';
import SenagaShuttleBusPanel from './SenagaShuttleBusPanel';
import SenagaShuttleBusOverlay from './SenagaShuttleBusOverlay';

export default function SenagaShuttleBusLayer({
  locale,
  coins,
  near,
  panelOpen,
  ride,
  destinations,
  stopLabelJa,
  stage,
  progress,
  hidden = false,
  onOpen,
  onClose,
  onBuy,
  onSkip,
}: {
  locale: ActiveLocale;
  coins: number;
  near: boolean;
  panelOpen: boolean;
  ride: OkinawaShuttleBusRideRequest | null;
  destinations: readonly OkinawaShuttleDestination[];
  stopLabelJa: string;
  stage: OkinawaShuttleBusStage;
  progress: number;
  hidden?: boolean;
  onOpen: () => void;
  onClose: () => void;
  onBuy: (destination: OkinawaShuttleBusDestinationId) => void;
  onSkip: () => void;
}) {
  const copy = getOkinawaShuttleBusCopy(locale);
  const destination = ride ? destinations.find((entry) => entry.id === ride.destination) ?? null : null;
  return <>
    {near && !panelOpen && !ride && !hidden && <button
      type="button"
      className="okinawa-bench-prompt"
      onClick={onOpen}
    >
      <span className="okinawa-bench-prompt-icon" aria-hidden="true"><BusIcon size={22} /></span>
      <span>
        <span className="font-jp block text-[12px] font-black leading-tight" lang="ja">{stopLabelJa}</span>
        <span className="block text-[10px] font-bold opacity-85">{copy.prompt}</span>
      </span>
    </button>}

    {panelOpen && <SenagaShuttleBusPanel
      locale={locale}
      coins={coins}
      destinations={destinations}
      stopLabelJa={stopLabelJa}
      onBuy={onBuy}
      onClose={onClose}
    />}
    {ride && destination && <SenagaShuttleBusOverlay
      locale={locale}
      destination={destination}
      stage={stage}
      progress={progress}
      onSkip={onSkip}
    />}
  </>;
}
