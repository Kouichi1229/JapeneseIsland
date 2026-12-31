'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import type { CharacterAppearance } from '../../../types';
import { useI18n } from '../../../i18n';
import { canvasDpr, canvasGl } from '../../../utils/canvasQuality';
import { guardWebGLContext } from '../../../utils/threeResources';
import { usePageHidden } from '../../../hooks/usePageVisibility';
import { playPortalWarp } from '../../../utils/soundEffects';
import { GameIcon } from '../../ui/GameIcons';
import VirtualJoystick, { type JoystickVector } from '../../ui/VirtualJoystick';
import OrientationHint from '../../ui/OrientationHint';
import SceneLoadingOverlay from '../SceneLoadingOverlay';
import type { WorldTheme } from '../WorldScene';
import { TEA_STREET_STATIONS, type TeaStreetStationId } from '../../../features/world/engine/teaStreetLayout';
import { readLovePlayerProfile } from '../../../features/love/persistence/loveProfileStorage';
import { getKeigoAct, type KeigoActId, type KeigoStationId } from '../../../data/keigo';
import { KEIGO_UI } from '../../../data/keigo/ui';
import { KEIGO_SHOP_GREETINGS, KEIGO_SHOP_GUIDE } from '../../../data/keigo/shopChats';
import {
  advanceKeigo,
  answerKeigoOption,
  createKeigoState,
  type KeigoDialogueState,
} from '../../../features/keigo/engine/keigoDialogue';
import {
  KEIGO_STATION_COUNT,
  keigoNextStationId,
  keigoPendingStation,
  keigoStationCompleted,
  keigoStationOfAct,
  keigoStationUnlocked,
  startKeigoStation,
} from '../../../features/keigo/engine/keigoStationFlow';
import { stopKeigoVoice } from '../../../features/keigo/audio/keigoVoicePlayer';
import { getShopInterior, parseShopInteriorView } from '../../../features/world/engine/teaStreetShopInteriors';
import {
  INITIAL_SHOP_VISIT,
  beginShopEnter,
  beginShopExit,
  shopVisitSettled,
  shopVisitVeil,
  stepShopVisit,
  type ShopVisitState,
} from '../../../features/world/engine/teaStreetShopVisit';
import { shopReaction as resolveShopReaction } from '../../../features/world/engine/teaStreetShopAnimations';
import TeaStreetScene from './TeaStreetScene';
import KeigoDialogueOverlay from './KeigoDialogueOverlay';
import KeigoShopChatOverlay from './KeigoShopChatOverlay';
import type { ShopReactionState } from './shopReaction';

export type TeaStreetReturnMode = 'island' | 'walk';

