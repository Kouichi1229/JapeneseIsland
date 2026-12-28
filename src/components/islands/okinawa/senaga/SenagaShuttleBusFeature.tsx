'use client';

/**
 * 接駁巴士功能層：把乘車 hook、靠近感應與 UI 疊層收在一起，
 * 島嶼頁面只要接收 `onRideChange`（給 3D 場景）與 `onArrive`（換圖）。
 * 同一組元件同時服務瀬長島、那霸空港與牧志國際通三座站牌。
 */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { OkinawaShuttleBusDestinationId } from '../../../../data/okinawa/shuttleBus';
import { shuttleBusDestinationsForMap, shuttleBusStopForMap } from '../../../../data/okinawa/shuttleBus';
import type { ActiveLocale } from '../../../../i18n/types';
import { useOkinawaShuttleBus } from '../../../../features/okinawa/hooks/useOkinawaShuttleBus';
import { useOkinawaShuttleBusProximity } from '../../../../features/okinawa/hooks/useOkinawaShuttleBusProximity';
import type { OkinawaSceneMapId } from '../../../../features/okinawa/engine/okinawaSceneMaps';
import type { OkinawaShuttleBusRideRequest } from '../../../../features/okinawa/hooks/useOkinawaShuttleBus';
import type { OkinawaShuttleBusStage } from '../../../../features/okinawa/engine/okinawaShuttleBus';
import {
  okinawaShuttleBusTimingPlan,
  purchaseOkinawaShuttleBusTicket,
} from '../../../../features/okinawa/engine/okinawaShuttleBus';
import {
  startOkinawaShuttleBusBroadcast,
  type OkinawaShuttleBusBroadcastPlayback,
} from '../../../../features/okinawa/audio/okinawaShuttleBusBroadcastPlayer';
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
  onArrive: (destination: OkinawaShuttleBusDestinationId) => void;
  onTicketPaid: (freePass: boolean) => void;
}) {
  const bus = useOkinawaShuttleBus(onArrive);
  const destinations = useMemo(() => shuttleBusDestinationsForMap(mapId), [mapId]);
  const near = useOkinawaShuttleBusProximity(
    tracker,
    mapId,
    !bus.ride && !bus.panelOpen && !hidden,
  );
  const broadcastRef = useRef<OkinawaShuttleBusBroadcastPlayback | null>(null);

  const stopBroadcast = useCallback(() => {
    broadcastRef.current?.stop();
    broadcastRef.current = null;
  }, []);

  useEffect(() => {
    if (openSignal > 0 && !hidden) bus.open();
  }, [bus.open, hidden, openSignal]);

  useEffect(() => {
    if (hidden) bus.close();
  }, [bus.close, hidden]);

  useEffect(() => {
    onRideChange(bus.ride);
  }, [bus.ride, onRideChange]);

  // 乘車演出結束、略過或離島時立刻收掉廣播，避免車已到站聲音還在播。
  useEffect(() => {
    if (!bus.ride) stopBroadcast();
  }, [bus.ride, stopBroadcast]);

  useEffect(() => stopBroadcast, [stopBroadcast]);

  const buy = useCallback((destination: OkinawaShuttleBusDestinationId) => {
    const ticket = purchaseOkinawaShuttleBusTicket(coins);
    const paid = ticket.freePass ? false : spendCoins(ticket.charged);
    onTicketPaid(!paid);
    // 必須在點擊事件的同一個手勢中同步建立並播放 MP3，才不會被 Autoplay 政策攔截。
    stopBroadcast();
    const playback = startOkinawaShuttleBusBroadcast(destination);
    broadcastRef.current = playback;
    // 車程長度對齊廣播：真的開播才用音檔長度，沒有音檔就改用字幕估算。
    bus.start(destination, mapId, okinawaShuttleBusTimingPlan(destination, { audio: Boolean(playback) }));
  }, [coins, mapId, onTicketPaid, spendCoins, bus, stopBroadcast]);

  const skip = useCallback(() => {
    stopBroadcast();
    bus.skip();
  }, [bus, stopBroadcast]);

  const stage: OkinawaShuttleBusStage = bus.phase === 'arriving'
    ? 'arriving'
    : bus.phase === 'boarding' ? 'boarding' : 'cruise';

  return <SenagaShuttleBusLayer
    locale={locale}
    coins={coins}
    near={near}
    panelOpen={bus.panelOpen}
    ride={bus.ride}
    destinations={destinations}
    stopLabelJa={shuttleBusStopForMap(mapId)?.labelJa ?? ''}
    stage={stage}
    progress={bus.progress}
    hidden={hidden}
    onOpen={bus.open}
    onClose={bus.close}
    onBuy={buy}
    onSkip={skip}
  />;
}
