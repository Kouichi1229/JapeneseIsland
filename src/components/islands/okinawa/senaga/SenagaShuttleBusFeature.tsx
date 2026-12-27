'use client';

/**
 * 接駁巴士功能層：把乘車 hook、靠近感應與 UI 疊層收在一起，
 * 島嶼頁面只要接收 `onRideChange`（給 3D 場景）與 `onArrive`（換圖）。
 */
import { useCallback, useEffect } from 'react';
import type { OkinawaRailStationId } from '../../../../data/okinawa/railStations';
import type { ActiveLocale } from '../../../../i18n/types';
import { useOkinawaShuttleBus } from '../../../../features/okinawa/hooks/useOkinawaShuttleBus';
import { useOkinawaShuttleBusProximity } from '../../../../features/okinawa/hooks/useOkinawaShuttleBusProximity';
import type { OkinawaSceneMapId } from '../../../../features/okinawa/engine/okinawaSceneMaps';
import type { OkinawaShuttleBusRideRequest } from '../../../../features/okinawa/hooks/useOkinawaShuttleBus';
import type { OkinawaShuttleBusStage } from '../../../../features/okinawa/engine/okinawaShuttleBus';
import { purchaseOkinawaShuttleBusTicket } from '../../../../features/okinawa/engine/okinawaShuttleBus';
import SenagaShuttleBusLayer from './SenagaShuttleBusLayer';

export default function SenagaShuttleBusFeature({
  locale,
  mapId,
  coins,
  spendCoins,
  tracker,
  hidden = false,
  openSignal = 0,
  onRideChange,
  onArrive,
  onTicketPaid,
}: {
  locale: ActiveLocale;
  mapId: OkinawaSceneMapId;
  coins: number;
  spendCoins: (amount: number) => boolean;
  tracker: { x: number; z: number };
  hidden?: boolean;
  /** 3D 巴士被點擊時由頁面遞增，用來開啟目的地面板。 */
  openSignal?: number;
  onRideChange: (ride: OkinawaShuttleBusRideRequest | null) => void;
  onArrive: (stationId: OkinawaRailStationId) => void;
  onTicketPaid: (freePass: boolean) => void;
}) {
  const bus = useOkinawaShuttleBus(onArrive);
  const near = useOkinawaShuttleBusProximity(
    tracker,
    mapId,
    !bus.ride && !bus.panelOpen && !hidden,
  );

  useEffect(() => {
    if (openSignal > 0) bus.open();
  }, [bus.open, openSignal]);

  useEffect(() => {
    if (hidden) bus.close();
  }, [bus.close, hidden]);

  useEffect(() => {
    onRideChange(bus.ride);
  }, [bus.ride, onRideChange]);

  const buy = useCallback((destination: OkinawaRailStationId) => {
    const ticket = purchaseOkinawaShuttleBusTicket(coins);
    const paid = ticket.freePass ? false : spendCoins(ticket.charged);
    onTicketPaid(!paid);
    bus.start(destination);
  }, [coins, onTicketPaid, spendCoins, bus]);

  const stage: OkinawaShuttleBusStage = bus.phase === 'arriving'
    ? 'arriving'
    : bus.phase === 'boarding' ? 'boarding' : 'cruise';

  return <SenagaShuttleBusLayer
    locale={locale}
    coins={coins}
    near={near}
    panelOpen={bus.panelOpen}
    ride={bus.ride}
    stage={stage}
    progress={bus.progress}
    hidden={hidden}
    onOpen={bus.open}
    onClose={bus.close}
    onBuy={buy}
    onSkip={bus.skip}
  />;
}