export default function KanazawaTeaStreetSandbox({
  theme,
  appearance,
  modalOpen,
  mobile = false,
  returnMode = 'island',
  previewView = null,
  previewAct = null,
  previewStamped = false,
  onBack,
}: {
  theme: WorldTheme;
  appearance: CharacterAppearance;
  modalOpen: boolean;
  mobile?: boolean;
  returnMode?: TeaStreetReturnMode;
  previewView?: string | null;
  /** 截圖用：直接開啟指定幕的對話浮層（1～5）。 */
  previewAct?: number | null;
  /** 截圖用：直接顯示已蓋章的公告。 */
  previewStamped?: boolean;
  onBack: () => void;
}) {
  const { t, locale } = useI18n();
  const english = locale === 'en';
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const pageHidden = usePageHidden();
  const preview = Boolean(previewView);
  const returnLabel = returnMode === 'island' ? t('返回學習頁') : t('返回敬語島');
  const [dialogue, setDialogue] = useState<KeigoDialogueState | null>(null);
  const [visit, setVisit] = useState<ShopVisitState>(INITIAL_SHOP_VISIT);
  const previewShop = useMemo(() => parseShopInteriorView(previewView), [previewView]);
  const shop = visit.station ? getShopInterior(visit.station) : null;
  const veil = shopVisitVeil(visit);
  const [announcementStamped, setAnnouncementStamped] = useState(previewStamped);
  const [shopReaction, setShopReaction] = useState<ShopReactionState>(null);
  /** 河岸佈告欄：戶外對焦、走近感應與「走到佈告欄前」的請求序號。 */
  const [boardFocusRequested, setBoardFocusRequested] = useState(false);
  const [boardCallToken, setBoardCallToken] = useState(0);
  const boardArmed = useRef(true);
  /** 已完成的站點：見習進度 X / 5 與解鎖順序都看這一份。 */
  const [completedStations, setCompletedStations] = useState<KeigoStationId[]>([]);
  /** 店員日常寒暄／未解鎖引導。 */
  const [shopChat, setShopChat] = useState<{ station: TeaStreetStationId; kind: 'greeting' | 'locked' } | null>(null);
  /** 完成一站後的「請走出店面」提示。 */
  const [travelHint, setTravelHint] = useState<TeaStreetStationId | 'all-done' | null>(null);
  const playerName = useMemo(
    () => readLovePlayerProfile()?.name ?? (english ? 'Traveller' : KEIGO_UI.defaultPlayerName),
    [english],
  );

  const enterShop = useCallback((stationId: TeaStreetStationId) => {
    setShopReaction(null);
    setShopChat(null);
    if (stationId === 'board') return;
    setVisit((current) => beginShopEnter(current, stationId));
  }, []);

  const leaveShop = useCallback(() => {
    stopKeigoVoice();
    setDialogue(null);
    setShopChat(null);
    setVisit((current) => beginShopExit(current));
  }, []);

  /** 本站結算：見習進度 +1，並提示下一站。 */
  const completeStation = useCallback((actId: KeigoActId) => {
    const stationId = keigoStationOfAct(actId);
    setCompletedStations((prev) => (prev.includes(stationId) ? prev : [...prev, stationId]));
    setTravelHint(keigoNextStationId(stationId) ?? 'all-done');
  }, []);

  /** 和店員說話：只有輪到這一站才開題目，其餘只聊家常或請玩家先回上一站。 */
  const talkToKeeper = useCallback((stationId: TeaStreetStationId) => {
    setShopReaction(null);
    if (!keigoStationUnlocked(completedStations, stationId)) {
      setShopChat({ station: stationId, kind: 'locked' });
      return;
    }
    if (keigoStationCompleted(completedStations, stationId)) {
      setShopChat({ station: stationId, kind: 'greeting' });
      return;
    }
    setShopChat(null);
    setDialogue(startKeigoStation(stationId));
  }, [completedStations]);

  /** 河岸佈告欄：點佈告欄／朋友或 HUD 站點，鏡頭在戶外對焦並直接開第 9～11 題。 */
  const talkToStation = useCallback((stationId: TeaStreetStationId) => {
    if (stationId !== 'board') { enterShop(stationId); return; }
    // 點過一次就暫時解除感應，玩家走過去補位時不會把剛開的對話重設回第一題。
    boardArmed.current = false;
    setBoardFocusRequested(true);
    setBoardCallToken((token) => token + 1);
    talkToKeeper('board');
  }, [enterShop, talkToKeeper]);

  /** 走進佈告欄感應圈自動開對話；離開感應圈才重新武裝，不會站著反覆彈出。 */
  const handleBoardNear = useCallback((near: boolean) => {
    if (!near) {
      boardArmed.current = true;
      setBoardFocusRequested(false);
      return;
    }
    // 只有輪到第五站才自動對焦並開對話；前四站還沒跑完時走過去不打擾玩家。
    if (keigoPendingStation(completedStations) !== 'board') return;
    setBoardFocusRequested(true);
    if (!boardArmed.current) return;
    boardArmed.current = false;
    talkToKeeper('board');
  }, [completedStations, talkToKeeper]);

  const closeDialogue = useCallback(() => {
    const finishedActId = dialogue && (dialogue.phase === 'finished' || dialogue.phase === 'act-complete')
      ? dialogue.actId
      : null;
    stopKeigoVoice();
    setDialogue(null);
    if (finishedActId) completeStation(finishedActId);
    // 浮層關掉後讓店員再演一次剛才的反應，玩家才看得到點頭／搖頭。
    setShopReaction((prev) => (prev ? { ...prev, token: prev.token + 1 } : prev));
  }, [completeStation, dialogue]);

  /** 完結公告的「領取見習證書並返回主島」：結算本站後直接回到群島主畫面。 */
  const claimCertificate = useCallback(() => {
    closeDialogue();
    playPortalWarp();
    onBack();
  }, [closeDialogue, onBack]);

  // 截圖用：shop1～shop4 直接站進店面，不必等進門動畫。
  useEffect(() => {
    if (!previewShop) return;
    setVisit({ stage: 'inside', station: previewShop, elapsed: 1 });
  }, [previewShop]);

  const settled = shopVisitSettled(visit);
  useEffect(() => {
    if (visit.stage === 'street' && settled) return;
    let frame = 0;
    let last = typeof performance === 'undefined' ? 0 : performance.now();
    const tick = (now: number) => {
      const delta = Math.min(0.15, (now - last) / 1000);
      last = now;
      setVisit((current) => stepShopVisit(current, delta));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [settled, visit.stage]);

  useEffect(() => {
    if (!previewAct || previewAct < 1 || previewAct > 5) return;
    setDialogue(createKeigoState(previewAct as KeigoActId));
  }, [previewAct]);

  useEffect(() => {
    if (dialogue?.announcementStamped) setAnnouncementStamped(true);
  }, [dialogue?.announcementStamped]);

  useEffect(() => {
    if (!dialogue) return;
    const kind = resolveShopReaction(dialogue.phase === 'asking' ? null : dialogue.outcome);
    if (!kind) return;
    const station = getKeigoAct(dialogue.actId).stationId;
    setShopReaction((prev) => ({ kind, station, token: (prev?.token ?? 0) + 1 }));
  }, [dialogue?.actId, dialogue?.phase, dialogue?.questionIndex, dialogue?.selectedOptionId, dialogue?.outcome]);

  const answer = useCallback((optionId: string) => {
    setDialogue((current) => (current ? answerKeigoOption(current, optionId) : current));
  }, []);
  const advance = useCallback(() => {
    if (!dialogue) return;
    const next = advanceKeigo(dialogue);
    // 本站最後一題答對：直接結算並關掉浮層，劇本不會一路跑到下一家店。
    if (next.phase === 'act-complete') {
      stopKeigoVoice();
      setDialogue(null);
      completeStation(next.actId);
      return;
    }
    setDialogue(next);
  }, [completeStation, dialogue]);

  const travelStation = travelHint && travelHint !== 'all-done'
    ? TEA_STREET_STATIONS.find((station) => station.id === travelHint) ?? null
    : null;
  const chatStation = shopChat
    ? TEA_STREET_STATIONS.find((station) => station.id === shopChat.station) ?? null
    : null;
  const chatLine = useMemo(() => {
    if (!shopChat) return null;
    if (shopChat.kind === 'greeting') return KEIGO_SHOP_GREETINGS[shopChat.station];
    const required = keigoPendingStation(completedStations);
    const requiredStation = required
      ? TEA_STREET_STATIONS.find((station) => station.id === required) ?? null
      : null;
    return requiredStation
      ? KEIGO_SHOP_GUIDE.locked(requiredStation.nameJa, requiredStation.nameZh, requiredStation.nameEn)
      : KEIGO_SHOP_GUIDE.allDone;
  }, [completedStations, shopChat]);

  useEffect(() => {
    if (!travelHint) return;
    const timer = setTimeout(() => setTravelHint(null), 9000);
    return () => clearTimeout(timer);
  }, [travelHint]);

  return <section className={`walk-shell tea-street-shell theme-${theme}`} aria-label={english ? 'Kanazawa Higashi Chaya immersion' : KEIGO_UI.streetAriaLabel}>
    <Canvas shadows="percentage" frameloop={modalOpen || pageHidden ? 'never' : 'always'} dpr={canvasDpr(mobile)} gl={canvasGl(mobile)} onCreated={guardWebGLContext} camera={{ position: [0, 7.2, 20], fov: 48 }}>
      <TeaStreetScene
        theme={theme}
        appearance={appearance}
        modalOpen={modalOpen}
        mobile={mobile}
        english={english}
        returnLabel={returnLabel}
        onBack={onBack}
        virtualMoveRef={virtualMoveRef}
        previewView={previewView}
        dialogueOpen={Boolean(dialogue) || Boolean(shopChat)}
        announcementStamped={announcementStamped}
        onTalkKeeper={talkToKeeper}
        onEnterShop={enterShop}
        onTalkStation={talkToStation}
        targetStation={keigoPendingStation(completedStations)}
        boardFocus={boardFocusRequested}
        boardCallToken={boardCallToken}
        onBoardNear={handleBoardNear}
        shopReaction={shopReaction}
        visit={visit}
      />
    </Canvas>
    {!preview && <SceneLoadingOverlay label={english ? 'Loading Kanazawa tea street…' : '金澤茶屋街載入中…'} hint={english ? 'Laying stone slabs, machiya lattices and the riverbank' : '正在鋪設石板路、町家格子與護岸'} />}
    {!preview && <div className={`walk-hud ${shop ? 'is-inside-shop' : ''}`}>
      <p className="eyebrow inline-flex items-center gap-1"><GameIcon name="torii" size={13} /> {shop ? (english ? 'INSIDE THE SHOP' : KEIGO_UI.insideShop) : (english ? 'KANAZAWA · HIGASHI CHAYA' : '金澤・東茶屋街')}</p>
      <h2>{shop ? (english ? shop.npc.roleEn : shop.npc.roleZh) : (english ? 'Chaya District Immersion' : KEIGO_UI.streetTitle)}</h2>
      <p className="walk-progress"><GameIcon name="pin" size={13} /> {shop ? (english ? shop.npc.nameEn : shop.npc.nameZh) : <>{english ? 'Apprentice Progress' : KEIGO_UI.stationProgress} <b>{completedStations.length}</b> / {KEIGO_STATION_COUNT}</>}</p>
      {shop
        ? <div className="walk-spot-chips is-shop">
          <button type="button" className="walk-spot-chip is-talk" onClick={() => talkToKeeper(shop.id)}>
            <GameIcon name="scroll" size={13} /> {english ? 'Talk to the keeper' : KEIGO_UI.talkToKeeper}
          </button>
          <button type="button" className="walk-spot-chip is-talk" onClick={leaveShop}>
            <GameIcon name="arrowLeft" size={13} /> {english ? 'Step back outside' : KEIGO_UI.stepOutside}
          </button>
        </div>
        : <div className="walk-spot-chips">{TEA_STREET_STATIONS.map((station) => {
          const isBoard = station.id === 'board';
          const isTarget = !isBoard && keigoPendingStation(completedStations) === station.id;
          return <button
            key={station.id}
            type="button"
            className={`walk-spot-chip is-talk ${isTarget ? 'is-target' : ''}`}
            onClick={() => talkToStation(station.id)}
            aria-label={isBoard
              ? (english ? `Walk to the ${station.nameEn} and talk to your friend` : KEIGO_UI.boardApproach)
              : (english ? `Step inside ${station.nameEn}` : KEIGO_UI.enterShopAt(station.nameZh))}
          >
            <GameIcon name={isBoard ? 'scroll' : 'torii'} size={13} /> {english ? station.nameEn : station.nameZh}
          </button>;
        })}</div>}
      <div className="walk-hud-actions">
        <button type="button" className="walk-back-button" onClick={() => { playPortalWarp(); onBack(); }}>
          <GameIcon name="map" size={13} /> {returnLabel}
        </button>
      </div>
    </div>}
    {!preview && <p className="walk-hint"><GameIcon name="list" size={12} /> {shop
      ? (english ? 'WASD / arrow keys or tap the floor to walk around the shop · tap the keeper to talk' : KEIGO_UI.shopWalkHint)
      : (english ? 'Tap a shop to step inside · tap the riverside board to talk to your friend · WASD / arrow keys to move' : KEIGO_UI.walkHint)}</p>}
    {!preview && travelHint && <p className="tea-street-travel-hint" role="status">
      <GameIcon name="pin" size={13} /> {travelStation
        ? (travelStation.id === 'board'
          ? (english ? `Walk over to the ${travelStation.nameEn} by the river and talk to your friend.` : KEIGO_UI.boardHint)
          : (english ? `Step outside and walk on to the ${travelStation.nameEn}.` : KEIGO_UI.nextStationHint(travelStation.nameZh)))
        : (english ? 'Your apprenticeship at all five stops is complete. Please look at the riverside board.' : KEIGO_UI.allStationsDone)}
    </p>}
    {!preview && mobile && !modalOpen && <VirtualJoystick
      onChange={(vector) => { virtualMoveRef.current = vector; }}
      label={english ? 'Tea street joystick: drag to move' : '茶街虛擬搖桿：拖曳移動角色'}
    />}
    {!preview && !modalOpen && <OrientationHint className="orientation-hint-walk" />}
    {veil > 0.01 && <div className="tea-shop-veil" style={{ opacity: veil }} aria-hidden="true" />}
    {dialogue && <KeigoDialogueOverlay
      state={dialogue}
      english={english}
      playerName={playerName}
      onAnswer={answer}
      onAdvance={advance}
      onFinishStation={closeDialogue}
      onClaimCertificate={claimCertificate}
      onClose={closeDialogue}
    />}
    {shopChat && chatStation && chatLine && <KeigoShopChatOverlay
      nameJa={chatStation.nameJa}
      nameZh={chatStation.nameZh}
      nameEn={chatStation.nameEn}
      line={chatLine}
      english={english}
      onClose={() => setShopChat(null)}
    />}
  </section>;
}
