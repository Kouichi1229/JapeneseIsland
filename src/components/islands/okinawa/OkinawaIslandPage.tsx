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
import OkinawaSouvenirBook from './OkinawaSouvenirBook';
import OkinawaGuideRadar from './OkinawaGuideRadar';
import OkinawaRailMapPanel from './rail/OkinawaRailMapPanel';
import OkinawaRailRideOverlay from './rail/OkinawaRailRideOverlay';
import { getOkinawaRailCopy } from './rail/okinawaRailCopy';
import { OKINAWA_RAIL_STATION_BY_ID, type OkinawaRailStationId } from '../../../data/okinawa/railStations';
import { railStationLandingPoint } from '../../../features/okinawa/engine/okinawaYuiRailPlatform';
import { useOkinawaYuiRail } from '../../../features/okinawa/hooks/useOkinawaYuiRail';
import type { OkinawaTeleportRequest } from './okinawaPlayerRig';
import type { OkinawaTourZoneId } from '../../../data/okinawa/tourZones';
import { OKINAWA_TOUR_ZONE_BY_ID } from '../../../data/okinawa/tourZones';
import {
  OKINAWA_INITIAL_SCENE_MAP,
  okinawaSceneMap,
  okinawaSceneMapSpawn,
  okinawaSceneShuttleAvailable,
  sceneMapForLevel,
  sceneMapForStation,
  type OkinawaSceneMapId,
} from '../../../features/okinawa/engine/okinawaSceneMaps';
import { okinawaSceneZoneTravel } from '../../../features/okinawa/engine/okinawaSceneTravel';
import { getOkinawaCopy } from './okinawaCopy';
import OkinawaCasualChatPanel from './casual/OkinawaCasualChatPanel';
import OkinawaAchievementBanner from './casual/OkinawaAchievementBanner';
import OkinawaAchievementsCard from './casual/OkinawaAchievementsCard';
import { getOkinawaCasualCopy } from './casual/okinawaCasualCopy';
import { findOkinawaCasualNpc } from '../../../data/okinawa/travelCasualChats';
import { useOkinawaEasterEggs } from '../../../features/okinawa/hooks/useOkinawaEasterEggs';
import { OKINAWA_GRANDMA_ACHIEVEMENT_ID } from '../../../features/okinawa/persistence/okinawaEasterEggStorage';

