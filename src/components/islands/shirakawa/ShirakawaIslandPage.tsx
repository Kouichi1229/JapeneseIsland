'use client';

import { useEffect, useRef, useState } from 'react';
import { SHIRAKAWA_INITIAL_ZONE, SHIRAKAWA_ZONES } from '../../../data/shirakawa/zones';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { SHIRAKAWA_NPC_BY_ID, SHIRAKAWA_NPC_STATION_COUNT, type ShirakawaNpc } from '../../../data/shirakawa/npcs';
import { shirakawaBusStop } from '../../../data/shirakawa/busRoute';
import type { ShirakawaInteraction } from '../../../data/shirakawa/interactions';
import { getShirakawaCopy } from '../../../data/shirakawa/ui';
import {
  SHIRAKAWA_BUS_RIDE_SECONDS,
  advanceShirakawaBusRide,
  beginShirakawaBusRide,
  createShirakawaBusIdle,
  type ShirakawaBusRideState,
} from '../../../features/shirakawa/engine/shirakawaBusRide';
import { SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS } from '../../../features/shirakawa/engine/shirakawaIllumination';
import {
  shirakawaNpcForStation,
  shirakawaNpcStationTarget,
  shirakawaNextStationNpc,
} from '../../../features/shirakawa/engine/shirakawaNpcPlacement';
import { useI18n } from '../../../i18n/LocaleProvider';
import { useProgress } from '../../../hooks/useProgress';
import { useMobileViewport } from '../../../hooks/useMobileViewport';
import VirtualJoystick, { type JoystickVector } from '../../ui/VirtualJoystick';
import ShirakawaBusOverlay from './ShirakawaBusOverlay';
import ShirakawaHud from './ShirakawaHud';
import ShirakawaNpcDialog from './ShirakawaNpcDialog';
import ShirakawaScene from './ShirakawaScene';

/**
 * 白川鄉・合掌村實境體驗：四大雪夜分區、接駁巴士轉場與和田家圍爐裏。
 *
 * 玩家以 Q 版主角親自走在雪地上（鍵盤、手機搖桿或點擊雪地），
 * 鏡頭是過肩第三人稱跟隨視角，走到 NPC 面前就能寒暄。
 */
