'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import type { CharacterAppearance, Island } from '../../../types';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import { LOVE_NPC_BY_ID, LOVE_NPCS } from '../../../data/love/npcs';
import { LOVE_BOTTLE_QUOTES, LOVE_ZONES } from '../../../data/love/island';
import { loveScenarioQuizId } from '../../../data/love/dialogues';
import type { LoveHeartEvent } from '../../../data/love/heartEvents';
import { loveNextPendingHeartEvent } from '../../../features/love/selectors/loveHeartEvents';
import { buildLoveGiftList } from '../../../data/love/gifts';
import { useLoveIslandState } from '../../../features/love/hooks/useLoveIslandState';
import { useLovePlayerProfile } from '../../../features/love/hooks/useLovePlayerProfile';
import { formatLovePlayerName } from '../../../features/love/persistence/loveProfileStorage';
import {
  playLoveSe,
  startLoveBgm,
  stopLoveBgm,
  updateLoveBgmSettings,
} from '../../../features/love/audio/loveAudioManager';
import { stopLoveVoice } from '../../../features/love/audio/loveVoicePlayer';
import { bindLoveAudioVisibilityGuard } from '../../../features/love/audio/loveVisibilityGuard';
import { useBgm } from '../../audio/bgmContext';
import type { LoveNameSuffix, LoveNpcId } from '../../../features/love/types';
import { canvasGl, LOVE_CANVAS_DPR } from '../../../utils/canvasQuality';
import { guardWebGLContext } from '../../../utils/threeResources';
import { usePageHidden } from '../../../hooks/usePageVisibility';
import { playPortalWarp, playUiClick } from '../../../utils/soundEffects';
import { useI18n } from '../../../i18n';
import { GameIcon } from '../../ui/GameIcons';
import VirtualJoystick, { type JoystickVector } from '../../ui/VirtualJoystick';
import MobileActionButton from '../../ui/MobileActionButton';
import OrientationHint from '../../ui/OrientationHint';
import SceneLoadingOverlay from '../SceneLoadingOverlay';
import type { WorldTheme } from '../WorldScene';
import LoveIslandScene, { type LoveTeleportRequest, type LoveViewMode } from './LoveIslandScene';
import LoveNpcDialog from './LoveNpcDialog';
import LoveNpcRadar from './LoveNpcRadar';
import LoveOmikujiModal from './LoveOmikujiModal';
import PlayerNameCardModal from './PlayerNameCardModal';
import LoveVoiceCredit from './LoveVoiceCredit';
import HeartEventCutscene from './HeartEventCutscene';
import KeepsakeRewardModal from './KeepsakeRewardModal';
import { LOVE_SPAWN } from './loveLayout';

type LoveIslandSandboxProps = {
  island: Island;
  theme: WorldTheme;
  appearance: CharacterAppearance;
  modalOpen: boolean;
  mobile?: boolean;
  purchasedSouvenirIds?: string[];
  okinawaSouvenirIds?: string[];
  onBack: () => void;
  onSetTheme: (theme: WorldTheme) => void;
  onNpcMessage?: (message: string) => void;
  onRecordMistake?: (quizId: string) => void;
  onOpenWardrobe?: () => void;
  /** 告白事件後「立刻戴上」定情信物：寫入外觀存檔並套用到全島角色。 */
  onEquipKeepsake?: (keepsakeId: LoveNpcId | null) => void;
};

