'use client';

import type { OkinawaRailStationId } from '../../../../data/okinawa/railStations';
import type { ActiveLocale } from '../../../../i18n/types';
import {
  okinawaRailBroadcast,
  type OkinawaRailBroadcastId,
} from '../../../../features/okinawa/engine/okinawaRailBroadcast';
import type { OkinawaRailRideStage } from '../../../../features/okinawa/engine/okinawaRailTimeline';
import { useOkinawaRailBroadcast } from '../../../../features/okinawa/hooks/useOkinawaRailBroadcast';
import { getOkinawaRailCopy } from './okinawaRailCopy';
import OkinawaRailMapPanel from './OkinawaRailMapPanel';
import OkinawaRailRideOverlay from './OkinawaRailRideOverlay';

export interface OkinawaRailOverlayRide {
  broadcastId: OkinawaRailBroadcastId;
  stage: OkinawaRailRideStage;
  progress: number;
}

/**
 * ゆいレール 乘車 UI 層：路線圖購票面板、LED 跑馬燈字幕、站員廣播與新手免費體驗券提示。
 *
 * 乘車開始時由 `useOkinawaRailBroadcast` 播放對應 AivisSpeech MP3；
 * 換站、略過或演出結束即停止播放。純計算與資料都在 `features/okinawa/`。
 */
export default function OkinawaRailOverlays({
  locale,
  panelStation,
  onBuy,
  onShuttle,
  onClosePanel,
  ride,
  onSkipRide,
  shuttle,
  onSkipShuttle,
  showFreePassNotice,
  hintStation,
  onGoAttendant,
  onDismissHint,
}: {
  locale: ActiveLocale;
  panelStation: OkinawaRailStationId | null;
  onBuy: (to: OkinawaRailStationId) => void;
  onShuttle?: () => void;
  onClosePanel: () => void;
  ride: OkinawaRailOverlayRide | null;
  onSkipRide: () => void;
  shuttle: OkinawaRailOverlayRide | null;
  onSkipShuttle: () => void;
  showFreePassNotice: boolean;
  hintStation: OkinawaRailStationId | null;
  onGoAttendant: () => void;
  onDismissHint: () => void;
}) {
  const copy = getOkinawaRailCopy(locale);
  useOkinawaRailBroadcast(ride?.broadcastId ?? shuttle?.broadcastId ?? null);
  return <>
    {panelStation && <OkinawaRailMapPanel
      locale={locale}
      current={panelStation}
      onBuy={onBuy}
      onShuttle={onShuttle}
      onClose={onClosePanel}
    />}

    {ride && <OkinawaRailRideOverlay
      locale={locale}
      broadcast={okinawaRailBroadcast(ride.broadcastId)}
      stage={ride.stage}
      progress={ride.progress}
      onSkip={onSkipRide}
    />}

    {shuttle && <OkinawaRailRideOverlay
      locale={locale}
      broadcast={okinawaRailBroadcast(shuttle.broadcastId)}
      stage={shuttle.stage}
      progress={shuttle.progress}
      onSkip={onSkipShuttle}
    />}

    {showFreePassNotice && <div className="okinawa-rail-ticket-notice" role="status">
      {copy.freePassNotice}
    </div>}

    {hintStation && <div className="okinawa-rail-hint" role="status">
      <p className="okinawa-rail-hint-text">{copy.levelHint}</p>
      <div className="okinawa-rail-hint-actions">
        <button type="button" className="okinawa-primary" onClick={onGoAttendant}>{copy.goAttendant}</button>
        <button type="button" className="okinawa-chip" onClick={onDismissHint}>{copy.dismiss}</button>
      </div>
    </div>}
  </>;
}
