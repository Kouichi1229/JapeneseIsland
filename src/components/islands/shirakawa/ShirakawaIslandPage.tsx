'use client';

import { useEffect, useRef, useState } from 'react';
import { SHIRAKAWA_INITIAL_ZONE } from '../../../data/shirakawa/zones';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import {
  SHIRAKAWA_CHIEF_NPC_ID,
  type ShirakawaNpc,
  type ShirakawaNpcAction,
} from '../../../data/shirakawa/npcs';
import type { ShirakawaInteraction } from '../../../data/shirakawa/interactions';
import { getShirakawaCopy } from '../../../data/shirakawa/ui';
import { getShirakawaViewCopy } from '../../../data/shirakawa/uiView';
import { SHIRAKAWA_CERTIFICATE, SHIRAKAWA_STAMP_TOTAL } from '../../../data/shirakawa/stamps';
import {
  SHIRAKAWA_BUS_RIDE_SECONDS,
  advanceShirakawaBusRide,
  beginShirakawaBusRide,
  createShirakawaBusIdle,
  type ShirakawaBusRideState,
} from '../../../features/shirakawa/engine/shirakawaBusRide';
import { SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS } from '../../../features/shirakawa/engine/shirakawaIllumination';
import { SHIRAKAWA_FINALE_SECONDS } from '../../../features/shirakawa/engine/shirakawaFinaleCamera';
import { shirakawaNpcForStation, shirakawaNpcStationTarget } from '../../../features/shirakawa/engine/shirakawaNpcPlacement';
import { fillShirakawaTemplate } from '../../../features/shirakawa/engine/shirakawaKasetsuCopy';
import { currentKasetsuQuestion, kasetsuCloseIntent } from '../../../features/shirakawa/engine/shirakawaKasetsuFlow';
import { playShirakawaVoice, stopShirakawaVoice } from '../../../features/shirakawa/audio/shirakawaKasetsuVoice';
import {
  shirakawaIsFinalStation,
  shirakawaNextStation,
  shirakawaStationEntry,
  shirakawaStationLessonIdOf,
  shirakawaStationTitle,
} from '../../../features/shirakawa/engine/shirakawaStationFlow';
import { useShirakawaBinocular } from '../../../features/shirakawa/hooks/useShirakawaBinocular';
import { useShirakawaSouvenirs } from '../../../features/shirakawa/hooks/useShirakawaSouvenirs';
import { useShirakawaToast } from '../../../features/shirakawa/hooks/useShirakawaToast';
import { useShirakawaGoldSealShowcase } from '../../../features/shirakawa/hooks/useShirakawaGoldSealShowcase';
import { useShirakawaJourney } from '../../../features/shirakawa/hooks/useShirakawaJourney';
import { useI18n } from '../../../i18n/LocaleProvider';
import { useProgress } from '../../../hooks/useProgress';
import { useMobileViewport } from '../../../hooks/useMobileViewport';
import VirtualJoystick, { type JoystickVector } from '../../ui/VirtualJoystick';
import ShirakawaBinocularOverlay from './ShirakawaBinocularOverlay';
import ShirakawaBusOverlay from './ShirakawaBusOverlay';
import ShirakawaBusPanel from './ShirakawaBusPanel';
import ShirakawaCertificateModal from './ShirakawaCertificateModal';
import ShirakawaGoldSealBanner from './ShirakawaGoldSealBanner';
import ShirakawaHud from './ShirakawaHud';
import ShirakawaKasetsuDialog from './ShirakawaKasetsuDialog';
import ShirakawaScene from './ShirakawaScene';

/** NPC 微動作事件：對話選項一按下就讓 3D 角色同步演出。 */
export interface ShirakawaNpcReaction {
  npcId: string;
  action: ShirakawaNpcAction;
  nonce: number;
}

/**
 * 白川鄉・合掌村實境體驗：四大雪夜分區、接駁巴士轉場、和田家圍爐裏，
 * 加上六站假設句型實境對話、點燈印章卡、全村亮燈大結局與村長進階挑戰。
 *
 * 玩家以 Q 版主角親自走在雪地上（鍵盤、手機搖桿或點擊雪地），
 * 鏡頭是過肩第三人稱跟隨視角，走到村民面前就能開始本站對話。
 */
