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
import { getKeigoActByStation } from '../../../data/keigo';
import { readLovePlayerProfile } from '../../../features/love/persistence/loveProfileStorage';
import { getKeigoAct, type KeigoActId } from '../../../data/keigo';
import { KEIGO_UI } from '../../../data/keigo/ui';
import {
  advanceKeigo,
  advanceToNextKeigoAct,
  answerKeigoOption,
  createKeigoState,
  type KeigoDialogueState,
} from '../../../features/keigo/engine/keigoDialogue';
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
import type { ShopReactionState } from './TeaStreetShopActors';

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
  const playerName = useMemo(
    () => readLovePlayerProfile()?.name ?? (english ? 'Traveller' : KEIGO_UI.defaultPlayerName),
    [english],
  );

  const enterShop = useCallback((stationId: TeaStreetStationId) => {
    setShopReaction(null);
    setVisit((current) => beginShopEnter(current, stationId));
  }, []);

  const leaveShop = useCallback(() => {
    stopKeigoVoice();
    setDialogue(null);
    setVisit((current) => beginShopExit(current));
  }, []);

  const startDialogue = useCallback((actId: KeigoActId) => {
    setShopReaction(null);
    setDialogue(createKeigoState(actId));
  }, []);

  const closeDialogue = useCallback(() => {
    stopKeigoVoice();
    setDialogue(null);
    // 浮層關掉後讓店員再演一次剛才的反應，玩家才看得到點頭／搖頭。
    setShopReaction((prev) => (prev ? { ...prev, token: prev.token + 1 } : prev));
  }, []);

  // 截圖用：shop1～shop5 直接站進店面，不必等進門動畫。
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
    setDialogue((current) => (current ? advanceKeigo(current) : current));
  }, []);
  const nextAct = useCallback(() => {
    setDialogue((current) => (current ? advanceToNextKeigoAct(current) : current));
  }, []);

  return <section className={`walk-shell tea-street-shell theme-${theme}`} aria-label={english ? 'Kanazawa Higashi Chaya tea street sandbox' : '金澤・東茶屋街 茶街沙盒'}>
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
        dialogueOpen={Boolean(dialogue)}
        announcementStamped={announcementStamped}
        onTalkAct={startDialogue}
        onEnterShop={enterShop}
        shopReaction={shopReaction}
        visit={visit}
      />
    </Canvas>
    {!preview && <SceneLoadingOverlay label={english ? 'Loading Kanazawa tea street…' : '金澤茶屋街載入中…'} hint={english ? 'Laying stone slabs, machiya lattices and the riverbank' : '正在鋪設石板路、町家格子與護岸'} />}
    {!preview && <div className={`walk-hud ${shop ? 'is-inside-shop' : ''}`}>
      <p className="eyebrow inline-flex items-center gap-1"><GameIcon name="torii" size={13} /> {shop ? (english ? 'INSIDE THE SHOP' : KEIGO_UI.insideShop) : (english ? 'KANAZAWA · HIGASHI CHAYA' : '金澤・東茶屋街')}</p>
      <h2>{shop ? (english ? shop.npc.roleEn : shop.npc.roleZh) : (english ? 'Tea Street Sandbox' : '茶屋街小沙盒')}</h2>
      <p className="walk-progress"><GameIcon name="pin" size={13} /> {shop ? (english ? shop.npc.nameEn : shop.npc.nameZh) : <>{english ? 'Keigo acts' : KEIGO_UI.stationActs} <b>{TEA_STREET_STATIONS.length}</b> / {TEA_STREET_STATIONS.length}</>}</p>
      {shop
        ? <div className="walk-spot-chips is-shop">
          <button type="button" className="walk-spot-chip is-talk" onClick={() => startDialogue(getKeigoActByStation(shop.id).id)}>
            <GameIcon name="scroll" size={13} /> {english ? 'Talk to the keeper' : KEIGO_UI.talkToKeeper}
          </button>
          <button type="button" className="walk-spot-chip is-talk" onClick={leaveShop}>
            <GameIcon name="arrowLeft" size={13} /> {english ? 'Step back outside' : KEIGO_UI.stepOutside}
          </button>
        </div>
        : <div className="walk-spot-chips">{TEA_STREET_STATIONS.map((station, index) => <button
          key={station.id}
          type="button"
          className="walk-spot-chip is-talk"
          onClick={() => startDialogue((index + 1) as KeigoActId)}
          aria-label={english ? `Start dialogue at ${station.nameEn}` : KEIGO_UI.startDialogueAt(station.nameZh)}
        >
          <GameIcon name="torii" size={13} /> {english ? station.nameEn : station.nameZh}
        </button>)}</div>}
      <div className="walk-hud-actions">
        <button type="button" className="walk-back-button" onClick={() => { playPortalWarp(); onBack(); }}>
          <GameIcon name="map" size={13} /> {returnLabel}
        </button>
      </div>
    </div>}
    {!preview && <p className="walk-hint"><GameIcon name="list" size={12} /> {shop
      ? (english ? 'WASD / arrow keys or tap the floor to walk around the shop · tap the keeper to talk' : KEIGO_UI.shopWalkHint)
      : (english ? 'Tap a shop in the street to step inside · station chips start the keigo act · WASD / arrow keys to move' : KEIGO_UI.walkHint)}</p>}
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
      onNextAct={nextAct}
      onClose={closeDialogue}
    />}
  </section>;
}