export default function ShirakawaIslandPage() {
  const { locale } = useI18n();
  const copy = getShirakawaCopy(locale);
  const { progress } = useProgress();
  const mobile = useMobileViewport();
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const [zoneId, setZoneId] = useState<ShirakawaZoneId>(SHIRAKAWA_INITIAL_ZONE);
  const [climbToken, setClimbToken] = useState(0);
  const [interior, setInterior] = useState(false);
  const [busOpen, setBusOpen] = useState(false);
  const [ride, setRide] = useState<ShirakawaBusRideState>(createShirakawaBusIdle);
  const [isIlluminated, setIsIlluminated] = useState(false);
  const [illuminationElapsed, setIlluminationElapsed] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [fadeNonce, setFadeNonce] = useState(0);
  const [station, setStation] = useState(1);
  const [talkNpcId, setTalkNpcId] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    if (ride.phase === 'idle' || ride.phase === 'arrived') return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setRide((current) => advanceShirakawaBusRide(current, delta));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ride.phase]);

  useEffect(() => {
    if (ride.phase !== 'arrived' || !ride.to) return;
    setZoneId(ride.to);
    setInterior(false);
    setBusOpen(false);
    setFadeNonce((nonce) => nonce + 1);
    setRide(createShirakawaBusIdle());
  }, [ride.phase, ride.to]);

  useEffect(() => {
    if (!isIlluminated) {
      setIlluminationElapsed(0);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      setIlluminationElapsed(elapsed);
      if (elapsed < SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isIlluminated]);

  useEffect(() => () => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  };

  const depart = (destination: ShirakawaZoneId) => {
    const next = beginShirakawaBusRide(zoneId, destination);
    if (next.phase === 'idle') {
      setBusOpen(false);
      return;
    }
    setInterior(false);
    setBusOpen(false);
    setRide(next);
  };

  const skipRide = () => {
    setRide((current) => current.phase === 'idle'
      ? current
      : { ...current, phase: 'arrived', elapsed: SHIRAKAWA_BUS_RIDE_SECONDS });
  };

  const handleInteract = (interaction: ShirakawaInteraction) => {
    switch (interaction.kind) {
      case 'bus':
        setBusOpen(true);
        break;
      case 'climb':
        showToast(copy.climbToast);
        break;
      case 'door':
        setInterior(true);
        break;
      case 'illumination':
        setIsIlluminated((current) => !current);
        break;
      case 'photo': {
        const messages: Record<string, string> = {
          'a-binoculars': copy.binocularToast,
          'b-pavilion': copy.pavilionToast,
          'c-photo-spot': copy.photoToast,
          'c-ema-wall': copy.emaToast,
        };
        showToast(messages[interaction.id] ?? copy.photoToast);
        break;
      }
      default:
        break;
    }
  };

  const english = locale === 'en';
  const talkNpc = talkNpcId ? SHIRAKAWA_NPC_BY_ID.get(talkNpcId) ?? null : null;
  const targetNpc = interior ? null : shirakawaNpcStationTarget(zoneId, station);
  const currentNpc = shirakawaNpcForStation(station);

  const talkTo = (npc: ShirakawaNpc) => setTalkNpcId(npc.id);

  /** 寒暄確認：只有當前主線站點會推進進度，其餘 NPC 只回覆自由招呼。 */
  const confirmTalk = () => {
    if (!talkNpc) return;
    const name = english ? talkNpc.nameEn : talkNpc.nameZh;
    if (talkNpc.station === null) {
      showToast(copy.npcFreeTalk);
    } else if (talkNpc.station === station) {
      const next = shirakawaNextStationNpc(station);
      if (next) {
        setStation(next.station ?? station);
        showToast(copy.npcGreeted.replace('{name}', name).replace('{next}', english ? next.nameEn : next.nameZh));
      } else {
        showToast(copy.npcFinalGreeted.replace('{name}', name));
      }
    } else {
      const currentName = currentNpc ? (english ? currentNpc.nameEn : currentNpc.nameZh) : '';
      showToast(copy.npcNotCurrent.replace('{name}', currentName));
    }
    setTalkNpcId(null);
  };

  const busPaused = busOpen || ride.phase !== 'idle';

  return <main className={`shirakawa-page${interior ? ' is-interior' : ''}`} data-locale={locale}>
    <section className="shirakawa-stage" aria-label={copy.title}>
      <ShirakawaScene
        zoneId={zoneId}
        interior={interior}
        illuminated={isIlluminated}
        illuminationElapsed={illuminationElapsed}
        paused={busPaused}
        frozen={busPaused || Boolean(talkNpcId)}
        mobile={mobile}
        appearance={progress.appearance}
        virtualMoveRef={virtualMoveRef}
        targetNpcId={targetNpc?.id ?? null}
        climbToken={climbToken}
        onSelectBus={() => setBusOpen(true)}
        onInteract={handleInteract}
        onTalkNpc={talkTo}
        onExitInterior={() => { setTalkNpcId(null); setInterior(false); }}
      />
    </section>

    <ShirakawaHud
      copy={copy}
      zoneId={zoneId}
      interior={interior}
      illuminated={isIlluminated}
      station={station}
      stationTotal={SHIRAKAWA_NPC_STATION_COUNT}
      onOpenBus={() => setBusOpen(true)}
      onClimbObservatory={() => setClimbToken((token) => token + 1)}
      onToggleIllumination={() => setIsIlluminated((current) => !current)}
      onExitInterior={() => { setTalkNpcId(null); setInterior(false); }}
    />

    {talkNpc && <ShirakawaNpcDialog
      npc={talkNpc}
      copy={copy}
      english={english}
      isCurrent={talkNpc.station !== null && talkNpc.station === station}
      onClose={() => setTalkNpcId(null)}
      onConfirm={confirmTalk}
    />}

    {toast && <div className="shirakawa-toast" role="status">{toast}</div>}

    {busOpen && <div className="shirakawa-bus-panel" role="dialog" aria-modal="true" aria-label={copy.busPanelTitle}>
      <div className="shirakawa-bus-panel-body">
        <h2>{copy.busPanelTitle}</h2>
        <p>{copy.busPanelHint}</p>
        <ul>
          {SHIRAKAWA_ZONES.filter((zone) => zone.id !== zoneId).map((zone) => {
            const stop = shirakawaBusStop(zone.id);
            return <li key={zone.id}>
              <button type="button" onClick={() => depart(zone.id)}>
                <span className="shirakawa-bus-stop-index">{zone.order}</span>
                <span className="shirakawa-bus-stop-name">
                  <strong lang="ja" className="font-jp">{stop.nameJa}</strong>
                  <small>{copy.zones[zone.id].title}</small>
                </span>
                <span className="shirakawa-bus-stop-go">{copy.busDepart}</span>
              </button>
            </li>;
          })}
        </ul>
        <button type="button" className="shirakawa-secondary" onClick={() => setBusOpen(false)}>{copy.close}</button>
      </div>
    </div>}

    {mobile && !busPaused && !talkNpc && <VirtualJoystick
      onChange={(vector) => { virtualMoveRef.current = vector; }}
      label={copy.joystickLabel}
    />}

    <ShirakawaBusOverlay copy={copy} ride={ride} onSkip={skipRide} />
    {fadeNonce > 0 && <div key={fadeNonce} className="shirakawa-fade" aria-hidden="true" />}
  </main>;
}