export default function ShirakawaIslandPage() {
  const { locale } = useI18n();
  const copy = getShirakawaCopy(locale);
  const viewCopy = getShirakawaViewCopy(locale);
  const english = locale === 'en';
  const { progress } = useProgress();
  const souvenirs = useShirakawaSouvenirs();
  const journey = useShirakawaJourney(souvenirs.goshuinOwned);
  const mobile = useMobileViewport();
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const [zoneId, setZoneId] = useState<ShirakawaZoneId>(SHIRAKAWA_INITIAL_ZONE);
  const [climbToken, setClimbToken] = useState(0);
  const binocular = useShirakawaBinocular();
  const binocularOpen = binocular.binocularOpen;
  const [interior, setInterior] = useState(false);
  const [busOpen, setBusOpen] = useState(false);
  const [ride, setRide] = useState<ShirakawaBusRideState>(createShirakawaBusIdle);
  const [isIlluminated, setIsIlluminated] = useState(false);
  const [illuminationElapsed, setIlluminationElapsed] = useState(0);
  const [finale, setFinale] = useState(false);
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [goldCoinsGranted, setGoldCoinsGranted] = useState(false);
  const [reaction, setReaction] = useState<ShirakawaNpcReaction | null>(null);
  const { toast, showToast } = useShirakawaToast();
  const [fadeNonce, setFadeNonce] = useState(0);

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
    binocular.closeBinoculars();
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
    // 大結局要等鏡頭拉遠演完，計時器因此跑得比單純點燈久一點。
    const duration = finale
      ? Math.max(SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS, SHIRAKAWA_FINALE_SECONDS)
      : SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS;
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      setIlluminationElapsed(elapsed);
      if (elapsed < duration) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [finale, isIlluminated]);

  // 村長頒獎演出：3.5 秒的展示期結束就自動收掉印章、粒子與橫幅。
  const showcase = useShirakawaGoldSealShowcase(() => showToast(copy.goldStampEarned));

  // 大結局：鏡頭拉遠與全村亮燈都演完，才把和紙紀念證書端出來。
  useEffect(() => {
    if (!finale || !isIlluminated) return;
    const seconds = Math.max(SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS, SHIRAKAWA_FINALE_SECONDS);
    if (illuminationElapsed < seconds) return;
    setCertificateOpen(true);
  }, [finale, isIlluminated, illuminationElapsed]);

  useEffect(() => () => stopShirakawaVoice(), []);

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
        if (interaction.id === 'a-binoculars') {
          binocular.openBinoculars();
          break;
        }
        const messages: Record<string, string> = {
          'b-pavilion': copy.chiefChallengeHint,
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

  /** 走近村民：村長開挑戰、主線站點開本站對話，其餘給對應提示。 */
  const talkTo = (npc: ShirakawaNpc) => {
    if (npc.id === SHIRAKAWA_CHIEF_NPC_ID) {
      journey.start('chief-challenge');
      return;
    }
    const station = npc.station;
    if (!station) return;
    const entry = shirakawaStationEntry(journey.completed, station, souvenirs.goshuinOwned);
    if (entry === 'locked') {
      const pending = journey.pendingStation ? shirakawaNpcForStation(journey.pendingStation) : null;
      const name = pending ? (english ? pending.nameEn : pending.nameZh) : '';
      showToast(fillShirakawaTemplate(copy.npcNotCurrent, { name }));
      return;
    }
    journey.start(shirakawaStationLessonIdOf(station));
  };

  /** 選項一按下：先讓 3D 村民同步演出點頭／歪頭／後退，再推進對話狀態。 */
  const handleAnswer = (optionId: string) => {
    const lesson = journey.lesson;
    const state = journey.state;
    if (!lesson || !state) return;
    const option = currentKasetsuQuestion(state).options.find((entry) => entry.id === optionId);
    if (option) {
      setReaction({
        npcId: lesson.npcId,
        action: option.kind === 'correct' ? 'nod' : option.motion ?? 'tiltHead',
        nonce: Date.now(),
      });
    }
    journey.answer(optionId);
  };

  /** 本站跑完：蓋章、提示下一站；第六站寫入御朱印並觸發全村亮燈大結局。 */
  const finishLesson = () => {
    const lesson = journey.finish();
    if (!lesson) return;
    if (lesson.station === null) {
      // 村長九題全數通過：首通寫入金色合掌印章並實發 200 金幣，接著演動森風頒獎。
      const granted = souvenirs.claimGoldSeal();
      setGoldCoinsGranted(granted);
      showcase.play();
      setReaction({ npcId: lesson.npcId, action: 'nod', nonce: Date.now() });
      return;
    }
    const station = lesson.station;
    if (shirakawaIsFinalStation(station)) {
      souvenirs.claimGoshuin();
      setFinale(true);
      setIsIlluminated(true);
      showToast(copy.finaleToast);
      return;
    }
    const next = shirakawaNextStation(station);
    const nextTitle = next ? shirakawaStationTitle(next, english) : '';
    showToast(nextTitle
      ? fillShirakawaTemplate(copy.stampEarned, { current: station, next: nextTitle })
      : copy.stampAllEarned);
  };

  /**
   * 右上角 ✕：作答正確後與底部「繼續／完成本站」完全等效。
   * 最後一題先結算印章再關窗，其餘先推進下一題再關窗；尚未作答或答錯重選中才直接關閉。
   */
  const closeDialogue = () => {
    const state = journey.state;
    const intent = state ? kasetsuCloseIntent(state) : 'close';
    if (intent === 'finish') {
      finishLesson();
      return;
    }
    if (intent === 'advance') journey.advance();
    journey.close();
  };

  const pendingNpc = journey.pendingStation ? shirakawaNpcForStation(journey.pendingStation) : null;
  const targetNpc = interior || !journey.pendingStation
    ? null
    : shirakawaNpcStationTarget(zoneId, journey.pendingStation);
  const nextStationTitle = journey.pendingStation
    ? shirakawaStationTitle(journey.pendingStation, english)
    : null;
  const busPaused = busOpen || ride.phase !== 'idle';
  const dialogueOpen = Boolean(journey.state);
  const showcaseOpen = showcase.active && showcase.elapsed >= 0;
  const finaleElapsed = finale ? illuminationElapsed : -1;

  return <main className={`shirakawa-page${interior ? ' is-interior' : ''}`} data-locale={locale}>
    <section className="shirakawa-stage" aria-label={copy.title}>
      <ShirakawaScene
        zoneId={zoneId}
        interior={interior}
        illuminated={isIlluminated}
        illuminationElapsed={illuminationElapsed}
        finaleElapsed={finaleElapsed}
        showcaseElapsed={showcaseOpen ? showcase.elapsed : -1}
        paused={busPaused}
        frozen={busPaused || dialogueOpen || showcaseOpen || binocularOpen}
        mobile={mobile}
        appearance={progress.appearance}
        virtualMoveRef={virtualMoveRef}
        targetNpcId={targetNpc?.id ?? null}
        reaction={reaction}
        climbToken={climbToken}
        binocular={binocularOpen}
        binocularPan={binocular.binocularPan}
        binocularPitch={binocular.binocularPitch}
        binocularZoom={binocular.binocularZoom}
        onSelectBus={() => setBusOpen(true)}
        onInteract={handleInteract}
        onTalkNpc={talkTo}
        onExitInterior={() => { journey.close(); setInterior(false); }}
      />
    </section>

    <ShirakawaHud
      copy={copy}
      english={english}
      zoneId={zoneId}
      interior={interior}
      illuminated={isIlluminated}
      illuminationLocked={!isIlluminated && journey.stampCount < SHIRAKAWA_STAMP_TOTAL && !journey.freeReview}
      stampCount={journey.stampCount}
      stampTotal={SHIRAKAWA_STAMP_TOTAL}
      stampsEarned={journey.completed}
      goldEarned={journey.goldEarned || souvenirs.goldSealOwned}
      freeReview={journey.freeReview}
      pendingInterior={pendingNpc?.space === 'interior'}
      onOpenBus={() => setBusOpen(true)}
      onClimbObservatory={() => setClimbToken((token) => token + 1)}
      onBinocularLook={binocular.openBinoculars}
      onToggleIllumination={() => setIsIlluminated((current) => !current)}
      onExitInterior={() => { journey.close(); setInterior(false); }}
    />

    {journey.state && <ShirakawaKasetsuDialog
      state={journey.state}
      copy={copy}
      viewCopy={viewCopy}
      english={english}
      playerName={copy.playerNameFallback}
      nextStationTitle={nextStationTitle}
      onAnswer={handleAnswer}
      onAdvance={journey.advance}
      onFinish={finishLesson}
      onScrambleWrong={() => {
        const lesson = journey.lesson;
        if (!lesson) return;
        setReaction({ npcId: lesson.npcId, action: 'tiltHead', nonce: Date.now() });
      }}
      onClose={closeDialogue}
    />}

    {showcaseOpen && <ShirakawaGoldSealBanner
      copy={copy}
      english={english}
      coinsGranted={goldCoinsGranted}
      playerName={copy.playerNameFallback}
    />}

    {certificateOpen && <ShirakawaCertificateModal
      copy={copy}
      english={english}
      playerName={copy.playerNameFallback}
      owned={souvenirs.goshuinOwned}
      onClaim={souvenirs.claimGoshuin}
      onReplayVoice={() => playShirakawaVoice(SHIRAKAWA_CERTIFICATE.endingVoice)}
      onClose={() => setCertificateOpen(false)}
    />}

    {toast && <div className="shirakawa-toast" role="status">{toast}</div>}

    {busOpen && <ShirakawaBusPanel
      copy={copy}
      zoneId={zoneId}
      onDepart={depart}
      onClose={() => setBusOpen(false)}
    />}

    {binocularOpen && <ShirakawaBinocularOverlay
      copy={viewCopy}
      pan={binocular.binocularPan}
      pitch={binocular.binocularPitch}
      zoom={binocular.binocularZoom}
      onPan={binocular.panBinoculars}
      onPitch={binocular.pitchBinoculars}
      onZoom={binocular.zoomBinoculars}
      onExit={binocular.closeBinoculars}
    />}

    {mobile && !busPaused && !dialogueOpen && !showcaseOpen && !binocularOpen && <VirtualJoystick
      onChange={(vector) => { virtualMoveRef.current = vector; }}
      label={copy.joystickLabel}
    />}

    <ShirakawaBusOverlay copy={copy} ride={ride} onSkip={skipRide} />
    {fadeNonce > 0 && <div key={fadeNonce} className="shirakawa-fade" aria-hidden="true" />}
  </main>;
}