export default function LoveIslandSandbox({
  island, theme, appearance, modalOpen, mobile = false,
  purchasedSouvenirIds = [], okinawaSouvenirIds = [],
  onBack, onSetTheme, onNpcMessage, onRecordMistake, onOpenWardrobe, onEquipKeepsake,
}: LoveIslandSandboxProps) {
  const night = theme === 'night';
  const { t, locale } = useI18n();
  const pageHidden = usePageHidden();
  const love = useLoveIslandState();
  const profileStore = useLovePlayerProfile();
  const { bgmOn, bgmVolume, setDucked } = useBgm();
  const gifts = useMemo(
    () => buildLoveGiftList(purchasedSouvenirIds, okinawaSouvenirIds),
    [purchasedSouvenirIds, okinawaSouvenirIds],
  );
  const [viewMode, setViewMode] = useState<LoveViewMode>('follow');
  const [selectedNpc, setSelectedNpc] = useState<LoveNpcSpec | null>(null);
  const [radarOpen, setRadarOpen] = useState(false);
  const [omikujiOpen, setOmikujiOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [bottleIndex, setBottleIndex] = useState<number | null>(null);
  const [playerPosition, setPlayerPosition] = useState({ x: LOVE_SPAWN[0], z: LOVE_SPAWN[1] });
  const [teleportRequest, setTeleportRequest] = useState<LoveTeleportRequest>(null);
  const [contextLabel, setContextLabel] = useState<string | null>(null);
  const [actionSignal, setActionSignal] = useState(0);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [specialSignals, setSpecialSignals] = useState<Record<string, number>>({});
  const [greetSignals, setGreetSignals] = useState<Record<string, number>>({});
  const [activeHeartEvent, setActiveHeartEvent] = useState<LoveHeartEvent | null>(null);
  const [keepsakeReward, setKeepsakeReward] = useState<LoveNpcId | null>(null);
  const heartRestoreRef = useRef({ theme, x: LOVE_SPAWN[0], z: LOVE_SPAWN[1] });
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const teleportKey = useRef(0);
  const frozen = modalOpen || radarOpen || omikujiOpen || Boolean(selectedNpc) || bottleIndex !== null || profileModalOpen || keepsakeReward !== null;
  // 心動劇場進行中仍要即時渲染 3D 實景，只暫停玩家操作與鏡頭跟隨。
  const paused = frozen || Boolean(activeHeartEvent);

  useEffect(() => {
    if (activeHeartEvent || selectedNpc || radarOpen || omikujiOpen || bottleIndex !== null || profileModalOpen) return;
    if (!profileStore.profile) return;
    const pending = loveNextPendingHeartEvent(love.state);
    if (!pending) return;
    // 記住玩家原本所在位置與天色，劇場結束後平滑返回。
    heartRestoreRef.current = { theme, x: playerPosition.x, z: playerPosition.z };
    setActiveHeartEvent(pending.event);
  }, [activeHeartEvent, bottleIndex, love.state, omikujiOpen, playerPosition, profileModalOpen, profileStore.profile, radarOpen, selectedNpc, theme]);


  useEffect(() => {
    if (profileStore.needsProfile) setProfileModalOpen(true);
  }, [profileStore.needsProfile]);

  useEffect(() => () => {
    // 離開戀愛島時清空 drei GLTF 快取，避免 chibi-base 與貼圖在切換島嶼後仍佔記憶體。
    useGLTF.clear('/models/chibi-base.glb');
  }, []);

  useEffect(() => {
    setDucked(true);
    startLoveBgm({ enabled: bgmOn, volume: bgmVolume });
    const unbindVisibility = bindLoveAudioVisibilityGuard();
    return () => {
      unbindVisibility();
      stopLoveBgm(800);
      stopLoveVoice();
      setDucked(false);
    };
    // 只在進入／離開戀愛島時啟動與停止；音量變動由下一個 effect 處理。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    updateLoveBgmSettings({ enabled: bgmOn, volume: bgmVolume });
  }, [bgmOn, bgmVolume]);

  const npcLevels = useMemo(
    () => Object.fromEntries(LOVE_NPCS.map((npc) => [npc.id, love.npcState(npc.id).level])) as Record<string, number>,
    [love.state, love.npcState],
  );

  const handleTeleport = useCallback((x: number, z: number, label: string) => {
    teleportKey.current += 1;
    setTeleportRequest({ x, z, label, key: teleportKey.current });
    setRadarOpen(false);
    playPortalWarp();
  }, []);

  const handleSelectNpc = useCallback((npc: LoveNpcSpec) => {
    playLoveSe('dialogue_open');
    // 初次見面時先讓角色點頭／揮手打招呼，再開啟自我介紹。
    if (!love.hasMet(npc.id)) {
      setGreetSignals((previous) => ({ ...previous, [npc.id]: (previous[npc.id] ?? 0) + 1 }));
    }
    setSelectedNpc(npc);
    onNpcMessage?.(t(npc.tagline));
  }, [love, onNpcMessage, t]);

  const handleCloseDialog = useCallback(() => {
    stopLoveVoice();
    setSelectedNpc(null);
  }, []);

  const handleCelebrate = useCallback((npcId: string) => {
    setSpecialSignals((previous) => ({ ...previous, [npcId]: (previous[npcId] ?? 0) + 1 }));
  }, []);

  const handleNpcWave = useCallback(() => {
    playLoveSe('wave_greet');
  }, []);

  const handleSaveProfile = useCallback((name: string, suffix: LoveNameSuffix) => (
    profileStore.saveProfile(name, suffix)
  ), [profileStore]);

  const handleReadBottle = useCallback((index: number) => {
    setBottleIndex(index);
    const quote = LOVE_BOTTLE_QUOTES[index];
    if (quote) setNotice(locale === 'en' ? quote.en : quote.zh);
  }, [locale]);

  const handleMistake = useCallback((scenarioId: string) => {
    onRecordMistake?.(loveScenarioQuizId(scenarioId));
  }, [onRecordMistake]);

  const handleHeartSceneChange = useCallback((timeOfDay: 'day' | 'night', x: number, z: number, label: string) => {
    onSetTheme(timeOfDay);
    handleTeleport(x, z, label);
  }, [handleTeleport, onSetTheme]);

  const handleHeartAffection = useCallback((delta: number) => {
    if (activeHeartEvent) love.applyAffection(activeHeartEvent.npcId, delta);
  }, [activeHeartEvent, love]);

  const handleHeartMistake = useCallback(() => {
    if (activeHeartEvent) onRecordMistake?.(loveScenarioQuizId(activeHeartEvent.id));
  }, [activeHeartEvent, onRecordMistake]);

  const handleHeartComplete = useCallback(() => {
    const event = activeHeartEvent;
    if (!event) return;
    love.markHeartEventViewed(event.npcId, event.id);
    // Lv.5 告白事件結束：正式解鎖定情信物，並跳出「獲得定情信物」祝賀彈窗。
    if (event.rewardKeepsake && love.unlockKeepsake(event.rewardKeepsake)) {
      setKeepsakeReward(event.rewardKeepsake);
    }
    onSetTheme(heartRestoreRef.current.theme);
    handleTeleport(heartRestoreRef.current.x, heartRestoreRef.current.z, t('返回探索位置'));
    setActiveHeartEvent(null);
  }, [activeHeartEvent, handleTeleport, love, onSetTheme, t]);

  const handleEquipKeepsakeNow = useCallback(() => {
    if (keepsakeReward) onEquipKeepsake?.(keepsakeReward);
    setKeepsakeReward(null);
  }, [keepsakeReward, onEquipKeepsake]);

  const toggleTheme = () => {
    playUiClick();
    onSetTheme(night ? 'day' : 'night');
  };

  const bottle = bottleIndex === null ? null : LOVE_BOTTLE_QUOTES[bottleIndex];
  const collectedBottles = love.state.collectedBottleIds.length;

  return <section className={`walk-shell love-island-shell theme-${theme}`} aria-label={t('戀愛心動島 大型環狀箱庭沙盒')}>
    <Canvas
      shadows="percentage"
      frameloop={frozen || pageHidden ? 'never' : 'always'}
      dpr={LOVE_CANVAS_DPR}
      gl={canvasGl(mobile)}
      onCreated={guardWebGLContext}
      camera={{ position: [0, 7, 16], fov: 48 }}
    >
      <LoveIslandScene
        theme={theme}
        appearance={appearance}
        viewMode={viewMode}
        mobile={mobile}
        modalOpen={paused}
        heartCutscene={activeHeartEvent
          ? { npcId: activeHeartEvent.npcId, x: activeHeartEvent.location.x, z: activeHeartEvent.location.z }
          : null}
        teleportRequest={teleportRequest}
        virtualMoveRef={virtualMoveRef}
        actionSignal={actionSignal}
        talkingNpcId={selectedNpc?.id ?? null}
        npcLevels={npcLevels}
        specialSignals={specialSignals}
        greetSignals={greetSignals}
        playerProfile={profileStore.profile}
        onSelectNpc={handleSelectNpc}
        onNpcWave={handleNpcWave}
        onOpenRadar={() => setRadarOpen(true)}
        onReadBottle={handleReadBottle}
        onDrawOmikuji={() => setOmikujiOpen(true)}
        onPlayerPosition={(x, z) => setPlayerPosition({ x, z })}
        onNotice={setNotice}
        onContextActionChange={setContextLabel}
      />
    </Canvas>
    <SceneLoadingOverlay label={t('戀愛心動島載入中…')} hint={t('正在鋪設 140m × 110m 環狀箱庭')} minVisibleMs={800} waitForAssets={false} />

    {!activeHeartEvent && <>
    <div className="walk-hud love-hud">
      <p className="eyebrow inline-flex items-center gap-1"><GameIcon name="heart" size={14} /> ときめき恋の島・140m × 110m 環狀箱庭</p>
      <h2>{island.name} <small>／ ときめき恋の島</small></h2>
      <div className="love-hud-profile">
        <span className="love-hud-profile-label">{t('主人翁')}</span>
        <b>{formatLovePlayerName(profileStore.profile)}</b>
        <button type="button" className="love-hud-profile-edit" onClick={() => { playLoveSe('dialogue_open'); setProfileModalOpen(true); }}>
          {t('修改名片')}
        </button>
      </div>
      <p className="walk-progress"><GameIcon name="compass" size={13} /> {viewMode === 'god' ? t('上帝視角') : t('跟隨視角')}・{night ? t('夜海燈籠') : t('奶茶米晴日')}・{t('6 位 NPC')}・{t('漂流瓶收藏 {count}/5', { count: collectedBottles })}</p>
      <div className="love-zone-chips">
        {LOVE_ZONES.map((zone) => <span key={zone.id} className="love-zone-chip">
          <small>{t(zone.eyebrow)}</small>{t(zone.name)}
        </span>)}
      </div>
      <div className="walk-hud-actions love-hud-actions">
        <button type="button" className="walk-back-button" onClick={() => { playPortalWarp(); onBack(); }}><GameIcon name="map" size={13} /> {t('返回群島')}</button>
        <button type="button" className="love-hud-button" onClick={toggleTheme}><GameIcon name={night ? 'moon' : 'sun'} size={13} /> {night ? t('切回奶茶米白天') : t('切到夜海燈籠')}</button>
        <button type="button" className={`love-hud-button ${viewMode === 'god' ? 'active' : ''}`} onClick={() => { playUiClick(); setViewMode(viewMode === 'god' ? 'follow' : 'god'); }}><GameIcon name="camera" size={13} /> {viewMode === 'god' ? t('上帝視角') : t('跟隨視角')}</button>
        <button type="button" className="love-hud-button" onClick={() => { playUiClick(); setRadarOpen(true); }}><GameIcon name="pin" size={13} /> {t('NPC 位置雷達')}</button>
        <button type="button" className="love-hud-button" onClick={() => { playUiClick(); setOmikujiOpen(true); }}><GameIcon name="bell" size={13} /> {t('戀愛御神籤')}</button>
      </div>
      {notice && <p className="walk-npc-tip love-notice"><GameIcon name="heart" size={13} /> {notice}</p>}
      <LoveVoiceCredit compact />
    </div>

    <p className="walk-hint"><GameIcon name="list" size={12} /> {t('WASD／方向鍵移動・拖曳鏡頭・點擊 NPC 對話・神社搖鈴抽籤・點擊戀愛公告欄開啟瞬移雷達')}</p>
    </>}
    {mobile && !paused && <VirtualJoystick
      onChange={(vector) => { virtualMoveRef.current = vector; }}
      label={t('戀愛心動島虛擬搖桿：拖曳移動角色')}
    />}
    {mobile && !paused && <MobileActionButton label={contextLabel} onClick={() => setActionSignal((value) => value + 1)} />}
    {!paused && <OrientationHint className="orientation-hint-walk" />}

    {selectedNpc && <LoveNpcDialog
      npc={selectedNpc}
      night={night}
      love={love}
      gifts={gifts}
      playerProfile={profileStore.profile}
      onClose={handleCloseDialog}
      onMistake={handleMistake}
      onCelebrate={handleCelebrate}
      onOpenWardrobe={onOpenWardrobe}
    />}
    {radarOpen && <LoveNpcRadar
      night={night}
      schedule={night ? 'night' : 'day'}
      playerPosition={playerPosition}
      onTeleport={handleTeleport}
      onClose={() => setRadarOpen(false)}
    />}
    {omikujiOpen && <LoveOmikujiModal
      night={night}
      love={love}
      onClose={() => setOmikujiOpen(false)}
      onOpenWardrobe={onOpenWardrobe}
    />}
    <PlayerNameCardModal
      open={profileModalOpen}
      profile={profileStore.profile}
      required={!profileStore.profile}
      night={night}
      onSave={handleSaveProfile}
      onClose={() => setProfileModalOpen(false)}
    />
    {bottle && <div className="love-radar-backdrop" role="presentation" onClick={() => setBottleIndex(null)}>
      <section className="love-bottle-card" role="dialog" aria-modal="true" aria-labelledby="love-bottle-title" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="love-dialog-close" onClick={() => setBottleIndex(null)} aria-label={t('關閉語錄漂流瓶')}>×</button>
        <header className="love-radar-head">
          <span className="love-dialog-eyebrow"><GameIcon name="bottle" size={14} /> ことばの びん</span>
          <h3 id="love-bottle-title">{t('海風語錄漂流瓶 {index}/5', { index: (bottleIndex ?? 0) + 1 })}</h3>
        </header>
        <p className="love-bottle-ja" lang="ja">{bottle.ja}</p>
        <p className="love-bottle-kana" lang="ja">{bottle.kana}</p>
        <p className="love-bottle-local">{locale === 'en' ? bottle.en : bottle.zh}</p>
        <div className="love-bottle-note">
          <h4><GameIcon name="bulb" size={13} /> {t('文化防翻車吐槽')}</h4>
          <p>{locale === 'en' ? bottle.cultureNoteEn : bottle.cultureNoteZh}</p>
        </div>
        <div className="love-bottle-actions">
          <button
            type="button"
            className={`love-bottle-collect ${love.state.collectedBottleIds.includes(bottle.id) ? 'is-collected' : ''}`}
            disabled={love.state.collectedBottleIds.includes(bottle.id)}
            onClick={() => {
              const added = love.collectBottle(bottle.id);
              setNotice(added ? t('已收藏這句話到漂流瓶收藏冊。') : t('這句話已經收藏過了。'));
            }}
          >
            <GameIcon name="heart" size={14} /> {love.state.collectedBottleIds.includes(bottle.id) ? t('已收藏') : t('一鍵收藏')}
          </button>
          <button type="button" className="love-bottle-close" onClick={() => setBottleIndex(null)}>{t('放回海裡')}</button>
        </div>
      </section>
    </div>}
    {keepsakeReward && <KeepsakeRewardModal
      keepsakeId={keepsakeReward}
      npcName={LOVE_NPC_BY_ID.get(keepsakeReward)?.name ?? ''}
      night={night}
      onEquipNow={handleEquipKeepsakeNow}
      onClose={() => setKeepsakeReward(null)}
    />}
    {activeHeartEvent && LOVE_NPC_BY_ID.get(activeHeartEvent.npcId) && <HeartEventCutscene
      key={activeHeartEvent.id}
      event={activeHeartEvent}
      npc={LOVE_NPC_BY_ID.get(activeHeartEvent.npcId)!}
      playerProfile={profileStore.profile}
      affectionLevel={love.npcState(activeHeartEvent.npcId).level}
      onSceneChange={handleHeartSceneChange}
      onApplyAffection={handleHeartAffection}
      onMistake={handleHeartMistake}
      onComplete={handleHeartComplete}
    />}
  </section>;
}
