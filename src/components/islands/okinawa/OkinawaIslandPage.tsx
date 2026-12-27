'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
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
import { OKINAWA_LEVEL_COIN_REWARD } from '../../../features/okinawa/constants';
import { getGrammarById } from '../../../data/grammarRegistry';
import { useI18n } from '../../../i18n/LocaleProvider';
import VirtualJoystick, { type JoystickVector } from '../../ui/VirtualJoystick';
import OkinawaStreetScene from './OkinawaStreetScene';
import FollowAlongPanel from './FollowAlongPanel';
import SouvenirRewardModal from './SouvenirRewardModal';
import OkinawaSouvenirBook from './OkinawaSouvenirBook';
import OkinawaGuideRadar, { OkinawaCompassIcon } from './OkinawaGuideRadar';
import OkinawaRailMapPanel from './rail/OkinawaRailMapPanel';
import OkinawaRailRideOverlay from './rail/OkinawaRailRideOverlay';
import { MonorailIcon } from './rail/okinawaRailIcons';
import { getOkinawaRailCopy } from './rail/okinawaRailCopy';
import {
  OKINAWA_RAIL_STATION_BY_ID,
  type OkinawaRailStationId,
} from '../../../data/okinawa/railStations';
import { railStationLandingPoint } from '../../../features/okinawa/engine/okinawaYuiRailPlatform';
import { useOkinawaYuiRail } from '../../../features/okinawa/hooks/useOkinawaYuiRail';
import type { OkinawaTeleportRequest } from './okinawaPlayerRig';
import { OKINAWA_ZONE_TELEPORT_BY_ID } from '../../../features/okinawa/engine/okinawaRadarTargets';
import type { OkinawaTourZoneId } from '../../../data/okinawa/tourZones';
import { getOkinawaCopy } from './okinawaCopy';
import OkinawaCasualChatPanel from './casual/OkinawaCasualChatPanel';
import OkinawaAchievementBanner from './casual/OkinawaAchievementBanner';
import OkinawaAchievementsCard from './casual/OkinawaAchievementsCard';
import { getOkinawaCasualCopy } from './casual/okinawaCasualCopy';
import { AchievementMedalIcon, CasualChatIcon } from './casual/okinawaCasualIcons';
import { findOkinawaCasualNpc } from '../../../data/okinawa/travelCasualChats';
import { useOkinawaEasterEggs } from '../../../features/okinawa/hooks/useOkinawaEasterEggs';
import { OKINAWA_GRANDMA_ACHIEVEMENT_ID } from '../../../features/okinawa/persistence/okinawaEasterEggStorage';

function UnderConstruction({ onUnlock, locale }: { onUnlock: (code: string) => boolean; locale: 'zh-TW' | 'en' }) {
  const copy = getOkinawaCopy(locale);
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  return <div className="okinawa-under-construction">
    <div className="okinawa-construction-card">
      <span className="okinawa-construction-badge">🚧 {copy.underConstruction.badge}</span>
      <h1 className="mt-2 text-2xl font-black text-[#3d2b1f]">{copy.underConstruction.title}</h1>
      <p className="mt-1 text-sm leading-relaxed text-[#6b5844]">{copy.underConstruction.body}</p>
      <form className="mt-3" onSubmit={(event) => {
        event.preventDefault();
        if (!onUnlock(code)) {
          setError(true);
          return;
        }
        setError(false);
      }}>
        <label className="text-[11px] font-black tracking-wider text-[#8a6a45]" htmlFor="okinawa-owner-code">{copy.underConstruction.codeLabel}</label>
        <div className="mt-1 flex gap-2">
          <input
            id="okinawa-owner-code"
            value={code}
            onChange={(event) => { setCode(event.target.value); setError(false); }}
            placeholder={copy.underConstruction.placeholder}
            className="okinawa-code-input"
            autoComplete="off"
          />
          <button type="submit" className="okinawa-primary">{copy.underConstruction.submit}</button>
        </div>
      </form>
      {error && <p className="mt-1 text-xs font-bold text-[#b3402a]">{copy.underConstruction.wrong}</p>}
      <p className="mt-2 text-[10px] text-[#9b8064]">{copy.underConstruction.hint}</p>
      <p className="mt-1 text-[10px] font-semibold text-[#9b8064]">{copy.underConstruction.ownerNote}</p>
      <Link href="/" className="okinawa-chip mt-3 inline-block">{copy.backToMap}</Link>
    </div>
  </div>;
}