export default function OkinawaIslandPage({ island }: { island: Island }) {
  const { locale } = useI18n();
  const copy = getOkinawaCopy(locale);
  const railCopy = getOkinawaRailCopy(locale);
  const casualCopy = getOkinawaCasualCopy(locale);
  const { progress, markGrammar, addCoins } = useProgress();
  const { state, ready, unlockAdmin, completeLevel, equipHandProp } = useOkinawaProgress();
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const [mapId, setMapId] = useState<OkinawaSceneMapId>(OKINAWA_INITIAL_SCENE_MAP);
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
  const [railPanelOpen, setRailPanelOpen] = useState(false);
  const [railHint, setRailHint] = useState<OkinawaRailStationId | null>(null);
  const [nearCasualId, setNearCasualId] = useState<string | null>(null);
  const [activeCasualId, setActiveCasualId] = useState<string | null>(null);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [achievementBanner, setAchievementBanner] = useState(false);
  const easterEggs = useOkinawaEasterEggs();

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
    setRailPanelOpen(false);
  }, [mapId]);

  /** 到站下車：列車停穩後切換到目標車站地圖，並把玩家放回月台出口。 */
  const handleRailArrive = (stationId: OkinawaRailStationId) => {
    const landing = railStationLandingPoint(stationId);
    switchMap(sceneMapForStation(stationId));
    teleportTo(landing);
    setRailPanelOpen(false);
    setActiveLevelId(null);
    if (!state.completedLevelIds.includes('yui-rail')) setRailHint(stationId);
  };
  const rail = useOkinawaYuiRail(handleRailArrive);
  const railRideDestination = rail.ride ? OKINAWA_RAIL_STATION_BY_ID.get(rail.ride.to) ?? null : null;

  /** 接駁巴士／跨圖過場：結束後切到度假區地圖並落在露台前。 */
  const shuttle = useOkinawaSceneTravel((landing) => {
    switchMap(landing.mapId);
    teleportTo(landing);
  });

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
  const currentMap = okinawaSceneMap(mapId);
  const mapName = currentMap.zoneIds
    .map((zoneId) => OKINAWA_TOUR_ZONE_BY_ID.get(zoneId))
    .filter(Boolean)
    .map((zone) => (locale === 'en' ? zone!.nameEn : zone!.nameZh))
    .join(' · ');
  const dialogueFocusId = activeCasualId ?? activeLevelId ?? null;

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
    if (easterEggs.unlock(OKINAWA_GRANDMA_ACHIEVEMENT_ID)) setAchievementBanner(true);
  };

  /** 前往關卡：若村民在別張地圖，先切圖再對焦到 NPC 前方。 */
  const goToLevel = (levelId: OkinawaLevelId) => {
    switchMap(sceneMapForLevel(levelId));
    focusNonce.current += 1;
    setFocusRequest({ id: levelId, nonce: focusNonce.current });
    setActiveLevelId(levelId);
    setRadarOpen(false);
  };

  /** 導覽雷達的觀光區快傳：同時切換到該區所屬地圖。 */
  const teleportToZone = (zoneId: OkinawaTourZoneId) => {
    const landing = okinawaSceneZoneTravel(zoneId);
    if (!landing) return;
    switchMap(landing.mapId);
    teleportTo(landing);
    setRadarOpen(false);
  };

  /** 導覽雷達的地圖快傳：切圖後落在該地圖的月台出口／露台前。 */
  const teleportToSceneMap = (next: OkinawaSceneMapId) => {
    switchMap(next);
    teleportTo(okinawaSceneMapSpawn(next));
    setRadarOpen(false);
  };

  const shuttleDestination = {
    nameJa: railCopy.shuttleNameJa,
    nameZh: locale === 'en' ? railCopy.shuttleNameEn : railCopy.shuttleNameZh,
    announcementJa: railCopy.shuttleAnnouncementJa,
    announcementZh: railCopy.shuttleAnnouncementZh,
  };

  return <main className="okinawa-page" data-locale={locale}>
    <section className="okinawa-stage" aria-label={island.name}>
      <OkinawaStreetScene
        appearance={appearance}
        handProp={handProp}
        virtualMoveRef={virtualMoveRef}
        nearLevelId={nearLevelId}
        onNearChange={setNearLevelId}
        focusRequest={focusRequest}
        teleportRequest={teleportRequest}
        locale={locale}
        railRide={rail.ride}
        railParkedStation={rail.parked}
        onNearRailChange={(id) => setRailNear(id as OkinawaRailStationId | null)}
        nearCasualId={nearCasualId}
        onNearCasualChange={setNearCasualId}
        mapId={mapId}
        dialogueFocusId={dialogueFocusId}
        paused={Boolean(reward)}
      />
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
      onTeleportZone={teleportToZone}
      onSelectMap={teleportToSceneMap}
      onSelectLevel={goToLevel}
      onClose={() => setRadarOpen(false)}
    />}

    {!radarOpen && <OkinawaLevelList
      locale={locale}
      completedLevelIds={state.completedLevelIds}
      onGoLevel={goToLevel}
    />}

    <OkinawaStageHud
      virtualMoveRef={virtualMoveRef}
      railRideActive={Boolean(rail.ride)}
      railNear={Boolean(railNear)}
      railPrompt={railCopy.prompt}
      onOpenRail={() => setRailPanelOpen(true)}
      nearLevelId={nearLevelId}
      talkLabel={copy.levels.talk}
      onTalkLevel={() => { if (nearLevelId) goToLevel(nearLevelId as OkinawaLevelId); }}
      nearCasualId={nearCasualId}
      casualTalkLabel={casualCopy.talk}
      onTalkCasual={() => setActiveCasualId(nearCasualId)}
      moveHint={copy.hud.moveHint}
      voiceCredit={copy.hud.voiceCredit}
    />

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

    {railPanelOpen && railNear && <OkinawaRailMapPanel
      locale={locale}
      current={railNear}
      onBuy={(to) => {
        setRailPanelOpen(false);
        setActiveLevelId(null);
        rail.start(railNear, to);
      }}
      onShuttle={okinawaSceneShuttleAvailable(railNear) ? () => {
        setRailPanelOpen(false);
        setActiveLevelId(null);
        shuttle.begin(mapId, { kind: 'resort' });
      } : undefined}
      onClose={() => setRailPanelOpen(false)}
    />}

    {rail.ride && railRideDestination && <OkinawaRailRideOverlay
      locale={locale}
      destination={railRideDestination}
      phase={rail.phase === 'idle' ? 'riding' : rail.phase}
      progress={rail.progress}
      onSkip={rail.skip}
    />}

    {shuttle.travel && <OkinawaRailRideOverlay
      locale={locale}
      destination={shuttleDestination}
      phase={shuttle.phase === 'idle' ? 'riding' : shuttle.phase}
      progress={shuttle.progress}
      onSkip={shuttle.skip}
    />}

    {railHint && <div className="okinawa-rail-hint" role="status">
      <p className="okinawa-rail-hint-text">{railCopy.levelHint}</p>
      <div className="okinawa-rail-hint-actions">
        <button type="button" className="okinawa-primary" onClick={() => { setRailHint(null); goToLevel('yui-rail'); }}>
          {railCopy.goAttendant}
        </button>
        <button type="button" className="okinawa-chip" onClick={() => setRailHint(null)}>{railCopy.dismiss}</button>
      </div>
    </div>}

    {activeCasual && <OkinawaCasualChatPanel
      key={activeCasual.id}
      npc={activeCasual}
      locale={locale}
      grandmaUnlocked={grandmaUnlocked}
      onGrandmaHelp={handleGrandmaHelp}
      onClose={() => setActiveCasualId(null)}
    />}

    {achievementBanner && <OkinawaAchievementBanner locale={locale} onClose={() => setAchievementBanner(false)} />}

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

    {fadeNonce > 0 && <div key={fadeNonce} className="okinawa-map-fade" aria-hidden="true" />}
  </main>;
}
