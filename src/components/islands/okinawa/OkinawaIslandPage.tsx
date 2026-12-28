'use client';

import { useEffect, useRef, useState } from 'react';
import type { Island } from '../../../types';
import { DEFAULT_APPEARANCE } from '../../../data/cosmetics';
import {
  OKINAWA_LEVELS,
  findOkinawaLevel,
  findOkinawaSouvenir,
  type OkinawaHandPropId,
  type OkinawaLevelId,
  type OkinawaSouvenirId,
} from '../../../data/okinawa';
import { useProgress } from '../../../features/progress/hooks/useProgress';
import { useOkinawaProgress } from '../../../features/okinawa/hooks/useOkinawaProgress';
import { useOkinawaSceneTravel } from '../../../features/okinawa/hooks/useOkinawaSceneTravel';
import { OKINAWA_LEVEL_COIN_REWARD } from '../../../features/okinawa/constants';
import { getGrammarById } from '../../../data/grammarRegistry';
import { useI18n } from '../../../i18n/LocaleProvider';
import type { JoystickVector } from '../../ui/VirtualJoystick';
import OkinawaStreetScene from './OkinawaStreetScene';
import OkinawaAdminGate from './OkinawaAdminGate';
import OkinawaStageHeader from './OkinawaStageHeader';
import OkinawaLevelList from './OkinawaLevelList';
import OkinawaStageHud from './OkinawaStageHud';
import FollowAlongPanel from './FollowAlongPanel';
import SouvenirRewardModal from './SouvenirRewardModal';
import OkinawaSpotCard from './OkinawaSpotCard';
import OkinawaSouvenirBook from './OkinawaSouvenirBook';
import OkinawaGuideRadar from './OkinawaGuideRadar';
import OkinawaRailOverlays from './rail/OkinawaRailOverlays';
import { getOkinawaRailCopy } from './rail/okinawaRailCopy';
import type { OkinawaRailStationId } from '../../../data/okinawa/railStations';
import { railStationLandingPoint } from '../../../features/okinawa/engine/okinawaYuiRailPlatform';
import { purchaseOkinawaRailTicket } from '../../../features/okinawa/engine/okinawaRailTicket';
import { useOkinawaYuiRail } from '../../../features/okinawa/hooks/useOkinawaYuiRail';
import type { OkinawaTeleportRequest } from './okinawaPlayerRig';
import {
  OKINAWA_INITIAL_SCENE_MAP,
  okinawaSceneMapSpawn,
  okinawaSceneShuttleAvailable,
  sceneMapForLevel,
  sceneMapForStation,
  sceneMapStation,
  type OkinawaSceneMapId,
} from '../../../features/okinawa/engine/okinawaSceneMaps';
import { OKINAWA_RADAR_MAP_ENTRIES } from '../../../features/okinawa/engine/okinawaRadarTargets';
import { getOkinawaCopy } from './okinawaCopy';
import OkinawaCasualChatPanel from './casual/OkinawaCasualChatPanel';
import OkinawaAchievementBanner from './casual/OkinawaAchievementBanner';
import OkinawaAchievementsCard from './casual/OkinawaAchievementsCard';
import { getOkinawaCasualCopy } from './casual/okinawaCasualCopy';
import { findOkinawaCasualNpc } from '../../../data/okinawa/travelCasualChats';
import { useOkinawaEasterEggs } from '../../../features/okinawa/hooks/useOkinawaEasterEggs';
import { playOkinawaRailBroadcast } from '../../../features/okinawa/hooks/useOkinawaRailBroadcast';
import { useOkinawaShavedIce } from '../../../features/okinawa/hooks/useOkinawaShavedIce';
import { useOkinawaBenchSitting } from '../../../features/okinawa/hooks/useOkinawaBenchSitting';
import { OKINAWA_GOYA_ACHIEVEMENT_ID } from '../../../data/okinawa/shavedIce';
import SenagaShavedIceLayer from './senaga/SenagaShavedIceLayer';
import SenagaShuttleBusFeature from './senaga/SenagaShuttleBusFeature';
import { useOkinawaInnStay } from '../../../features/okinawa/hooks/useOkinawaInnStay';
import { okinawaInnExitStandPoint } from '../../../features/okinawa/engine/okinawaInnStay';
import ShuriInnStayLayer from './shuri/ShuriInnStayLayer';
import { OKINAWA_PLAYER_TRACKER } from './okinawaPlayerTracker';
import type { OkinawaShuttleBusRideRequest } from '../../../features/okinawa/hooks/useOkinawaShuttleBus';
import type { OkinawaShuttleBusDestinationId } from '../../../data/okinawa/shuttleBus';
import {
  OKINAWA_GRANDMA_ACHIEVEMENT_ID,
  type OkinawaEasterEggId,
} from '../../../features/okinawa/persistence/okinawaEasterEggStorage';