export default function OkinawaIslandPage({ island }: { island: Island }) {
  const { locale } = useI18n();
  const copy = getOkinawaCopy(locale);
  const railCopy = getOkinawaRailCopy(locale);
  const casualCopy = getOkinawaCasualCopy(locale);
  const { progress, markGrammar, addCoins } = useProgress();
  const { state, ready, unlockAdmin, completeLevel, equipHandProp } = useOkinawaProgress();
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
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

  /** 到站下車：列車停穩後把玩家放回目標站月台出口的無碰撞空地。 */
  const handleRailArrive = (stationId: OkinawaRailStationId) => {
    const landing = railStationLandingPoint(stationId);
    teleportNonce.current += 1;
    setTeleportRequest({ x: landing.x, z: landing.z, yaw: landing.yaw, nonce: teleportNonce.current });
    setRailPanelOpen(false);
    if (!state.completedLevelIds.includes('yui-rail')) setRailHint(stationId);
  };
  const rail = useOkinawaYuiRail(handleRailArrive);
  const railRideDestination = rail.ride ? OKINAWA_RAIL_STATION_BY_ID.get(rail.ride.to) ?? null : null;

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

  if (!ready) {
    return <main className="okinawa-page" data-locale={locale}><div className="okinawa-loading">{copy.hud.loading}</div></main>;
  }

  if (!state.adminUnlocked) {
    return <main className="okinawa-page" data-locale={locale}><UnderConstruction onUnlock={unlockAdmin} locale={locale} /></main>;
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

  const goToLevel = (levelId: OkinawaLevelId) => {
    focusNonce.current += 1;
    setFocusRequest({ id: levelId, nonce: focusNonce.current });
    setActiveLevelId(levelId);
  };

  /** 導覽雷達的觀光區傳送：只把角色放到景點前方的無碰撞空地。 */
  const teleportToZone = (zoneId: OkinawaTourZoneId) => {
    const target = OKINAWA_ZONE_TELEPORT_BY_ID.get(zoneId);
    if (!target) return;
    teleportNonce.current += 1;
    setTeleportRequest({ x: target.x, z: target.z, yaw: target.yaw, nonce: teleportNonce.current });
    setRadarOpen(false);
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
        paused={Boolean(reward)}
      />
    </section>

    <header className="okinawa-header">
      <div className="okinawa-title-card">
        <p className="text-[10px] font-black tracking-[0.2em] text-[#c1572f]">{copy.header.eyebrow}</p>
        <h1 className="text-xl font-black leading-tight text-[#3d2b1f]">{copy.header.title}</h1>
        <p className="mt-0.5 max-w-[52ch] text-[11px] leading-snug text-[#6b5844]">{copy.header.subtitle}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="okinawa-progress-pill">{copy.header.progress(state.completedLevelIds.length, OKINAWA_LEVELS.length)}</span>
          <button type="button" onClick={() => setBookOpen(true)} className="okinawa-chip">📖 {copy.header.book}</button>
          <button type="button" onClick={() => setRadarOpen((open) => !open)} className="okinawa-chip okinawa-chip-radar" aria-pressed={radarOpen}>
            <OkinawaCompassIcon size={13} /> {copy.radar.button}
          </button>
          <button type="button" onClick={() => setAchievementsOpen(true)} className="okinawa-chip">
            <AchievementMedalIcon size={13} /> {casualCopy.achievementHud}
          </button>
          <span className="okinawa-admin-pill">{copy.header.adminBadge}</span>
        </div>
      </div>
      <Link href="/?island=okinawa-island" className="okinawa-chip">{copy.backToExploration}</Link>
    </header>

    {radarOpen && <OkinawaGuideRadar
      locale={locale}
      completedLevelIds={state.completedLevelIds}
      onTeleportZone={teleportToZone}
      onSelectLevel={(levelId) => { goToLevel(levelId); setRadarOpen(false); }}
      onClose={() => setRadarOpen(false)}
    />}

    {!radarOpen && <aside className="okinawa-levels" aria-label={copy.levels.title}>
      <p className="okinawa-levels-title">{copy.levels.title}</p>
      {OKINAWA_LEVELS.map((level) => {
        const done = state.completedLevelIds.includes(level.id);
        return <div key={level.id} className={`okinawa-level-row ${done ? 'is-done' : ''} ${!level.implemented ? 'is-locked' : ''}`}>
          <span className="okinawa-level-order">{level.order}</span>
          <div className="min-w-0 flex-1">
            <p className="font-jp truncate text-[11px] font-black leading-tight" lang="ja">{level.titleJa}</p>
            <p className="font-jp truncate text-[9px] font-semibold opacity-75">{locale === 'en' ? level.titleEn : level.titleZh}</p>
          </div>
          {done
            ? <span className="okinawa-level-status is-done">{copy.levels.completed}</span>
            : level.implemented
              ? <button type="button" onClick={() => goToLevel(level.id)} className="okinawa-level-go">{copy.levels.jump}</button>
              : <span className="okinawa-level-status">{copy.levels.comingSoon}</span>}
        </div>;
      })}
      <p className="okinawa-levels-hint">{copy.levels.hint}</p>
    </aside>}

    <div className="okinawa-joystick">
      <VirtualJoystick onChange={(vector) => { virtualMoveRef.current = vector; }} label={copy.hud.moveHint} />
    </div>

    <div className="okinawa-hud-bottom">
      {rail.ride
        ? null
        : railNear
          ? <button type="button" className="okinawa-talk-btn okinawa-rail-entry" onClick={() => setRailPanelOpen(true)}>
            <MonorailIcon size={17} /> {railCopy.prompt}
          </button>
          : nearLevelId
            ? <button type="button" className="okinawa-talk-btn" onClick={() => goToLevel(nearLevelId as OkinawaLevelId)}>
              💬 {copy.levels.talk}
            </button>
            : nearCasualId
              ? <button type="button" className="okinawa-talk-btn" onClick={() => setActiveCasualId(nearCasualId)}>
                <CasualChatIcon size={17} /> {casualCopy.talk}
              </button>
              : <p className="okinawa-move-hint">{copy.hud.moveHint}</p>}
    </div>

    <p className="okinawa-footer-credit">{copy.hud.voiceCredit}</p>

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
      onClose={() => setRailPanelOpen(false)}
    />}

    {rail.ride && railRideDestination && <OkinawaRailRideOverlay
      locale={locale}
      destination={railRideDestination}
      phase={rail.phase === 'idle' ? 'riding' : rail.phase}
      progress={rail.progress}
      onSkip={rail.skip}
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
      </main>;
}