/** 會出現在頂端慶祝橫幅的成就 ID。 */
type OkinawaEasterEggBannerId = Extract<OkinawaEasterEggId, 'pokago-friend' | 'goya-challenger'>;

export default function OkinawaIslandPage({ island }: { island: Island }) {
  const { locale } = useI18n();
  const copy = getOkinawaCopy(locale);
  const railCopy = getOkinawaRailCopy(locale);
  const casualCopy = getOkinawaCasualCopy(locale);
  const { progress, markGrammar, addCoins, spendCoins } = useProgress();
  const { state, ready, unlockAdmin, completeLevel, equipHandProp, setHeldShavedIce } = useOkinawaProgress();
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const innStay = useOkinawaInnStay();
  const [mapId, setMapId] = useState<OkinawaSceneMapId>(OKINAWA_INITIAL_SCENE_MAP);
  const bench = useOkinawaBenchSitting(mapId);
  const [fadeNonce, setFadeNonce] = useState(0);
  const [nearLevelId, setNearLevelId] = useState<string | null>(null);
  const [activeLevelId, setActiveLevelId] = useState<OkinawaLevelId | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ id: OkinawaLevelId; nonce: number } | null>(null);
  const focusNonce = useRef(0);
  const [rewardId, setRewardId] = useState<OkinawaSouvenirId | null>(null);
  const [bookOpen, setBookOpen] = useState(false);
  const [radarOpen, setRadarOpen] = useState(false);
  const [teleportRequest, setTeleportRequest] = useState<OkinawaTeleportRequest>(null);
  const teleportNonce = useRef(0);
  const [railNear, setRailNear] = useState<OkinawaRailStationId | null>(null);
  const [railPanelStation, setRailPanelStation] = useState<OkinawaRailStationId | null>(null);
  const [railHint, setRailHint] = useState<OkinawaRailStationId | null>(null);
  const [freePassNotice, setFreePassNotice] = useState(false);
  const [shuttleBusRide, setShuttleBusRide] = useState<OkinawaShuttleBusRideRequest | null>(null);
  const [shuttleBusOpenSignal, setShuttleBusOpenSignal] = useState(0);
  const [nearCasualId, setNearCasualId] = useState<string | null>(null);
  const [activeCasualId, setActiveCasualId] = useState<string | null>(null);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [achievementBannerId, setAchievementBannerId] = useState<OkinawaEasterEggBannerId | null>(null);
  const easterEggs = useOkinawaEasterEggs();
  const shavedIce = useOkinawaShavedIce({
    state, coins: progress.coins, spendCoins, onHold: setHeldShavedIce,
    unlockedAchievementIds: easterEggs.state.unlockedIds,
    onUnlockAchievement: () => {
      if (easterEggs.unlock(OKINAWA_GOYA_ACHIEVEMENT_ID)) setAchievementBannerId('goya-challenger');
    },
  });
  const heldShavedIce = state.heldShavedIceId;

  const teleportTo = (spot: { x: number; z: number; yaw: number }) => {
    teleportNonce.current += 1;
    setTeleportRequest({ x: spot.x, z: spot.z, yaw: spot.yaw, nonce: teleportNonce.current });
  };

  /** 跨地圖移動：先播柔和白霧轉場，再卸載舊地圖、載入新地圖。 */
  const switchMap = (next: OkinawaSceneMapId) => {
    if (next === mapId) return;
    setMapId(next);
    setFadeNonce((nonce) => nonce + 1);
  };

  useEffect(() => {
    setNearLevelId(null);
    setNearCasualId(null);
    setRailNear(null);
    setRailPanelStation(null);
  }, [mapId]);

  /** 到站下車：列車停穩後切換到目標車站地圖，並把玩家放回月台出口。 */
  const handleRailArrive = (stationId: OkinawaRailStationId) => {
    const landing = railStationLandingPoint(stationId);
    switchMap(sceneMapForStation(stationId));
    teleportTo(landing);
    setRailPanelStation(null);
    setActiveLevelId(null);
    if (!state.completedLevelIds.includes('yui-rail')) setRailHint(stationId);
  };
  const rail = useOkinawaYuiRail(handleRailArrive);

  /** 搭接駁巴士到站：瀬長島回度假區，單軌三站則切到該站地圖並落在出口旁。 */
  const handleShuttleArrive = (destination: OkinawaShuttleBusDestinationId) => {
    if (destination === 'senagajima') {
      switchMap('senaga-resort');
      teleportTo(okinawaSceneMapSpawn('senaga-resort'));
    } else {
      switchMap(sceneMapForStation(destination));
      teleportTo(railStationLandingPoint(destination));
    }
    setActiveLevelId(null);
  };

  /** 購票上車：20 金幣；不足額自動改用新手免費觀光體驗券（不扣款）。 */
  const buyRailTicket = (to: OkinawaRailStationId) => {
    const from = railPanelStation;
    if (!from) return;
    const ticket = purchaseOkinawaRailTicket(progress.coins);
    const paid = ticket.freePass ? false : spendCoins(ticket.charged);
    setFreePassNotice(!paid);
    setRailPanelStation(null);
    setActiveLevelId(null);
    // 必須在點擊事件的同一個手勢中同步建立並播放 MP3，才不會被 Autoplay 政策攔截。
    const broadcast = playOkinawaRailBroadcast(to);
    // 演出長度對齊廣播：真的開播才用音檔長度，否則改用字幕估算。
    rail.start(from, to, { audio: broadcast === 'playing' });
  };

  const railStage = rail.phase === 'arriving' ? 'arriving' : rail.phase === 'boarding' ? 'boarding' : 'cruise';

  /** 點擊 3D 電車或月台提示按鈕：先進入選站狀態，再開路線圖。 */
  const openRailPanel = (station: OkinawaRailStationId) => {
    setRailPanelStation(station);
    rail.select(station);
    setActiveLevelId(null);
  };
  const closeRailPanel = () => {
    setRailPanelStation(null);
    rail.cancel();
  };

  // 桌面版鍵盤快捷鍵：站上月台靠近車門時按 E 直接開路線圖。
  useEffect(() => {
    if (!railNear || rail.ride || railPanelStation) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'e' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      event.preventDefault();
      setRailPanelStation(railNear);
      rail.select(railNear);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [railNear, rail.ride, railPanelStation, rail.select]);

  /** 接駁巴士／跨圖過場：結束後切到度假區地圖並落在露台前。 */
  const shuttle = useOkinawaSceneTravel((landing) => {
    switchMap(landing.mapId);
    teleportTo(landing);
  });
  const shuttleStage = shuttle.phase === 'arrived' ? 'arriving' : shuttle.phase === 'boarding' ? 'boarding' : 'cruise';

  const appearance = progress.appearance ?? DEFAULT_APPEARANCE;
  const handProp: OkinawaHandPropId | null = state.equippedHandProp || null;
  const activeLevel = activeLevelId ? findOkinawaLevel(activeLevelId) ?? null : null;
  const reward = rewardId ? findOkinawaSouvenir(rewardId) ?? null : null;
  const rewardLevel = reward ? findOkinawaLevel(reward.levelId) : null;
  const rewardGrammar = rewardLevel ? getGrammarById(rewardLevel.grammarId) : undefined;
  const activeCasual = activeCasualId ? findOkinawaCasualNpc(activeCasualId) ?? null : null;
  const grandmaUnlocked = easterEggs.isUnlocked(OKINAWA_GRANDMA_ACHIEVEMENT_ID);
  const activeNextLevel = activeLevel
    ? OKINAWA_LEVELS.find((level) => level.order === activeLevel.order + 1 && level.implemented) ?? null
    : null;
  const shuttleStation = sceneMapStation(mapId);
  const mapEntry = OKINAWA_RADAR_MAP_ENTRIES.find((entry) => entry.mapId === mapId);
  const mapName = mapEntry ? (locale === 'en' ? mapEntry.titleEn : mapEntry.titleZh) : mapId;
  const dialogueFocusId = activeCasualId ?? activeLevelId ?? null;
  const dialogueCardOpen = Boolean(activeCasual || activeLevel);

  if (!ready) {
    return <main className="okinawa-page" data-locale={locale}><div className="okinawa-loading">{copy.hud.loading}</div></main>;
  }

  if (!state.adminUnlocked) {
    return <main className="okinawa-page" data-locale={locale}><OkinawaAdminGate onUnlock={unlockAdmin} locale={locale} /></main>;
  }

  const handleClear = (levelId: OkinawaLevelId) => {
    const level = findOkinawaLevel(levelId);
    if (!level) return;
    const firstClear = !state.completedLevelIds.includes(levelId);
    const newlyUnlocked = completeLevel(levelId);
    markGrammar(level.grammarId);
    if (firstClear) addCoins(OKINAWA_LEVEL_COIN_REWARD);
    if (newlyUnlocked) setRewardId(newlyUnlocked);
  };

  /** 老奶奶彩蛋：選「溫柔教她」才解鎖；只有第一次解鎖會彈金色橫幅。 */
  const handleGrandmaHelp = () => {
    if (easterEggs.unlock(OKINAWA_GRANDMA_ACHIEVEMENT_ID)) setAchievementBannerId('pokago-friend');
  };

  /** 前往關卡：若村民在別張地圖，先切圖再對焦到 NPC 前方。 */
  const goToLevel = (levelId: OkinawaLevelId) => {
    switchMap(sceneMapForLevel(levelId));
    focusNonce.current += 1;
    setFocusRequest({ id: levelId, nonce: focusNonce.current });
    setActiveLevelId(levelId);
    setRadarOpen(false);
  };

  /** 導覽雷達的地圖快傳：切圖後落在該地圖的月台出口／露台前。 */
  const teleportToSceneMap = (next: OkinawaSceneMapId) => {
    switchMap(next);
    teleportTo(okinawaSceneMapSpawn(next));
    setRadarOpen(false);
  };

  return <main className={`okinawa-page${dialogueCardOpen ? ' is-dialogue-open' : ''}`} data-locale={locale}
    data-dialogue-open={dialogueCardOpen ? 'true' : 'false'}>
    {innStay.inside ? <ShuriInnStayLayer appearance={appearance} locale={locale} inn={innStay}
      onExit={() => { innStay.leave(); teleportTo(okinawaInnExitStandPoint()); }} /> : <>
    <section className="okinawa-stage" aria-label={island.name}>
      <OkinawaStreetScene appearance={appearance} handProp={handProp} heldShavedIce={heldShavedIce}
        virtualMoveRef={virtualMoveRef} nearLevelId={nearLevelId} onNearChange={setNearLevelId}
        focusRequest={focusRequest} teleportRequest={teleportRequest} locale={locale}
        railRide={rail.ride} railParkedStation={sceneMapStation(mapId)?.id ?? rail.parked}
        onNearRailChange={(id) => setRailNear(id as OkinawaRailStationId | null)}
        onSelectTrain={() => openRailPanel(sceneMapStation(mapId)?.id ?? rail.parked)}
        shuttleRide={shuttleBusRide} onSelectShuttleBus={() => setShuttleBusOpenSignal((signal) => signal + 1)}
        nearCasualId={nearCasualId} onNearCasualChange={setNearCasualId}
        onNearShavedIceChange={shavedIce.updateNear} onSelectShavedIce={shavedIce.openStand}
        mapId={mapId} dialogueFocusId={dialogueFocusId} bench={bench} onEnterInn={innStay.enter}
        paused={Boolean(reward)} />
    </section>

    <OkinawaStageHeader
      copy={copy}
      completed={state.completedLevelIds.length}
      total={OKINAWA_LEVELS.length}
      mapName={mapName}
      radarOpen={radarOpen}
      achievementHud={casualCopy.achievementHud}
      onOpenBook={() => setBookOpen(true)}
      onOpenRadar={() => setRadarOpen((open) => !open)}
      onOpenAchievements={() => setAchievementsOpen(true)}
    />

    {radarOpen && <OkinawaGuideRadar
      locale={locale}
      mapId={mapId}
      completedLevelIds={state.completedLevelIds}
      onSelectMap={teleportToSceneMap}
      onSelectLevel={goToLevel}
      onClose={() => setRadarOpen(false)}
    />}

    {!radarOpen && <OkinawaLevelList
      locale={locale}
      completedLevelIds={state.completedLevelIds}
      onGoLevel={goToLevel}
    />}

    <OkinawaStageHud bench={bench} locale={locale} virtualMoveRef={virtualMoveRef}
      railRideActive={Boolean(rail.ride || shuttleBusRide)} railNear={Boolean(railNear)} railPrompt={railCopy.prompt}
      onOpenRail={() => { if (railNear) openRailPanel(railNear); }} nearLevelId={nearLevelId}
      talkLabel={copy.levels.talk} onTalkLevel={() => { if (nearLevelId) goToLevel(nearLevelId as OkinawaLevelId); }}
      nearCasualId={nearCasualId} casualTalkLabel={casualCopy.talk} onTalkCasual={() => setActiveCasualId(nearCasualId)}
      moveHint={copy.hud.moveHint} voiceCredit={copy.hud.voiceCredit} />

    <OkinawaSpotCard locale={locale} />

    {activeLevel && <FollowAlongPanel
      key={activeLevel.id}
      level={activeLevel}
      locale={locale}
      nextLevel={activeNextLevel}
      onGoNext={activeNextLevel ? () => goToLevel(activeNextLevel.id) : undefined}
      onClose={() => setActiveLevelId(null)}
      onClear={() => handleClear(activeLevel.id)}
    />}

    {reward && <SouvenirRewardModal
      souvenir={reward}
      locale={locale}
      coinReward={OKINAWA_LEVEL_COIN_REWARD}
      grammarPattern={rewardGrammar?.pattern}
      onEquip={() => { equipHandProp(reward.id as OkinawaHandPropId); setRewardId(null); }}
      onStore={() => setRewardId(null)}
      onClose={() => setRewardId(null)}
    />}

    <OkinawaRailOverlays
      locale={locale}
      panelStation={railPanelStation}
      onBuy={buyRailTicket}
      onClosePanel={closeRailPanel}
      ride={rail.ride ? { broadcastId: rail.ride.to, stage: railStage, progress: rail.progress } : null}
      onSkipRide={rail.skip}
      shuttle={shuttle.travel ? { broadcastId: 'senagajima', stage: shuttleStage, progress: shuttle.progress } : null}
      onSkipShuttle={shuttle.skip}
      showFreePassNotice={freePassNotice}
      hintStation={railHint}
      onGoAttendant={() => { setRailHint(null); goToLevel('yui-rail'); }}
      onDismissHint={() => setRailHint(null)}
      onFreePassNoticeExpire={() => setFreePassNotice(false)}
    />

    <SenagaShuttleBusFeature locale={locale} mapId={mapId} coins={progress.coins} spendCoins={spendCoins}
      tracker={OKINAWA_PLAYER_TRACKER} openSignal={shuttleBusOpenSignal}
      hidden={Boolean(activeLevel || activeCasual || rail.ride || shuttle.travel)
        || Boolean(shuttleStation && !okinawaSceneShuttleAvailable(shuttleStation.id))}
      onRideChange={setShuttleBusRide} onArrive={handleShuttleArrive}
      onTicketPaid={setFreePassNotice} />

    {activeCasual && <OkinawaCasualChatPanel
      key={activeCasual.id}
      npc={activeCasual}
      locale={locale}
      grandmaUnlocked={grandmaUnlocked}
      onGrandmaHelp={handleGrandmaHelp}
      onClose={() => setActiveCasualId(null)}
    />}

    <SenagaShavedIceLayer
      locale={locale}
      coins={progress.coins}
      shavedIce={shavedIce}
      heldFlavorId={heldShavedIce}
      hidden={Boolean(activeLevel || activeCasual || rail.ride || shuttle.travel || shuttleBusRide)}
    />

    {achievementBannerId && <OkinawaAchievementBanner
      locale={locale}
      achievementId={achievementBannerId}
      onClose={() => setAchievementBannerId(null)}
    />}

    {achievementsOpen && <OkinawaAchievementsCard
      locale={locale}
      unlockedIds={easterEggs.state.unlockedIds}
      onClose={() => setAchievementsOpen(false)}
    />}

    {bookOpen && <OkinawaSouvenirBook
      locale={locale}
      unlockedIds={state.unlockedSouvenirIds}
      onClose={() => setBookOpen(false)}
    />}

    </>}
    {fadeNonce > 0 && <div key={fadeNonce} className="okinawa-map-fade" aria-hidden="true" />}
  </main>;
}
