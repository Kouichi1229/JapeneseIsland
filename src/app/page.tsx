'use client';

/**
 * 原創聲明：本檔為「太陽島ポカポカ（JapeneseIsland）」原創作品的一部分，
 * 由站長 Kouichi 自行設計與撰寫，未經授權請勿轉載或再散布。
 * 建立日期：2026/12/13
 */
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Canvas, useFrame } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import brandIcon from './icon.png';
import { islands as baseIslands } from '../data/islands';
import { useDailyTreasure, useProgress } from '../hooks/useProgress';
import { useMobileViewport } from '../hooks/useMobileViewport';
import { usePortraitViewport } from '../hooks/usePortraitViewport';
import { useLandscapeViewport } from '../hooks/useLandscapeViewport';
import { canvasDpr, canvasGl } from '../utils/canvasQuality';
import {
  COSMETIC_ITEMS,
  ISLAND_TOTALS,
  isHeadwearValue,
  isOutfitValue,
} from '../data/cosmetics';
import type { Island, IslandSpot } from '../types';
import { deterministicShuffle } from '../utils/shuffle';
import WorldScene, { type WorldTheme } from '../components/world/WorldScene';
import IslandWalkScene from '../components/world/IslandWalkScene';
import SceneLoadingOverlay from '../components/world/SceneLoadingOverlay';
import CharacterCustomizerModal from '../components/world/CharacterCustomizerModal';
import ShopModal from '../components/shop/ShopModal';
import OmamoriShopModal from '../components/islands/shrine-goshuin/OmamoriShopModal';
import EmaWishModal from '../components/islands/shrine-goshuin/EmaWishModal';
import OmikujiModal from '../components/islands/shrine-goshuin/OmikujiModal';
import OrientationHint from '../components/ui/OrientationHint';
import ChangelogModal from '../components/ui/ChangelogModal';
import OnboardingModal from '../components/layout/OnboardingModal';
import BrandMark from '../components/layout/BrandMark';
import RouteCtaBar from '../components/onboarding/RouteCtaBar';
import ThemeSwitcher from '../components/layout/ThemeSwitcher';
import SupportNav from '../components/layout/SupportNav';
import IslandQuickNav from '../components/layout/IslandQuickNav';
import VirtualJoystick, { type JoystickVector } from '../components/ui/VirtualJoystick';
import MobileActionButton from '../components/ui/MobileActionButton';
import CanalIslandWalk from '../components/world/CanalIslandWalk';
import KaraokeIslandWalk from '../components/world/KaraokeIslandWalk';
import KyotoSlopeSandbox from '../components/world/KyotoSlopeSandbox';
import KanazawaTeaStreetSandbox, { type TeaStreetReturnMode } from '../components/world/tea-street/KanazawaTeaStreetSandbox';
import OdaibaParkSandbox from '../components/world/OdaibaParkSandbox';
import { parseTeaStreetCameraView } from '../features/world/engine/teaStreetLayout';
import { BgmControls, useBgm } from '../components/audio/BgmManager';
import { GameIcon, type GameIconName } from '../components/ui/GameIcons';
import { KARAOKE_ISLAND_ID } from '../utils/karaokeIsland';
import { VOCAB_RPG_ISLAND_ID } from '../data/vocabRpg/constants';
import { isOkinawaIslandId } from '../utils/okinawaIsland';
import { playIslandTap, playPortalWarp, playSpotCheckIn, playTreasureChime, playUiClick, unlockAudioContext } from '../utils/soundEffects';
import type { DailyTreasureSpot } from '../utils/dailyTreasure';
import { guardWebGLContext } from '../utils/threeResources';
import {
  SECRET_ISLAND_ID,
  canalUnlockStatus,
  readOnboardingDone,
  readSecretIslandUnlocked,
  writeOnboardingDone,
  writeSecretIslandUnlocked,
} from '../utils/canalIsland';
import { findIslandShop } from '../data/islandShops';
import { OMIKUJI_COST } from '../data/culture/omikuji';
import { useCultureProgress } from '../features/culture/hooks/useCultureProgress';
import { useOkinawaProgress } from '../features/okinawa/hooks/useOkinawaProgress';
import { useOnboardingRecommendation } from '../features/onboarding/hooks/useOnboardingRecommendation';
import { readRouteCtaDismissedDate, writeRouteCtaDismissedDate } from '../features/onboarding/persistence/onboardingStorage';
import { selectNextRouteIsland } from '../features/onboarding/selectors/nextRouteIsland';
import type { OnboardingAnswers } from '../features/onboarding/types';
import { LATEST_CHANGELOG_VERSION } from '../data/changelog';
import { PASSPORT_TOTAL, islandCatalogGroups } from '../features/world/islandCatalog';
import {
  WALK_FADE_IN_MS,
  WALK_FADE_OUT_MS,
  WALK_TRANSITION_WATCHDOG_MS,
  planWalkReturn,
} from '../features/world/engine/walkTransition';
import {
  LOVE_ISLAND_ID,
  isLoveAccessCode,
  parseLoveUnlockParam,
  readLoveIslandUnlocked,
  writeLoveIslandUnlocked,
} from '../features/love/persistence/loveAccess';
import { useI18n } from '../i18n';
import { localizeIslands } from '../i18n/localize';
import KnowledgeShopModal from '../components/island/KnowledgeShopModal';
import qChallenge from '../data/quizzes/n1-challenge-island';

// 戀愛心動島只在站長碼解鎖後載入，避免一般玩家下載整座 140m × 110m 沙盒與 GLTFLoader。
const LoveIslandSandbox = dynamic(() => import('../components/world/love/LoveIslandSandbox'), { ssr: false });

const labels: Record<WorldTheme, string> = { day: '晴朗白天', sunset: '橘紅黃昏', night: '星空夜晚' };
const themeIcons: Record<WorldTheme, GameIconName> = { day: 'sun', sunset: 'sunset', night: 'moon' };
const next: Record<WorldTheme, WorldTheme> = { day: 'sunset', sunset: 'night', night: 'day' };

type DailyState = { lastOpenedDate: string; streak: number; claimedDate: string; exp: number; stamps: number };
type DailyQuestion = { prompt: string; options: string[]; answer: string; explanation: string };
const emptyDaily: DailyState = { lastOpenedDate: '', streak: 0, claimedDate: '', exp: 0, stamps: 0 };

const dailyQuestions: DailyQuestion[] = qChallenge.quizzes
  .filter((quiz) => quiz.type === 'multiple-choice' && quiz.options?.length === 4)
  .map((quiz) => ({
    prompt: quiz.question,
    options: quiz.options ?? [],
    answer: quiz.correctAnswers[0],
    explanation: quiz.explanation,
  }));

const seasonIcon = { spring: 'flower', summer: 'leaf', autumn: 'maple', winter: 'snow' } as const;
/** 站長／開發者全解鎖密技碼（存檔匯入框或標題連點 5 下開啟的密技框皆可使用）。 */
const DEV_ALL_UNLOCK_CODES = ['POKA-DEV-ALL', 'SUNNY2026'] as const;

/** 地理島改由縣市資訊卡傳送、職人島沒有特產店、神社島的商店是社務所（御守），因此外部畫面不再顯示特產店入口。 */
const ISLANDS_WITHOUT_EXTERNAL_SHOP = new Set(['japan-geography', 'traditional-crafts', 'shrine-goshuin', 'knowledge-island']);

/** 只在 Canvas 真正畫出第一幀後通知一次，之後的 re-render 不重複觸發。 */
function FirstFrameSignal({ onFirstFrame }: { onFirstFrame: () => void }) {
  const fired = useRef(false);
  const notify = useRef(onFirstFrame);
  const fire = useCallback(() => {
    if (fired.current) return;
    fired.current = true;
    notify.current();
  }, []);
  useEffect(() => { notify.current = onFirstFrame; }, [onFirstFrame]);
  useFrame(fire);
  // frameloop='never'（教學或更新日誌彈窗開啟時）useFrame 不會跑；保險避免遮罩停到 6 秒。
  // fire 的識別值固定，父層 re-render 不會重設這個保險計時器。
  useEffect(() => {
    const timer = window.setTimeout(fire, 1200);
    return () => window.clearTimeout(timer);
  }, [fire]);
  return null;
}

function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function previousDate(date = new Date()) {
  const previous = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1, 12);
  return localDate(previous);
}
function dailyIndex(date: string) {
  return date.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0) % dailyQuestions.length;
}

export default function Home() {
  const [selected, setSelected] = useState('');
  const [focus, setFocus] = useState<[number, number, number] | null>(null);
  const [theme, setTheme] = useState<WorldTheme>('day');
  const [cruise, setCruise] = useState(false);
  const [walkHudCollapsed, setWalkHudCollapsed] = useState(false);
  const [daily, setDaily] = useState(emptyDaily);
  const [today, setToday] = useState('');
  const [dailyOpen, setDailyOpen] = useState(false);
  const [dailyAnswer, setDailyAnswer] = useState('');
  const [dailyFeedback, setDailyFeedback] = useState('');
  const [npcMessage, setNpcMessage] = useState('');
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const [stampOpen, setStampOpen] = useState(false);
  const [spotToast, setSpotToast] = useState('');
  const [treasureToast, setTreasureToast] = useState('');
  const [followTraveler, setFollowTraveler] = useState(false);
  const [visited, setVisited] = useState<string[]>([]);
  const mobile = useMobileViewport();
  const portrait = usePortraitViewport();
  const landscape = useLandscapeViewport();
  const [pageHidden, setPageHidden] = useState(false);
  const [karutaActive, setKarutaActive] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [landscapeMenuOpen, setLandscapeMenuOpen] = useState(false);
  useEffect(() => { if (!landscape) setLandscapeMenuOpen(false); }, [landscape]);
  useEffect(() => {
    if (!landscapeMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLandscapeMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [landscapeMenuOpen]);
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [hasUnseenChangelog, setHasUnseenChangelog] = useState(false);
  const [virtualDirection, setVirtualDirection] = useState<string | null>(null);
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const lastVirtualDirection = useRef<string | null>(null);
  const [walkActionSignal, setWalkActionSignal] = useState(0);
  /** 觀光場景是否已把地形、地標與角色掛進 Scene 並完成首幀渲染。 */
  const [walkSceneReady, setWalkSceneReady] = useState(false);
  const [worldActionSignal, setWorldActionSignal] = useState(0);
  const [walkContextLabel, setWalkContextLabel] = useState<string | null>(null);
  const [worldContextLabel, setWorldContextLabel] = useState<string | null>(null);
  const [shopIslandId, setShopIslandId] = useState<string | null>(null);
  const [knowledgeShopOpen, setKnowledgeShopOpen] = useState(false);
  const [walkIslandId, setWalkIslandId] = useState<string | null>(null);
  const [kyotoSandboxOpen, setKyotoSandboxOpen] = useState(false);
  const [teaStreetOpen, setTeaStreetOpen] = useState(false);
  const [odaibaParkOpen, setOdaibaParkOpen] = useState(false);
  const [teaStreetReturn, setTeaStreetReturn] = useState<TeaStreetReturnMode>('island');
  const [teaStreetPreview, setTeaStreetPreview] = useState<string | null>(null);
  const [teaStreetPreviewAct, setTeaStreetPreviewAct] = useState<number | null>(null);
  const [teaStreetPreviewStamped, setTeaStreetPreviewStamped] = useState(false);
  const [walkFade, setWalkFade] = useState<'idle' | 'enter' | 'leave'>('idle');
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [onboardingMode, setOnboardingMode] = useState<'plan' | 'tour'>('plan');
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [ctaDismissedDate, setCtaDismissedDate] = useState('');
  const { recommendation, ready: recommendationReady, save: saveRecommendation } = useOnboardingRecommendation();
  const [secretUnlocked, setSecretUnlocked] = useState(false);
  const [loveUnlocked, setLoveUnlocked] = useState(false);
  const [walkShrineModal, setWalkShrineModal] = useState<'omamori' | 'ema' | 'omikuji' | null>(null);
  const [walkEmaViewId, setWalkEmaViewId] = useState<string | null>(null);
  const [secretToast, setSecretToast] = useState('');
  const [devNotice, setDevNotice] = useState('');
  const [devCodeOpen, setDevCodeOpen] = useState(false);
  const [devCodeInput, setDevCodeInput] = useState('');
  const brandTapCount = useRef(0);
  const brandTapTimer = useRef<number | null>(null);
  const walkTimers = useRef<number[]>([]);
  /** 手機首屏閘門：pending → welcome（歡迎啟動畫面）→ ready（掛載 3D Canvas）。 */
  const [mobileBoot, setMobileBoot] = useState<'pending' | 'welcome' | 'ready'>('pending');
  const [mobilePassportOpen, setMobilePassportOpen] = useState(false);
  const [inAppBrowser, setInAppBrowser] = useState<'line' | 'instagram' | 'threads' | null>(null);
  const [browserHintDismissed, setBrowserHintDismissed] = useState(false);
  const [iosSafari, setIosSafari] = useState(false);
  const [standalone, setStandalone] = useState(true);
  const [installHintOpen, setInstallHintOpen] = useState(false);
  const [webglRecovering, setWebglRecovering] = useState(false);

  /**
   * 搖桿推力寫入 ref，讓 3D 場景在 useFrame 直接讀取，不必每個 pointermove 都 re-render 整頁；
   * 同時保留八方向字串，讓尚未提供類比 ref 的場景仍可沿用舊輸入。
   */
  const handleVirtualMove = useCallback((vector: JoystickVector) => {
    virtualMoveRef.current = vector;
    const next = Math.hypot(vector.x, vector.y) < 0.02
      ? null
      : Math.abs(vector.x) >= Math.abs(vector.y) ? (vector.x > 0 ? 'd' : 'a') : (vector.y > 0 ? 's' : 'w');
    if (lastVirtualDirection.current === next) return;
    lastVirtualDirection.current = next;
    setVirtualDirection(next);
  }, []);

  const resetVirtualMove = useCallback(() => {
    virtualMoveRef.current = { x: 0, y: 0 };
    lastVirtualDirection.current = null;
    setVirtualDirection(null);
  }, []);

  /** 推動搖桿時自動收合底部導覽列，把最大視野還給遊戲。 */
  const collapseNavForMovement = useCallback(() => setNavCollapsed(true), []);


  const {
    progress,
    lastUnlocked,
    clearLastUnlocked,
    claimDailyBottleReward,
    setAppearance,
    setEquippedKeepsake,
    purchaseCosmetic,
    purchaseSouvenir,
    purchaseOmamori,
    addEmaWish,
    addOmikujiTie,
    spendCoins,
    markOmikujiFreeDraw,
    visitSpot,
    markQuiz,
    addCoins,
    unlockCosmetic,
    grantSouvenir,
    exportSaveCode,
    importProgress,
    devAllUnlock,
    restoreDevSnapshot,
    devSnapshotAvailable,
  } = useProgress();
  const { date: treasureDate, collectedIds: collectedTreasureIds, collect: collectTreasureId } = useDailyTreasure();
  const visitedSpotIds = progress.visitedSpotIds ?? [];
  const { setScene } = useBgm();
  const router = useRouter();
  const { t, locale } = useI18n();
  const islands = useMemo(() => localizeIslands(baseIslands, locale), [locale]);
  const culture = useCultureProgress();
  const okinawa = useOkinawaProgress();
  const isIslandLocked = useCallback(
    (island: Island) =>
      (island.id === LOVE_ISLAND_ID && !loveUnlocked) ||
      (Boolean(island.hidden) && !island.alwaysUnlocked && !secretUnlocked),
    [loveUnlocked, secretUnlocked],
  );

  const appearance = progress.appearance;
  const secretStatus = useMemo(() => canalUnlockStatus(progress), [progress]);
  const totalSpots = useMemo(() => islands.reduce((sum, island) => sum + island.spots.length, 0), [islands]);
  const unlockedSet = useMemo(() => new Set(progress.unlockedCosmetics), [progress.unlockedCosmetics]);
  const current = islands.find((island) => island.id === selected);
  const shop = shopIslandId ? findIslandShop(shopIslandId) ?? null : null;
  const landscapePortalGroups = useMemo(() => islandCatalogGroups(islands)
    .map((group) => ({
      ...group,
      items: group.id === 'secret' ? group.items.filter((island) => !isIslandLocked(island)) : group.items,
    }))
    .filter((group) => group.items.length > 0), [isIslandLocked, islands]);
  const walkIsland = walkIslandId ? islands.find((island) => island.id === walkIslandId) ?? null : null;
  const isWalking = Boolean(walkIsland || kyotoSandboxOpen || teaStreetOpen || odaibaParkOpen);
  const walkVisitedCount = walkIsland ? walkIsland.spots.filter((spot) => visitedSpotIds.includes(spot.id)).length : 0;
  const question = dailyQuestions[dailyIndex(today || localDate())];
  const overlayOpen = dailyOpen || customizerOpen || portalOpen || stampOpen || changelogOpen || onboardingOpen || installHintOpen || devCodeOpen || Boolean(shopIslandId) || Boolean(walkShrineModal) || knowledgeShopOpen || karutaActive;
  const omikujiCanFreeDraw = progress.omikujiLastFreeDate !== localDate();
  const worldFrameloop = overlayOpen || mobilePassportOpen || pageHidden || teaStreetOpen || odaibaParkOpen ? 'never' : 'always';
  const walkFrameloop = overlayOpen || mobilePassportOpen || pageHidden ? 'never' : 'always';
  const worldReady = mobileBoot === 'ready';
  const [worldFirstFrame, setWorldFirstFrame] = useState(false);
  const browserLabel = inAppBrowser === 'line' ? 'LINE' : inAppBrowser === 'instagram' ? 'Instagram' : 'Threads';
  const visitedIslandSet = useMemo(() => new Set(visited), [visited]);
  const isIslandVisited = useCallback((islandId: string) => {
    if (visitedIslandSet.has(islandId)) return true;
    const island = islands.find((item) => item.id === islandId);
    return Boolean(island?.spots.some((spot) => visitedSpotIds.includes(spot.id)));
  }, [visitedIslandSet, visitedSpotIds]);
  const todayRouteIslandId = useMemo(
    () => (recommendation ? selectNextRouteIsland(recommendation, isIslandVisited) : null),
    [isIslandVisited, recommendation],
  );

  useEffect(() => {
    try {
      const savedSiteTheme = localStorage.getItem('jli-site-theme');
      if (savedSiteTheme === 'night-sea') setTheme('night');
      else if (savedSiteTheme === 'milk-tea') setTheme('day');
    } catch { /* ignore */ }
    const onThemeChange = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      setTheme(detail === 'night-sea' ? 'night' : 'day');
    };
    window.addEventListener('jli-theme-change', onThemeChange);
    return () => window.removeEventListener('jli-theme-change', onThemeChange);
  }, []);

  useEffect(() => {
    const done = readOnboardingDone();
    setOnboardingDone(done);
    if (!done) {
      setOnboardingMode('plan');
      setOnboardingOpen(true);
    }
    setSecretUnlocked(readSecretIslandUnlocked());
    setLoveUnlocked(readLoveIslandUnlocked());
  }, []);

  // 站長碼：?unlock=LOVE2026 或 localStorage 既有的 jli_dev_love_island。
  useEffect(() => {
    let unlockedFromUrl = false;
    try {
      if (parseLoveUnlockParam(window.location.search) || parseLoveUnlockParam(window.location.hash)) {
        writeLoveIslandUnlocked();
        unlockedFromUrl = true;
        const url = new URL(window.location.href);
        url.searchParams.delete('unlock');
        const hash = url.hash.replace(/([#&?])unlock=LOVE2026/i, '').replace(/^#$/, '');
        url.hash = hash;
        window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch {
      /* 無痕模式或嚴格 CSP 下仍允許使用 localStorage 既有旗標 */
    }
    if (unlockedFromUrl) setDevNotice('站長碼驗證成功：🌸 戀愛心動島已解鎖');
  }, []);

  useEffect(() => {
    if (secretUnlocked || !secretStatus.unlocked) return;
    setSecretUnlocked(true);
    writeSecretIslandUnlocked();
    setSecretToast('秘境航道已開啟！獲得「四季彩・網美運河島」通行證');
  }, [secretStatus.unlocked, secretUnlocked]);

  useEffect(() => {
    if (!secretToast) return;
    const timer = window.setTimeout(() => setSecretToast(''), 9000);
    return () => window.clearTimeout(timer);
  }, [secretToast]);

  useEffect(() => {
    try {
      setHasUnseenChangelog(localStorage.getItem('jli-last-seen-version') !== LATEST_CHANGELOG_VERSION);
    } catch {
      setHasUnseenChangelog(true);
    }
  }, []);

  useEffect(() => {
    const updateVisibility = () => setPageHidden(document.hidden);
    updateVisibility();
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  // 歌牌道場掛載時發出 session 事件；任何仍存活的主世界／漫遊 Canvas 都必須停止渲染。
  useEffect(() => {
    const onKarutaSession = (event: Event) => {
      setKarutaActive(Boolean((event as CustomEvent<boolean>).detail));
    };
    window.addEventListener('jli-karuta-session', onKarutaSession);
    return () => window.removeEventListener('jli-karuta-session', onKarutaSession);
  }, []);

  // 手機首次開啟先停在輕量歡迎畫面，等玩家點擊後才掛載 3D Canvas，
  // 同時在真實手勢中解鎖 iOS 音訊，避免首屏記憶體尖峰與靜音。
  useEffect(() => {
    const isPhone = window.matchMedia('(max-width: 767px)').matches;
    setMobileBoot(isPhone ? 'welcome' : 'ready');
  }, []);

  // 漫遊其他島或重新掛載 Canvas 時重設首幀旗標；回到群島地圖要重新等首幀。
  useEffect(() => {
    if (!worldReady || walkIsland) setWorldFirstFrame(false);
  }, [worldReady, walkIsland]);

  useEffect(() => {
    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIosSafari(ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua));
    setInAppBrowser(/Line\//i.test(ua) ? 'line' : /Instagram/i.test(ua) ? 'instagram' : /Threads|Barcelona/i.test(ua) ? 'threads' : null);
    const installed = window.matchMedia('(display-mode: standalone)').matches
      || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setStandalone(installed);
    try {
      setBrowserHintDismissed(sessionStorage.getItem('jli-browser-hint') === 'dismissed');
    } catch {
      /* 無痕模式可能封鎖 sessionStorage，維持顯示即可 */
    }
  }, []);

  useEffect(() => {
    let timer: number | null = null;
    const lost = () => {
      setWebglRecovering(true);
      if (timer !== null) window.clearTimeout(timer);
      // 卸載場景時 R3F 也會主動丟棄 context，避免提示卡在畫面上。
      timer = window.setTimeout(() => setWebglRecovering(false), 6000);
    };
    const restored = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
      setWebglRecovering(false);
    };
    window.addEventListener('jli-webgl-lost', lost);
    window.addEventListener('jli-webgl-restored', restored);
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener('jli-webgl-lost', lost);
      window.removeEventListener('jli-webgl-restored', restored);
    };
  }, []);

  useEffect(() => {
    if (overlayOpen) setMobilePassportOpen(false);
  }, [overlayOpen]);

  useEffect(() => {
    if (overlayOpen) resetVirtualMove();
  }, [overlayOpen, resetVirtualMove]);

  useEffect(() => {
    const date = localDate();
    setToday(date);
    setCtaDismissedDate(readRouteCtaDismissedDate());
    try {
      const storedDaily = localStorage.getItem('jli-daily-mystery');
      const previous = storedDaily ? { ...emptyDaily, ...JSON.parse(storedDaily) } as DailyState : emptyDaily;
      const streak = previous.lastOpenedDate === date ? previous.streak : previous.lastOpenedDate === previousDate() ? previous.streak + 1 : 1;
      const nextDaily = { ...previous, lastOpenedDate: date, streak };
      setDaily(nextDaily);
      localStorage.setItem('jli-daily-mystery', JSON.stringify(nextDaily));
      const ids = JSON.parse(localStorage.getItem('jli-visited-islands') || '[]') as string[];
      setVisited(ids);
    } catch {
      setDaily({ ...emptyDaily, lastOpenedDate: date, streak: 1 });
    }
  }, []);

  const completionByIsland = useMemo(() => Object.fromEntries(islands.map((island) => {
    const total = ISLAND_TOTALS[island.id];
    if (!total) {
      // 知識之島沒有文法題庫，以景點打卡完成度計算；其他無題庫島嶼維持原顯示。
      if (island.landmarkType !== 'knowledge-island') return [island.id, 0];
      const done = island.spots.filter((spot) => visitedSpotIds.includes(spot.id)).length;
      return [island.id, island.spots.length ? Math.round((done / island.spots.length) * 100) : 0];
    }
    const grammarPrefix = island.id.replace(/-island$/, '');
    const grammarDone = progress.completedGrammarIds.filter((id) => id.startsWith(`${grammarPrefix}-`)).length;
    const quizDone = progress.completedQuizIds.filter((id) => id.startsWith(total.quizPrefix)).length;
    const value = Math.floor(((Math.min(grammarDone, total.grammar) / total.grammar) + (Math.min(quizDone, total.quizzes) / total.quizzes)) * 50);
    const percent = value >= 100 ? 100 : (value === 0 && visited.includes(island.id) ? 1 : value);
    return [island.id, Math.min(100, percent)];
  })), [progress.completedGrammarIds, progress.completedQuizIds, visited, visitedSpotIds]);

  // 地理島資訊卡的「前往特產店」以 /?shop=<islandId> 深連結開啟既有 ShopModal，
  // 不新增第二套商店 registry；讀取後立即清掉 query，重新整理不會重複彈窗。
  useEffect(() => {
    try {
      const shopId = new URLSearchParams(window.location.search).get('shop');
      if (!shopId || !findIslandShop(shopId)) return;
      setShopIslandId(shopId);
      const url = new URL(window.location.href);
      url.searchParams.delete('shop');
      window.history.replaceState(null, '', `${url.pathname}${url.hash}`);
    } catch { /* ignore */ }
  }, []);

  // 工藝島的「前往換裝台」以 /?customize=1 深連結直接開啟既有換裝台 Modal。
  useEffect(() => {
    try {
      if (new URLSearchParams(window.location.search).get('customize') !== '1') return;
      setCustomizerOpen(true);
      const url = new URL(window.location.href);
      url.searchParams.delete('customize');
      window.history.replaceState(null, '', `${url.pathname}${url.hash}`);
    } catch { /* ignore */ }
  }, []);

  const clearSelection = useCallback(() => {
    setSelected('');
    setFocus([0, 0, 0]);
    setFollowTraveler(false);
    setCruise(false);
  }, []);

  const select = useCallback((id: string) => {
    playIslandTap();
    setSelected(id);
    setLandscapeMenuOpen(false);
    setFocus(islands.find((island) => island.id === id)?.position ?? null);
    setCruise(false);
    setVisited((previous) => {
      const nextVisited = [...new Set([...previous, id])];
      try { localStorage.setItem('jli-visited-islands', JSON.stringify(nextVisited)); } catch { /* ignore */ }
      return nextVisited;
    });
  }, []);

  const openChangelog = useCallback(() => {
    setChangelogOpen(true);
    setHasUnseenChangelog(false);
    try { localStorage.setItem('jli-last-seen-version', LATEST_CHANGELOG_VERSION); } catch { /* ignore */ }
  }, []);

  const handleLoveUnlock = useCallback(() => {
    writeLoveIslandUnlocked();
    setLoveUnlocked(true);
    setDevNotice('站長碼驗證成功：🌸 戀愛心動島已解鎖');
  }, []);

  const handleDevAllUnlock = useCallback(() => {
    devAllUnlock();
    writeSecretIslandUnlocked();
    setSecretUnlocked(true);
    handleLoveUnlock();
    setDevNotice('站長測試模式：全道具與戀愛心動島已解鎖');
  }, [devAllUnlock, handleLoveUnlock]);

  const handleRestoreDevSnapshot = useCallback(() => {
    const restored = restoreDevSnapshot();
    setSecretUnlocked(readSecretIslandUnlocked());
    setDevNotice(restored ? '已恢復全解鎖前的存檔' : '找不到可恢復的存檔');
  }, [restoreDevSnapshot]);

  useEffect(() => {
    if (!devNotice) return;
    const timer = window.setTimeout(() => setDevNotice(''), 9000);
    return () => window.clearTimeout(timer);
  }, [devNotice]);

  useEffect(() => () => {
    if (brandTapTimer.current) window.clearTimeout(brandTapTimer.current);
  }, []);

  const handleBrandTap = useCallback(() => {
    brandTapCount.current += 1;
    if (brandTapTimer.current) window.clearTimeout(brandTapTimer.current);
    brandTapTimer.current = window.setTimeout(() => { brandTapCount.current = 0; }, 1400);
    if (brandTapCount.current < 5) return;
    brandTapCount.current = 0;
    setDevCodeOpen(true);
    setDevCodeInput('');
  }, []);

  const applyDevCode = useCallback(() => {
    const code = devCodeInput.trim();
    if (isLoveAccessCode(code)) {
      handleLoveUnlock();
      setDevCodeOpen(false);
      setDevCodeInput('');
      return;
    }
    if (!DEV_ALL_UNLOCK_CODES.includes(code.toUpperCase() as (typeof DEV_ALL_UNLOCK_CODES)[number])) {
      setDevNotice('密技碼錯誤');
      return;
    }
    handleDevAllUnlock();
    setDevCodeOpen(false);
    setDevCodeInput('');
  }, [devCodeInput, handleDevAllUnlock, handleLoveUnlock]);

  const closeOnboarding = useCallback(() => {
    setOnboardingOpen(false);
    setOnboardingDone(true);
    writeOnboardingDone();
  }, []);

  const openPlanner = useCallback(() => {
    setOnboardingMode('plan');
    setOnboardingOpen(true);
  }, []);

  const openTour = useCallback(() => {
    setOnboardingMode('tour');
    setOnboardingOpen(true);
  }, []);

  const enterIslandWorld = useCallback(() => {
    unlockAudioContext();
    playPortalWarp();
    setMobileBoot('ready');
  }, []);

  const dismissBrowserHint = useCallback(() => {
    setBrowserHintDismissed(true);
    try {
      sessionStorage.setItem('jli-browser-hint', 'dismissed');
    } catch {
      /* 無痕模式忽略 */
    }
  }, []);

  const dismissRouteCta = useCallback(() => {
    const date = today || localDate();
    setCtaDismissedDate(date);
    writeRouteCtaDismissedDate(date);
  }, [today]);

  const clearWalkTimers = useCallback(() => {
    walkTimers.current.forEach((timer) => window.clearTimeout(timer));
    walkTimers.current = [];
  }, []);

  /**
   * 島嶼場景 ↔ 群島地圖的黑幕轉場：先鋪黑幕，WALK_FADE_IN_MS 後切換場景再淡出。
   * 另掛保險計時器：時序若因分頁凍結或計時器被清掉而中斷，也會強制收黑幕，
   * 避免 .walk-fade（pointer-events:auto 的全屏黑幕）把玩家鎖在轉場中。
   */
  const playWalkTransition = useCallback((prepare: () => void, commit: () => void) => {
    clearWalkTimers();
    prepare();
    setWalkFade('enter');
    walkTimers.current.push(window.setTimeout(() => {
      commit();
      setWalkFade('leave');
      walkTimers.current.push(window.setTimeout(() => setWalkFade('idle'), WALK_FADE_OUT_MS));
    }, WALK_FADE_IN_MS));
    walkTimers.current.push(window.setTimeout(() => setWalkFade('idle'), WALK_TRANSITION_WATCHDOG_MS));
  }, [clearWalkTimers]);

  /**
   * 返回群島總覽時強制復位載入旗標與鏡頭：群島 Canvas 是重新掛載的，
   * 不能沿用島嶼場景的就緒旗標，也不該留著進島前的巡航／跟隨視角。
   */
  const resetWorldOverview = useCallback((focusIslandId: string | null) => {
    const plan = planWalkReturn(focusIslandId);
    setWalkSceneReady(plan.walkSceneReady);
    setWorldFirstFrame(plan.worldFirstFrame);
    setFollowTraveler(plan.followTraveler);
    setCruise(plan.cruise);
    setFocus(islands.find((island) => island.id === plan.focusIslandId)?.position ?? null);
    // 島嶼場景的 3D 物件在 hover 時改寫 body 游標，卸載時不會補發 pointerout。
    document.body.style.cursor = '';
  }, [islands]);

  const enterWalk = useCallback((id: string) => {
    if (id === LOVE_ISLAND_ID && !readLoveIslandUnlocked()) return;
    playPortalWarp();
    if (id === VOCAB_RPG_ISLAND_ID) {
      router.push('/vocab-rpg');
      return;
    }
    playWalkTransition(() => {
      setWalkShrineModal(null);
      setWalkEmaViewId(null);
      setWorldContextLabel(null);
      setWalkContextLabel(null);
      setSelected(id);
      setCruise(false);
      setFollowTraveler(false);
      setWalkSceneReady(false);
    }, () => setWalkIslandId(id));
  }, [playWalkTransition, router]);

  const goToIsland = useCallback((islandId: string) => {
    const island = islands.find((item) => item.id === islandId);
    if (!island) return;
    setOnboardingOpen(false);
    if (island.hidden) {
      if (island.alwaysUnlocked) enterWalk(island.id);
      else select(island.id);
      return;
    }
    router.push(`/island/${island.id}`);
  }, [enterWalk, router, select]);

  const completeOnboarding = useCallback((answers: OnboardingAnswers) => {
    const saved = saveRecommendation(answers);
    writeOnboardingDone();
    setOnboardingDone(true);
    setOnboardingOpen(false);
    goToIsland(saved.startIslandId);
  }, [goToIsland, saveRecommendation]);

  // 更新日誌的「裝扮小人與收藏櫃」以 /?customizer=1 深連結直接開啟換裝台。
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('customizer') !== '1') return;
      setCustomizerOpen(true);
      const url = new URL(window.location.href);
      url.searchParams.delete('customizer');
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    } catch { /* ignore */ }
  }, []);

  // 縣市資訊卡的「前往〔島嶼名稱〕」以 /?island=<islandId> 深連結直接進入該島漫遊。
  useEffect(() => {
    try {
      const islandId = new URLSearchParams(window.location.search).get('island');
      if (!islandId || !islands.some((island) => island.id === islandId)) return;
      enterWalk(islandId);
      const url = new URL(window.location.href);
      url.searchParams.delete('island');
      window.history.replaceState(null, '', `${url.pathname}${url.hash}`);
    } catch { /* ignore */ }
  }, [enterWalk, islands]);

  const exitWalk = useCallback(() => {
    resetVirtualMove();
    playWalkTransition(() => {
      setWalkShrineModal(null);
      setWalkEmaViewId(null);
      setWalkContextLabel(null);
      setWorldContextLabel(null);
      resetWorldOverview(walkIslandId);
    }, () => setWalkIslandId(null));
  }, [playWalkTransition, resetVirtualMove, resetWorldOverview, walkIslandId]);

  const teleportFromMenu = useCallback((id: string) => {
    playUiClick();
    setLandscapeMenuOpen(false);
    setKyotoSandboxOpen(false);
    setWalkShrineModal(null);
    setWalkEmaViewId(null);
    enterWalk(id);
  }, [enterWalk]);

  const closeLandscapeMenu = useCallback(() => setLandscapeMenuOpen(false), []);

  const enterKyotoSandbox = useCallback(() => {
    playPortalWarp();
    playWalkTransition(() => {
      setWalkShrineModal(null);
      setWalkEmaViewId(null);
      setWorldContextLabel(null);
      setWalkContextLabel(null);
      setSelected('kana-island');
      setCruise(false);
      setFollowTraveler(false);
      setWalkSceneReady(false);
      // 先卸載京都島漫遊場景，避免兩個場景同時接收鍵盤事件
      setWalkIslandId(null);
    }, () => setKyotoSandboxOpen(true));
  }, [playWalkTransition]);

  const exitKyotoSandbox = useCallback(() => {
    // 回到大世界時把鏡頭與冒險者留在京都島，並強制復位載入旗標
    playWalkTransition(() => resetWorldOverview('kana-island'), () => setKyotoSandboxOpen(false));
  }, [playWalkTransition, resetWorldOverview]);

  /** 敬語島東茶屋街的茶屋傳送點：關掉漫遊場景，直接開茶屋街實境體驗。 */
  const enterTeaStreet = useCallback(() => {
    playPortalWarp();
    setKyotoSandboxOpen(false);
    setWalkIslandId(null);
    setSelected('keigo-island');
    setTeaStreetReturn('walk');
    setTeaStreetOpen(true);
  }, []);

  /** 台場島自由女神像旁的入口光圈：進入御台場海濱公園＆台場公園實境沙盒（純造景）。 */
  const enterOdaibaPark = useCallback(() => {
    playPortalWarp();
    setWalkContextLabel(null);
    // 卸載主島漫遊場景，避免同時開兩個 WebGL context；返回時再掛回去。
    setWalkIslandId(null);
    setSelected('conjecture-island');
    setOdaibaParkOpen(true);
  }, []);

  /** 沙盒出口光圈／返回按鈕：回到台場主島繼續漫遊。 */
  const exitOdaibaPark = useCallback(() => {
    playPortalWarp();
    setOdaibaParkOpen(false);
    setSelected('conjecture-island');
    setWalkIslandId('conjecture-island');
  }, []);

  /** 假設與條件島的「合掌村へ」站牌：直接進入冬夜合掌村實境體驗。 */
  const enterShirakawa = useCallback(() => {
    playPortalWarp();
    setWalkContextLabel(null);
    router.push('/shirakawa');
  }, [router]);

  const exitTeaStreet = useCallback(() => {
    playPortalWarp();
    setTeaStreetOpen(false);
    setTeaStreetPreview(null);
    setTeaStreetPreviewAct(null);
    setTeaStreetPreviewStamped(false);
    if (teaStreetReturn === 'island') {
      router.push('/island/keigo-island');
    } else {
      setSelected('keigo-island');
      setWalkIslandId('keigo-island');
    }
  }, [router, teaStreetReturn]);

  // 學習頁「茶街へ」入口以 /?tea=1&from=island 深連結開啟沙盒；擷取視角用 view 參數。
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tea') !== '1') return;
      setTeaStreetReturn(params.get('from') === 'island' ? 'island' : 'walk');
      setTeaStreetPreview(parseTeaStreetCameraView(params.get('view')));
      const act = Number(params.get('act'));
      setTeaStreetPreviewAct(Number.isInteger(act) && act >= 1 && act <= 5 ? act : null);
      setTeaStreetPreviewStamped(params.get('stamped') === '1');
      setSelected('keigo-island');
      setKyotoSandboxOpen(false);
      setWalkIslandId(null);
      setTeaStreetOpen(true);
      setOnboardingOpen(false);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => () => clearWalkTimers(), [clearWalkTimers]);

  useEffect(() => {
    resetVirtualMove();
    setWalkContextLabel(null);
    if (walkIslandId) setWorldContextLabel(null);
  }, [walkIslandId, resetVirtualMove]);

  useEffect(() => {
    if (walkIslandId === SECRET_ISLAND_ID) setScene('canal');
    else if (walkIslandId === KARAOKE_ISLAND_ID) setScene('karaoke');
    else if (isOkinawaIslandId(walkIslandId)) setScene('okinawa');
    else setScene('islands');
    return () => setScene('islands');
  }, [setScene, walkIslandId]);

  const handleVisitSpot = useCallback((spot: IslandSpot) => {
    const newly = visitSpot(spot.id);
    if (newly) {
      playSpotCheckIn();
      setSpotToast(`打卡成功！${spot.name} · 獲得 +10 金幣！`);
    }
    setNpcMessage(`${spot.name}：${spot.description}`);
  }, [visitSpot]);

  /** 戀愛島沒有景點光圈，改由走進五大區塊打卡；只寫入既有 visitedSpotIds 存檔。 */
  const handleLoveSpotVisit = useCallback((spotId: string) => {
    const spot = islands.find((island) => island.id === LOVE_ISLAND_ID)?.spots.find((entry) => entry.id === spotId);
    if (!spot || !visitSpot(spot.id)) return;
    playSpotCheckIn();
    setSpotToast(`打卡成功！${spot.name} · 獲得 +10 金幣！`);
  }, [islands, visitSpot]);

  const treasureClaimRef = useRef(new Set<string>());
  const treasureToastTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (treasureToastTimer.current) window.clearTimeout(treasureToastTimer.current);
  }, []);
  const showTreasureToast = useCallback((message: string) => {
    setTreasureToast(message);
    if (treasureToastTimer.current) window.clearTimeout(treasureToastTimer.current);
    treasureToastTimer.current = window.setTimeout(() => setTreasureToast(''), 4200);
  }, []);

  const handleCollectTreasure = useCallback((spot: DailyTreasureSpot) => {
    if (treasureClaimRef.current.has(spot.id)) return;
    treasureClaimRef.current.add(spot.id);
    collectTreasureId(spot.id);
    playTreasureChime();

    if (spot.reward.kind === 'coins') {
      addCoins(spot.reward.amount);
      showTreasureToast(`金光寶箱：獲得 ${spot.reward.amount} 金幣！`);
      return;
    }
    if (spot.reward.kind === 'souvenir') {
      const souvenir = findIslandShop(spot.islandId)?.souvenir;
      const owned = progress.purchasedSouvenirIds ?? [];
      if (souvenir && !owned.includes(souvenir.id) && grantSouvenir(souvenir.id)) {
        showTreasureToast(`發現地方名產：${souvenir.chineseName}！已收入伴手禮圖鑑`);
      } else {
        addCoins(25);
        showTreasureToast('旅遊幸運籤：小吉・旅途平安！+25 金幣');
      }
      return;
    }

    const owned = new Set(progress.unlockedCosmetics);
    const item = COSMETIC_ITEMS.find((entry) => !owned.has(entry.id) && !entry.eventLimited);
    if (item && unlockCosmetic(item.id)) {
      showTreasureToast(`寶箱開出換裝飾品：${item.label}！`);
    } else {
      addCoins(80);
      showTreasureToast('飾品已全數收藏，寶箱化作 +80 金幣！');
    }
  }, [addCoins, collectTreasureId, grantSouvenir, progress.purchasedSouvenirIds, progress.unlockedCosmetics, showTreasureToast, unlockCosmetic]);

  const openWalkOmamori = useCallback(() => {
    setWalkEmaViewId(null);
    setWalkShrineModal('omamori');
    playUiClick();
  }, []);

  const openWalkEmaRack = useCallback(() => {
    setWalkEmaViewId(null);
    setWalkShrineModal('ema');
    playUiClick();
  }, []);

  const openWalkEmaWish = useCallback((wishId: string) => {
    setWalkEmaViewId(wishId);
    setWalkShrineModal('ema');
    playUiClick();
  }, []);

  const openWalkOmikuji = useCallback(() => {
    setWalkShrineModal('omikuji');
    playUiClick();
  }, []);

  const handleOmikujiDraw = useCallback((): boolean => {
    const todayKey = localDate();
    if (progress.omikujiLastFreeDate !== todayKey) {
      markOmikujiFreeDraw(todayKey);
      return true;
    }
    return spendCoins(OMIKUJI_COST);
  }, [markOmikujiFreeDraw, progress.omikujiLastFreeDate, spendCoins]);

  const openDaily = useCallback(() => {
    if (daily.claimedDate === today) {
      setDailyFeedback('今天的漂流瓶已經開過了，明天再來看看吧！');
    } else {
      setDailyFeedback('');
      setDailyAnswer('');
    }
    setDailyOpen(true);
  }, [daily.claimedDate, today]);

  const openQuickUnlock = useCallback(() => {
    setPortalOpen(false);
    openDaily();
  }, [openDaily]);


  const answerDaily = (answer: string) => {
    setDailyAnswer(answer);
    if (answer === question.answer) {
      let unlockedNow: string | null = null;
      if (daily.claimedDate !== today) {
        const updated = { ...daily, claimedDate: today, exp: daily.exp + 50, stamps: daily.stamps + 1 };
        setDaily(updated);
        localStorage.setItem('jli-daily-mystery', JSON.stringify(updated));
        unlockedNow = claimDailyBottleReward();
      }
      setDailyFeedback(t('答對了！{explanation} 獲得 50 EXP、50 金幣與今日紀念章{extra}', {
        explanation: question.explanation,
        extra: unlockedNow ? t('，並解鎖新配件「{name}」！', { name: unlockedNow }) : '。',
      }));
    } else {
      setDailyFeedback(`再想一想喔。提示：${question.explanation}`);
    }
  };

  const level = Math.min(10, 1 + Math.floor(daily.exp / 100));
  const title = level === 10 ? 'N1 制霸者' : level >= 7 ? '語感冒險家' : level >= 4 ? '句型探索者' : '觀光客';
  const litIslands = Object.values(completionByIsland).filter((value) => value >= 100).length;
  const bottleAvailable = daily.claimedDate !== today;

  const equipShopCosmetic = (kind: 'headwear' | 'outfit', value: string) => {
    if (kind === 'headwear' && isHeadwearValue(value)) setAppearance({ ...appearance, headwear: value });
    if (kind === 'outfit' && isOutfitValue(value)) setAppearance({ ...appearance, outfit: value });
  };

  return <main className={`home-shell${navCollapsed ? ' nav-collapsed' : ''}`}>
    {mobileBoot === 'welcome' && <div className="mobile-welcome" role="dialog" aria-modal="true" aria-labelledby="mobile-welcome-title">
      <Image src={brandIcon} alt="太陽島ポカポカ品牌徽章" className="mobile-welcome-logo" priority />
      <p className="eyebrow">{t('JAPANESE ISLAND ADVENTURE')}</p>
      <h1 id="mobile-welcome-title">{t('太陽島ポカポカ')}</h1>
      <p className="mobile-welcome-copy">{t('沿著語意群島旅行，一邊認識日本、一邊把日語變成你的直覺。')}</p>
      <button type="button" className="mobile-welcome-enter" onClick={enterIslandWorld}><GameIcon name="island" size={18} /> {t('登島開始旅行')}</button>
      <small className="mobile-welcome-note">點擊後才會載入 3D 群島，並同時開啟背景音樂與音效。</small>
    </div>}

    {inAppBrowser && !browserHintDismissed && <div className="inapp-browser-hint" role="status">
      <span className="inline-flex items-center gap-1.5"><GameIcon name="phone" size={15} />你正在 {browserLabel} 內建瀏覽器開啟。建議改用 Safari／Chrome，3D 島嶼更順暢、聲音也更穩定。</span>
      <button type="button" onClick={dismissBrowserHint} aria-label={t('關閉瀏覽器建議')}>{t('知道了')}</button>
    </div>}

    {webglRecovering && <div className="webgl-recovery-note" role="status"><GameIcon name="rotate" size={15} /> 3D 畫面資源重新載入中，請稍候…</div>}

    {lastUnlocked && <div className="unlock-toast" role="status">
      <span className="inline-flex items-center gap-1.5"><GameIcon name="sparkle" size={16} />獲得新裝扮配件：<strong>{lastUnlocked}</strong>！</span>
      <div>
        <button className="unlock-toast-btn" onClick={() => { clearLastUnlocked(); setCustomizerOpen(true); }}>{t('立即換裝')}</button>
        <button className="unlock-toast-close" onClick={clearLastUnlocked} aria-label={t('關閉通知')}>×</button>
      </div>
    </div>}

    {landscape && <button
      type="button"
      className={`landscape-menu-toggle ${landscapeMenuOpen ? 'is-open' : ''}`}
      aria-expanded={landscapeMenuOpen}
      aria-controls="landscape-menu-dialog"
      onClick={() => setLandscapeMenuOpen((open) => !open)}
    >{landscapeMenuOpen ? <><GameIcon name="close" size={15} /> {t('收起')}</> : <><GameIcon name="list" size={15} /> {t('選單')}</>}</button>}
    {landscape && landscapeMenuOpen && <>
      <button type="button" className="landscape-menu-scrim" aria-label={t('關閉遊戲選單')} onClick={closeLandscapeMenu} />
      <section id="landscape-menu-dialog" className="landscape-menu-dialog" role="dialog" aria-modal="true" aria-labelledby="landscape-menu-title">
        <header className="landscape-menu-head">
          <div>
            <p className="eyebrow">{t('GAME SYSTEM MENU')}</p>
            <h2 id="landscape-menu-title" className="inline-flex items-center gap-2" onClick={handleBrandTap}><GameIcon name="gamepad" size={18} />{t('遊戲選單')}</h2>
          </div>
          <button type="button" className="landscape-menu-close" onClick={closeLandscapeMenu} aria-label="關閉遊戲選單">×</button>
        </header>
        <div className="landscape-menu-grid">
          <div className="landscape-menu-col">
            <p className="landscape-menu-label">{t('玩家與收藏')}</p>
            <div className="landscape-menu-actions">
              <Link href="/review" className="landscape-menu-action" onClick={closeLandscapeMenu}><GameIcon name="book" size={18} /><b>錯題複習本</b><small>重練答錯的題目</small></Link>
              <Link href="/progress" className="landscape-menu-action" onClick={closeLandscapeMenu}><GameIcon name="chart" size={18} /><b>學習進度</b><small>查看群島制霸率</small></Link>
              <button type="button" className="landscape-menu-action" onClick={() => { closeLandscapeMenu(); setCustomizerOpen(true); }}><GameIcon name="shirt" size={18} /><b>{t('裝扮小人')}</b><small>{t('衣櫃與伴手禮')}</small></button>
              <button type="button" className="landscape-menu-action" onClick={() => { closeLandscapeMenu(); setStampOpen(true); }}><GameIcon name="book" size={18} /><b>{t('觀光手冊')}</b><small>{visitedSpotIds.length}/{totalSpots} {t('景點')}</small></button>
              <button type="button" className="landscape-menu-action" onClick={() => { closeLandscapeMenu(); openDaily(); }}><GameIcon name="bottle" size={18} /><b>{t('今日漂流瓶')}</b><small>{bottleAvailable ? t('尚未領取') : t('已領取')}</small></button>
              <button type="button" className="landscape-menu-action" onClick={() => { closeLandscapeMenu(); openTour(); }}><GameIcon name="question" size={18} /><b>{t('玩法導覽')}</b><small>{t('重新看一次教學')}</small></button>
            </div>

            <p className="landscape-menu-label">{t('顯示與視角')}</p>
            <div className="landscape-menu-chips">
              <button type="button" className="landscape-menu-chip" onClick={() => setTheme(next[theme])}><GameIcon name={themeIcons[theme]} size={15} /> {t(labels[theme])}</button>
              <button type="button" className={`landscape-menu-chip ${followTraveler ? 'active' : ''}`} onClick={() => { if (followTraveler) setFocus([0, 0, 0]); setFollowTraveler(!followTraveler); }}><GameIcon name="camera" size={15} /> {followTraveler ? t('跟隨小人') : t('上帝視角')}</button>
              <button type="button" className={`landscape-menu-chip ${cruise ? 'active' : ''}`} onClick={() => { setCruise(!cruise); if (!cruise) setFocus(null); }}><GameIcon name="compass" size={15} /> {cruise ? t('巡航中') : t('自動巡航')}</button>
              <button type="button" className="landscape-menu-chip" onClick={() => { closeLandscapeMenu(); openChangelog(); }}><GameIcon name="bell" size={15} /> {t('更新日誌')}{hasUnseenChangelog ? ` · ${t('新')}` : ''}</button>
            </div>

            <p className="landscape-menu-label">{t('主題與支持')}</p>
            <div className="landscape-menu-support">
              <ThemeSwitcher />
              <SupportNav />
            </div>
          </div>

          <div className="landscape-menu-col landscape-menu-portal">
            <p className="landscape-menu-label"><GameIcon name="map" size={12} /> {t('全島快速傳送門')}</p>
            <div className="landscape-menu-portal-scroll">
              {landscapePortalGroups.map((group) => <section key={group.id} className="landscape-menu-group">
                <h3>{group.label}</h3>
                <div className="landscape-menu-island-grid">
                  {group.items.map((island) => {
                    const active = walkIslandId === island.id || (kyotoSandboxOpen && island.id === 'kana-island');
                    return <button
                      key={island.id}
                      type="button"
                      className={`landscape-menu-island ${active ? 'active' : ''}`}
                      onClick={() => teleportFromMenu(island.id)}
                    >
                      <span className="landscape-menu-island-season" aria-hidden="true"><GameIcon name={seasonIcon[island.season]} size={15} /></span>
                      <b>{island.name}</b>
                      <small>{island.landmarkName}</small>
                      <em>{completionByIsland[island.id] ?? 0}%{active ? ' · 漫遊中' : ''}</em>
                    </button>;
                  })}
                </div>
              </section>)}
            </div>
            <p className="landscape-menu-hint">{t('點選任一島嶼立即傳送。即使正在島內漫遊，也能直接跨島切換，不必先回到大世界。')}</p>
          </div>
        </div>
      </section>
    </>}

    <header id="world-header" className={`world-header ${mobileMenuOpen ? 'mobile-menu-open' : ''}`}>
      {mobile && mobilePassportOpen && <button type="button" className="passport-sheet-scrim" aria-label={t('收起冒險者護照')} onClick={() => setMobilePassportOpen(false)} />}
      <div className={`passport-hud ${mobilePassportOpen ? 'is-mobile-open' : ''}`}>
        <button type="button" className="passport-sheet-close" onClick={() => setMobilePassportOpen(false)} aria-label={t('收起冒險者護照')}>×</button>
        <BrandMark src={brandIcon} alt="太陽島ポカポカ品牌徽章" />
        <div className="passport-main">
          <strong className="passport-brand-line passport-brand-tap" onClick={handleBrandTap}>
            <span className="passport-brand-name">{t('太陽島ポカポカ')}</span>
            <span className="passport-brand-kana">{t('ポカポカ太陽島')}</span>
            <span className="passport-brand-tagline">陪你日語旅行成長</span>
          </strong>
          <div className="passport-level">冒險者護照 <span>Lv.{level} · {title}</span></div>
          <div className="passport-stats"><span className="inline-flex items-center gap-1"><GameIcon name="flame" size={14} />連續 {daily.streak} 天</span><span className="inline-flex items-center gap-1"><GameIcon name="coin" size={14} />{progress.coins} 金幣</span><span className="inline-flex items-center gap-1"><GameIcon name="island" size={14} />制霸 {litIslands} / {PASSPORT_TOTAL}</span></div>
          <div className="passport-actions">
            <button className="passport-daily-button" onClick={() => { select('particle-island'); openDaily(); }}><GameIcon name="bottle" size={14} /> {t('今日漂流瓶')}{!bottleAvailable && ` · ${t('已領取')}`}</button>
            <button className="customizer-open-button" onClick={() => setCustomizerOpen(true)}><GameIcon name="shirt" size={14} /> {t('裝扮小人')} ({progress.unlockedCosmetics.length}/{COSMETIC_ITEMS.length})</button>
            <button className="portal-hud-button" onClick={() => setPortalOpen(true)}><GameIcon name="bolt" size={14} /> {t('群島傳送門')}</button>
            <button className="customizer-open-button" onClick={() => setStampOpen(true)}><GameIcon name="book" size={14} /> {t('觀光手冊')} ({visitedSpotIds.length}/{totalSpots})</button>
          </div>
          {npcMessage && <div className="passport-npc-tip"><GameIcon name="face" size={14} /> {npcMessage}</div>}
        </div>
      </div>
      <div className="world-toolbar">
        <button className="toolbar-settings-toggle" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>{mobileMenuOpen ? <><GameIcon name="close" size={14} /> {t('收起設定')}</> : <><GameIcon name="gear" size={14} /> {t('檢視設定')}</>}</button>
        <BgmControls className="world-bgm-capsule" />
        <div className="world-actions" role="group" aria-label={t('3D 地圖檢視工具')}>
          <button className="world-action onboarding-button" onClick={openTour}><GameIcon name="question" size={14} /> {t('玩法導覽')}</button>
          <button className={`world-action ${followTraveler ? 'active' : ''}`} onClick={() => { if (followTraveler) setFocus([0, 0, 0]); setFollowTraveler(!followTraveler); }}><GameIcon name="camera" size={15} /> {followTraveler ? t('跟隨小人') : t('上帝視角')}</button>
          <button className="world-action" onClick={() => setTheme(next[theme])}><GameIcon name={themeIcons[theme]} size={15} /> {t(labels[theme])}</button>
          <button className={`world-action ${cruise ? 'active' : ''}`} onClick={() => { setCruise(!cruise); if (!cruise) setFocus(null); }}><GameIcon name="compass" size={15} /> {cruise ? t('巡航中') : t('自動巡航')}</button>
        </div>
        <button className="world-changelog-button" aria-label={t('開啟更新日誌')} onClick={openChangelog}>
          <GameIcon name="bell" size={18} />
          {hasUnseenChangelog && <span className="changelog-dot" aria-label={t('有新的更新')} />}
        </button>
      </div>
    </header>

    {worldReady && recommendationReady && <RouteCtaBar
      variant="flow"
      recommendation={recommendation}
      targetIslandId={todayRouteIslandId}
      showPlanEntry={onboardingDone && !recommendation}
      onStart={() => { if (todayRouteIslandId) goToIsland(todayRouteIslandId); }}
      onPlan={openPlanner}
    />}

    <div className="world-layout">
      <section className={`panel world-map theme-${theme}`}>
        {walkIsland || kyotoSandboxOpen || teaStreetOpen || odaibaParkOpen ? <div className="world-map-sleep">{walkIsland ? t('正在 {name} 觀光漫遊中…', { name: walkIsland.name }) : odaibaParkOpen ? t('正在御台場海濱公園散步中…') : teaStreetOpen ? t('正在金澤茶屋街散步中…') : t('正在二年坂・三年坂老街漫步中…')}</div> : !worldReady ? <div className="world-map-boot" aria-hidden="true">
          <span><GameIcon name="island" size={42} /></span>
          <p>{t('太陽島ポカポカ')}</p>
          <small>{mobileBoot === 'welcome' ? '點擊「登島開始旅行」載入 3D 群島' : '正在準備群島…'}</small>
        </div> : <Canvas shadows="percentage" frameloop={worldFrameloop} dpr={canvasDpr(mobile)} gl={canvasGl(mobile)} onCreated={guardWebGLContext} onPointerMissed={() => { if (selected) clearSelection(); }} camera={{ position: mobile ? (portrait ? [0, 86, 252] : [0, 72, 200]) : [0, 62, 180], fov: mobile ? 50 : 48 }}>
          <WorldScene pick={select} focus={focus} selectedIslandId={selected} theme={theme} autoCruise={cruise} onManualControl={() => { setFocus(null); setFollowTraveler(false); }} onCruiseChange={setCruise} completionByIsland={completionByIsland} dailyBottleVisible={bottleAvailable} onOpenBottle={openDaily} onOpenPortal={() => setPortalOpen(true)} onOpenShop={setShopIslandId} visitedSpotIds={visitedSpotIds} onVisitSpot={handleVisitSpot} onNpcMessage={setNpcMessage} appearance={appearance} modalOpen={overlayOpen} followTraveler={followTraveler} mobile={mobile} virtualDirection={virtualDirection} virtualMoveRef={virtualMoveRef} actionSignal={worldActionSignal} onContextActionChange={setWorldContextLabel} onEnterWalk={enterWalk} onEnterKyotoSlope={enterKyotoSandbox} secretUnlocked={secretUnlocked} />
          <FirstFrameSignal onFirstFrame={() => setWorldFirstFrame(true)} />
        </Canvas>}
        {!walkIsland && !kyotoSandboxOpen && !teaStreetOpen && !odaibaParkOpen && worldReady && <SceneLoadingOverlay label="群島地圖載入中…" hint="正在喚醒群島與冒險者" ready={worldFirstFrame} minVisibleMs={500} waitForAssets={false} />}
        {mobile && worldReady && !walkIsland && !kyotoSandboxOpen && <div className={`mobile-hud-capsule ${mobilePassportOpen ? 'is-open' : ''}`}>
          <button type="button" className="mobile-hud-passport" aria-expanded={mobilePassportOpen} onClick={() => setMobilePassportOpen((open) => !open)}>
            <span className="mobile-hud-level-badge"><GameIcon name="medal" size={15} /></span>
            <b>Lv.{level} · {title}</b>
            <span className="mobile-hud-coins"><GameIcon name="coin" size={14} />{progress.coins}</span>
          </button>
          <BgmControls className="mobile-hud-bgm" compact />
        </div>}
        {mobile && !walkIsland && !kyotoSandboxOpen && !overlayOpen && <>
          <VirtualJoystick
            onChange={handleVirtualMove}
            onActive={(active) => { if (active) collapseNavForMovement(); }}
            label="群島虛擬搖桿：拖曳移動冒險者"
          />
        </>}
        {worldReady && recommendationReady && !isWalking && !current && !overlayOpen && !(today && ctaDismissedDate === today) && <RouteCtaBar
          variant="overlay"
          recommendation={recommendation}
          targetIslandId={todayRouteIslandId}
          showPlanEntry={onboardingDone && !recommendation}
          onStart={() => { if (todayRouteIslandId) goToIsland(todayRouteIslandId); }}
          onPlan={openPlanner}
          onDismiss={dismissRouteCta}
        />}
      </section>
      {current && <aside className="panel island-preview">
        <button className="preview-close" aria-label={t('收合島嶼詳情，回到全地圖俯瞰')} title={t('收合')} onClick={clearSelection}>×</button>
        <p className="eyebrow">{current.prefecture} · {current.landmarkName}</p>
        <h2 className="flex items-center gap-2">{current.hidden && (isIslandLocked(current) ? <GameIcon name="lock" size={20} /> : <GameIcon name="sparkle" size={20} />)}{current.name}</h2>
        <p>{current.description}</p>
        {isIslandLocked(current) && <div className="secret-conditions preview-secret">
          <p className="secret-lock-title"><GameIcon name="lock" size={15} /> {t('秘境航道尚未開啟（達成任一條件即可）')}</p>
          {secretStatus.conditions.map((condition) => <div key={condition.id} className={`secret-condition ${condition.done ? 'done' : ''}`}>
            <span>{condition.done ? <GameIcon name="check" size={14} /> : <GameIcon name="checkbox" size={14} />} {condition.label}<em>{condition.hint}</em></span>
            <div className="secret-bar"><i style={{ width: `${Math.min(100, Math.round((condition.current / condition.target) * 100))}%` }} /></div>
          </div>)}
          <button type="button" className="secret-unlock-button" onClick={openQuickUnlock}><GameIcon name="bottle" size={14} /> {t('前往快速解鎖')}</button>
        </div>}
        <p>{current.region === 'foundation' ? t('基礎根基群島') : current.region === 'secret' ? <><GameIcon name="flower" size={13} /> {t('海外秘境 · 無橋島嶼')}</> : current.region === 'culture' ? <><GameIcon name="castle" size={13} /> {t('文化探索群島 · 地理／神社／工藝／知識／特色體驗')}</> : t('語意與痛點群島')} · {completionByIsland[current.id] ?? 0}% {t('已點亮')}</p>
        <div className="preview-actions">
          {current.id === 'okinawa-island' ? <>
            <Link href={`/island/${current.id}`}><button className="preview-walk-button"><GameIcon name="hiker" size={15} /> {t('進入沖繩大地遊戲')}</button></Link>
            <button type="button" className="panel inline-flex items-center gap-1.5" onClick={() => enterWalk(current.id)}><GameIcon name="hiker" size={15} /> {t('逛逛島嶼外觀')}</button>
          </> : <>
            <button type="button" className="preview-walk-button" disabled={isIslandLocked(current)} onClick={() => enterWalk(current.id)}>{isIslandLocked(current) ? <><GameIcon name="lock" size={15} /> {current.id === LOVE_ISLAND_ID ? t('COMING SOON') : t('尚未解鎖秘境')}</> : current.id === KARAOKE_ISLAND_ID ? <><GameIcon name="mic" size={15} /> {t('登島進入 Disco 舞廳')}</> : current.id === LOVE_ISLAND_ID ? <><GameIcon name="heart" size={15} /> {t('登島心動漫遊')}</> : current.id === VOCAB_RPG_ISLAND_ID ? <><GameIcon name="sword" size={15} /> {t('進入單字冒險')}</> : <><GameIcon name="hiker" size={15} /> {t('登島觀光漫遊')}</>}</button>
            {!current.hidden && current.id !== LOVE_ISLAND_ID && <Link href={`/island/${current.id}`}><button className="panel inline-flex items-center gap-1.5"><GameIcon name="book" size={15} />{t('開始學習（文法／測驗）')}</button></Link>}
          </>}
          {!current.hidden && current.id !== LOVE_ISLAND_ID && !ISLANDS_WITHOUT_EXTERNAL_SHOP.has(current.id) && <button type="button" className="preview-shop-button" onClick={() => setShopIslandId(current.id)}><GameIcon name="shop" size={15} /> {t('逛特產店')}</button>}
        </div>
      </aside>}
    </div>
    <IslandQuickNav
      islands={islands}
      selected={selected}
      onSelect={select}
      collapsed={navCollapsed}
      onCollapsedChange={setNavCollapsed}
    />

    {mobile && iosSafari && !standalone && <button type="button" className="pwa-install-pill" onClick={() => setInstallHintOpen(true)}><GameIcon name="phone" size={14} /> {t('設為主畫面 App')}</button>}

    {walkIsland && walkIsland.id !== SECRET_ISLAND_ID && walkIsland.id !== KARAOKE_ISLAND_ID && walkIsland.id !== LOVE_ISLAND_ID && <section className={`walk-shell theme-${theme}`} aria-label={`${walkIsland.name} ${t('觀光漫遊')}`}>
      <Canvas shadows="percentage" frameloop={walkFrameloop} dpr={canvasDpr(mobile)} gl={canvasGl(mobile)} onCreated={guardWebGLContext} camera={{ position: [0, 7, 12], fov: 46 }}>
        <IslandWalkScene
          key={walkIsland.id}
          island={walkIsland}
          theme={theme}
          appearance={appearance}
          completion={completionByIsland[walkIsland.id] ?? 0}
          visitedSpotIds={visitedSpotIds}
          onVisitSpot={handleVisitSpot}
          onOpenShop={setShopIslandId}
          onNpcMessage={setNpcMessage}
          modalOpen={overlayOpen}
          mobile={mobile}
          virtualDirection={virtualDirection}
          virtualMoveRef={virtualMoveRef}
          actionSignal={walkActionSignal}
          onContextActionChange={setWalkContextLabel}
          onBack={exitWalk}
          emaWishes={progress.emaWishes}
          omikujiTies={progress.omikujiTies}
          onOpenEmaRack={openWalkEmaRack}
          onOpenEmaWish={openWalkEmaWish}
          onOpenOmikuji={openWalkOmikuji}
          onOpenOmamori={openWalkOmamori}
          onOpenKnowledgeShop={() => setKnowledgeShopOpen(true)}
          onEnterKyotoSlope={enterKyotoSandbox}
          onEnterTeaStreet={enterTeaStreet}
          onEnterOdaibaPark={enterOdaibaPark}
          onEnterShirakawa={enterShirakawa}
          treasureDate={treasureDate}
          collectedTreasureIds={collectedTreasureIds}
          onCollectTreasure={handleCollectTreasure}
          onSceneReady={() => setWalkSceneReady(true)}
        />
      </Canvas>
      <SceneLoadingOverlay key={walkIsland.id} label="島嶼風景載入中…" hint="正在生成地形、景點與冒險者" ready={walkSceneReady} />
      <div className={`walk-hud${walkHudCollapsed ? ' is-collapsed' : ''}`}>
        <p className="eyebrow inline-flex items-center gap-1"><GameIcon name="hiker" size={14} /> {locale === 'en' ? null : `${t('登島觀光漫遊')} · `}<GameIcon name={seasonIcon[walkIsland.season]} size={13} /> {walkIsland.landmarkName}</p>
        <div className="walk-hud-title"><h2>{walkIsland.prefecture}｜{walkIsland.name}</h2><button type="button" className="walk-hud-toggle" aria-expanded={!walkHudCollapsed} aria-label={walkHudCollapsed ? t('展開') : t('收合')} onClick={() => setWalkHudCollapsed((v) => !v)}>{walkHudCollapsed ? '▾' : '▴'}</button></div>
        <p className="walk-progress"><GameIcon name="pin" size={14} /> {t('景點打卡')} <b>{walkVisitedCount}</b> / {walkIsland.spots.length} · {t('完成度')} {completionByIsland[walkIsland.id] ?? 0}%</p>
        <div className="walk-progress-bar"><i style={{ width: `${Math.round((walkVisitedCount / walkIsland.spots.length) * 100)}%` }} /></div>
        <div className="walk-spot-chips">{walkIsland.spots.map((spot) => <span key={spot.id} className={`walk-spot-chip ${visitedSpotIds.includes(spot.id) ? 'done' : ''}`}>{visitedSpotIds.includes(spot.id) ? <GameIcon name="check" size={14} /> : <GameIcon name="pin" size={14} />} {spot.name}</span>)}</div>
        <div className="walk-hud-actions">
          <button type="button" className="walk-back-button" onClick={exitWalk}><GameIcon name="map" size={14} /> {t('返回群島總覽')}</button>
          {walkIsland.id === 'knowledge-island'
            ? <button type="button" className="walk-shop-button" onClick={() => setKnowledgeShopOpen(true)}><GameIcon name="book" size={14} /> {t('知識書櫃')}</button>
            : walkIsland.id === 'shrine-goshuin'
              ? <button type="button" className="walk-shop-button walk-shamusho-button" onClick={openWalkOmamori} title={t('御守授與處')} aria-label={t('社務所')}><GameIcon name="torii" size={14} /> {t('社務所')}</button>
              : ISLANDS_WITHOUT_EXTERNAL_SHOP.has(walkIsland.id)
                ? null
                : <button type="button" className="walk-shop-button" onClick={() => setShopIslandId(walkIsland.id)}><GameIcon name="shop" size={14} /> {t('特產店')}</button>}
          {walkIsland.id !== 'knowledge-island' && <Link className="walk-learn-link" href={`/island/${walkIsland.id}`}><GameIcon name="book" size={14} /> {t('開始學習')}</Link>}
        </div>
        {npcMessage && <p className="walk-npc-tip"><GameIcon name="face" size={14} /> {npcMessage}</p>}
      </div>
      <p className="walk-hint"><GameIcon name="list" size={13} /> {t('WASD／方向鍵移動')} · <GameIcon name="target" size={13} /> {t('點擊草地、石板路或景點光圈自動走過去')} · {t('拖曳滑鼠微調鏡頭')}</p>
      {mobile && !overlayOpen && <>
        <VirtualJoystick
          onChange={handleVirtualMove}
          onActive={(active) => { if (active) collapseNavForMovement(); }}
          label="觀光漫遊虛擬搖桿：拖曳移動角色"
        />
        <MobileActionButton label={walkContextLabel} onClick={() => setWalkActionSignal((value) => value + 1)} />
      </>}
      {!overlayOpen && <OrientationHint className="orientation-hint-walk" />}
    </section>}

    {walkIsland?.id === SECRET_ISLAND_ID && <CanalIslandWalk
      island={walkIsland}
      theme={theme}
      appearance={appearance}
      visitedSpotIds={visitedSpotIds}
      onVisitSpot={handleVisitSpot}
      onNpcMessage={setNpcMessage}
      modalOpen={overlayOpen}
      mobile={mobile}
      virtualDirection={virtualDirection}
      actionSignal={walkActionSignal}
      onAction={() => setWalkActionSignal((value) => value + 1)}
      onBack={exitWalk}
      onToggleTheme={() => setTheme(theme === 'night' ? 'day' : 'night')}
      onSetNight={() => setTheme('night')}
      onSetTheme={setTheme}
      treasureDate={treasureDate}
      collectedTreasureIds={collectedTreasureIds}
      onCollectTreasure={handleCollectTreasure}
    />}

    {walkIsland?.id === KARAOKE_ISLAND_ID && <KaraokeIslandWalk
      island={walkIsland}
      appearance={appearance}
      visitedSpotIds={visitedSpotIds}
      onVisitSpot={handleVisitSpot}
      onNpcMessage={setNpcMessage}
      modalOpen={overlayOpen}
      mobile={mobile}
      virtualDirection={virtualDirection}
      actionSignal={walkActionSignal}
      onAction={() => setWalkActionSignal((value) => value + 1)}
      onBack={exitWalk}
      onEarnCoins={addCoins}
    />}

    {walkIsland?.id === LOVE_ISLAND_ID && <LoveIslandSandbox
      island={walkIsland}
      theme={theme}
      appearance={appearance}
      modalOpen={overlayOpen}
      mobile={mobile}
      purchasedSouvenirIds={progress.purchasedSouvenirIds}
      okinawaSouvenirIds={okinawa.state.unlockedSouvenirIds}
      onBack={exitWalk}
      onSetTheme={setTheme}
      onNpcMessage={setNpcMessage}
      onRecordMistake={(quizId) => markQuiz(quizId, false, LOVE_ISLAND_ID)}
      onEquipKeepsake={setEquippedKeepsake}
      onOpenWardrobe={() => setCustomizerOpen(true)}
      onVisitSpot={handleLoveSpotVisit}
    />}

    {teaStreetOpen && <KanazawaTeaStreetSandbox
      theme={theme}
      appearance={appearance}
      modalOpen={overlayOpen}
      mobile={mobile}
      returnMode={teaStreetReturn}
      previewView={teaStreetPreview}
      previewAct={teaStreetPreviewAct}
      previewStamped={teaStreetPreviewStamped}
      onBack={exitTeaStreet}
    />}

    {odaibaParkOpen && <OdaibaParkSandbox
      theme={theme}
      appearance={appearance}
      modalOpen={overlayOpen}
      mobile={mobile}
      english={locale === 'en'}
      onBack={exitOdaibaPark}
    />}

    {kyotoSandboxOpen && <KyotoSlopeSandbox
      island={islands.find((island) => island.id === 'kana-island') ?? islands[0]}
      theme={theme}
      appearance={appearance}
      visitedSpotIds={visitedSpotIds}
      onVisitSpot={handleVisitSpot}
      onNpcMessage={setNpcMessage}
      modalOpen={overlayOpen}
      mobile={mobile}
      onBack={exitKyotoSandbox}
      treasureDate={treasureDate}
      collectedTreasureIds={collectedTreasureIds}
      onCollectTreasure={handleCollectTreasure}
    />}

    {walkFade !== 'idle' && <div className={`walk-fade ${walkFade}`} aria-hidden="true" />}

    {spotToast && <div className="unlock-toast" style={{ bottom: lastUnlocked ? 82 : 20 }} role="status">
      <span>{spotToast}</span>
      <div>
        <button className="unlock-toast-btn" onClick={() => { setSpotToast(''); setStampOpen(true); }}>{t('查看手冊')}</button>
        <button className="unlock-toast-close" onClick={() => setSpotToast('')} aria-label={t('關閉通知')}>×</button>
      </div>
    </div>}

    {treasureToast && <div className="treasure-toast" role="status">
      <span aria-hidden="true"><GameIcon name="sparkle" size={18} /></span>
      <span>{treasureToast}</span>
    </div>}

    {stampOpen && <div className="daily-modal-backdrop" role="presentation" onClick={() => setStampOpen(false)}>
      <section className="portal-modal panel" role="dialog" aria-modal="true" aria-labelledby="stamp-title" onClick={(event) => event.stopPropagation()}>
        <button className="daily-modal-close" onClick={() => setStampOpen(false)} aria-label={t('關閉')}>×</button>
        <p className="eyebrow">JAPAN SIGHTSEEING PASSPORT · {visitedSpotIds.length} / {totalSpots} {t('景點')}</p>
        <h2 id="stamp-title" className="inline-flex items-center gap-2"><GameIcon name="book" size={20} />{t('日本縣市觀光集章手冊')}</h2>
        <p className="section-hint">{t('在 3D 群島漫遊走近發光景點光圈（或直接點擊景點），即可打卡獲得 +10 金幣與紀念印章！')}</p>
        <div className="stamp-pref-list">
          {islands.filter((island) => island.spots.length > 0).map((island) => (
            <div key={island.id} className="stamp-pref-card">
              <div className="stamp-pref-head">
                <strong><GameIcon name={seasonIcon[island.season]} size={14} /> {island.prefecture} — {island.name}</strong>
                <button type="button" className="tag" onClick={() => { setStampOpen(false); select(island.id); enterWalk(island.id); }}><GameIcon name="bolt" size={13} /> {t('前往')}</button>
              </div>
              <div className="stamp-spots-grid">
                {island.spots.map((spot) => {
                  const done = visitedSpotIds.includes(spot.id);
                  return <div key={spot.id} className={`stamp-spot-item ${done ? 'visited' : ''}`}>
                    <span>{done ? <GameIcon name="check" size={13} /> : <GameIcon name="checkbox" size={13} />} <strong>{spot.name}</strong></span>
                    <small>{spot.description}</small>
                  </div>;
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>}

    {portalOpen && <div className="daily-modal-backdrop" role="presentation" onClick={() => setPortalOpen(false)}>
      <section className="portal-modal panel" role="dialog" aria-modal="true" aria-labelledby="portal-title" onClick={(event) => event.stopPropagation()}>
        <button className="daily-modal-close" onClick={() => setPortalOpen(false)} aria-label={t('關閉')}>×</button>
        <p className="eyebrow">FAST TRAVEL PORTAL</p>
        <h2 id="portal-title" className="inline-flex items-center gap-2"><GameIcon name="bolt" size={20} />{t('群島快速傳送門')}</h2>
        <p className="section-hint">{t('選擇任一座島嶼，立即伴隨藍光傳送特效瞬移至該島嶼廣場並切換相機視角。')}</p>
        <div className="portal-grid">
          {islands.map((island) => {
            const pct = completionByIsland[island.id] ?? 0;
            const active = selected === island.id;
            if (island.hidden) {
              const locked = isIslandLocked(island);
              const karaoke = island.id === KARAOKE_ISLAND_ID;
              return <div key={island.id} className={`portal-island-btn secret ${locked ? 'locked' : 'unlocked'} ${karaoke ? 'karaoke' : ''} ${active ? 'active' : ''}`}>
                <div className="portal-island-top">
                  <span className="portal-season">{locked ? <GameIcon name="lock" size={18} /> : karaoke ? <GameIcon name="mic" size={18} /> : <GameIcon name="sparkle" size={18} />}</span>
                  <strong>{island.name}</strong>
                  <span className="portal-pct">{locked ? '秘境' : '已解鎖'}</span>
                </div>
                <small>{locked ? '無橋海外水域 · 達成任一條件即可開啟航道' : karaoke ? '高空座標 y=18 · 預設開放的傳送航道' : island.id === 'knowledge-island' ? '無橋海上學問之神島 · 天滿宮紫藤太鼓橋與知識書櫃' : '傳送陣已連線，可傳送前往四季運河'}</small>
                {locked && <div className="secret-conditions">
                  {secretStatus.conditions.map((condition) => <div key={condition.id} className={`secret-condition ${condition.done ? 'done' : ''}`}>
                    <span>{condition.done ? <GameIcon name="check" size={14} /> : <GameIcon name="checkbox" size={14} />} {condition.label}<em>{condition.hint}</em></span>
                    <div className="secret-bar"><i style={{ width: `${Math.min(100, Math.round((condition.current / condition.target) * 100))}%` }} /></div>
                  </div>)}
                </div>}
                {locked
                  ? <button type="button" className="secret-unlock-button" onClick={openQuickUnlock}><GameIcon name="bottle" size={14} /> {t('前往快速解鎖')}</button>
                  : <button type="button" className="secret-travel-button" onClick={() => { setPortalOpen(false); playUiClick(); select(island.id); enterWalk(island.id); }}><><GameIcon name="bolt" size={14} /> {karaoke ? t('傳送前往歌姬島') : t('傳送前往秘境')}</></button>}
              </div>;
            }
            return <button key={island.id} className={`portal-island-btn ${active ? 'active' : ''}`} onClick={() => { setPortalOpen(false); select(island.id); }}>
              <div className="portal-island-top">
                <span className="portal-season"><GameIcon name={seasonIcon[island.season]} size={18} /></span>
                <strong>{island.name}</strong>
                <span className="portal-pct">{pct}%</span>
              </div>
              <small>{island.landmarkName}</small>
              <div className="portal-bar"><i style={{ width: `${pct}%` }} /></div>
            </button>;
          })}
        </div>
      </section>
    </div>}

    {dailyOpen && <div className="daily-modal-backdrop" role="presentation" onClick={() => setDailyOpen(false)}><section className="daily-modal panel drift-bottle-modal" role="dialog" aria-modal="true" aria-labelledby="daily-title" onClick={(event) => event.stopPropagation()}>
      <button className="daily-modal-close" onClick={() => setDailyOpen(false)} aria-label={t('關閉')}>×</button><p className="eyebrow">{today} · {t('每日限定')}</p><h2 id="daily-title" className="inline-flex items-center gap-2"><GameIcon name="bottle" size={20} />{t('今日漂流瓶：N5～N1 一題挑戰')}</h2><p className="daily-prompt">{question.prompt}</p>
      <div className="daily-options">{deterministicShuffle(question.options, today || localDate()).map((option) => <button key={option} className={`daily-option ${dailyAnswer === option ? (option === question.answer ? 'correct' : 'wrong') : ''}`} disabled={daily.claimedDate === today} onClick={() => answerDaily(option)}>{option}</button>)}</div>
      {dailyFeedback && <p className={`daily-feedback ${dailyAnswer === question.answer ? 'success' : ''}`}>{dailyFeedback}</p>}
      <p className="daily-reward-note">{t('答對可收集紀念章、獲得 50 EXP ＋ 50 金幣，並自動解鎖一件稀有裝扮配件！已收集 {count} 枚。', { count: daily.stamps })}</p>
    </section></div>}

    {secretToast && <div className="unlock-toast secret-unlock-toast" role="status">
      <span>{secretToast}</span>
      <div>
        <button className="unlock-toast-btn" onClick={() => { setSecretToast(''); setPortalOpen(true); }}>{t('查看傳送門')}</button>
        <button className="unlock-toast-close" onClick={() => setSecretToast('')} aria-label={t('關閉通知')}>×</button>
      </div>
    </div>}

    {devNotice && <div className="unlock-toast dev-unlock-toast" role="status" aria-live="polite">
      <span><GameIcon name="key" size={15} /> {devNotice}</span>
      <div>
        {devSnapshotAvailable && <button className="unlock-toast-btn" onClick={handleRestoreDevSnapshot}>{t('一鍵恢復一般存檔')}</button>}
        <button className="unlock-toast-close" onClick={() => setDevNotice('')} aria-label={t('關閉通知')}>×</button>
      </div>
    </div>}

    {installHintOpen && <div className="daily-modal-backdrop" role="presentation" onClick={() => setInstallHintOpen(false)}>
      <section className="portal-modal panel pwa-guide" role="dialog" aria-modal="true" aria-labelledby="pwa-guide-title" onClick={(event) => event.stopPropagation()}>
        <button className="daily-modal-close" onClick={() => setInstallHintOpen(false)} aria-label={t('關閉')}>×</button>
        <p className="eyebrow">ADD TO HOME SCREEN</p>
        <h2 id="pwa-guide-title" className="inline-flex items-center gap-2"><GameIcon name="phone" size={20} />{t('把太陽島加到主畫面')}</h2>
        <p className="section-hint">{t('加到主畫面後會以全螢幕 App 方式開啟，載入更快，也比較不容易被 iOS 回收 3D 記憶體。')}</p>
        <ol className="pwa-guide-steps">
          <li><b>1</b><span>在 Safari 底部點「分享」<GameIcon name="upload" size={13} /></span></li>
          <li><b>2</b><span>在選單往下找到「加入主畫面」<GameIcon name="arrowRight" size={13} /></span></li>
          <li><b>3</b><span>確認名稱後點「新增」，之後從主畫面圖示開啟</span></li>
        </ol>
        <button type="button" className="pwa-guide-done" onClick={() => setInstallHintOpen(false)}>{t('知道了')}</button>
      </section>
    </div>}

    {devCodeOpen && <div className="daily-modal-backdrop" role="presentation" onClick={() => setDevCodeOpen(false)}>
      <section className="daily-modal panel dev-code-modal" role="dialog" aria-modal="true" aria-labelledby="dev-code-title" onClick={(event) => event.stopPropagation()}>
        <button className="daily-modal-close" onClick={() => setDevCodeOpen(false)} aria-label={t('關閉')}>×</button>
        <p className="eyebrow">ADMIN / DEVELOPER</p>
        <h2 id="dev-code-title" className="inline-flex items-center gap-2"><GameIcon name="key" size={20} />{t('站長全解鎖密技')}</h2>
        <p className="section-hint">{t('輸入站長碼以解鎖開發測試內容。')}</p>
        <div className="dev-code-form">
          <input
            value={devCodeInput}
            onChange={(event) => setDevCodeInput(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') applyDevCode(); }}
            placeholder="ADMIN CODE"
            aria-label={t('站長密技碼')}
            autoFocus
          />
          <button type="button" onClick={applyDevCode}><GameIcon name="key" size={14} />{t('確認解鎖')}</button>
        </div>
        {devSnapshotAvailable && <button type="button" className="dev-code-restore" onClick={() => { handleRestoreDevSnapshot(); setDevCodeOpen(false); }}>{t('一鍵恢復一般存檔')}</button>}
        <p className="section-hint">{t('測試模式可直接清除存檔重置，或使用上方按鈕回到解鎖前的存檔。')}</p>
      </section>
    </div>}

    <ChangelogModal open={changelogOpen} onClose={() => setChangelogOpen(false)} />

    <OnboardingModal
      open={onboardingOpen && worldReady}
      mode={onboardingMode}
      onClose={closeOnboarding}
      onComplete={completeOnboarding}
    />

    <CharacterCustomizerModal
      open={customizerOpen}
      onClose={() => setCustomizerOpen(false)}
      progress={progress}
      appearance={appearance}
      unlockedSet={unlockedSet}
      onAppearanceChange={setAppearance}
      exportSaveCode={exportSaveCode}
      importProgress={importProgress}
      onDevAllUnlock={handleDevAllUnlock}
      onLoveUnlock={handleLoveUnlock}
      devSnapshotAvailable={devSnapshotAvailable}
      onRestoreDevSnapshot={handleRestoreDevSnapshot}
      okinawaUnlocked={okinawa.state.unlockedSouvenirIds}
      equippedHandProp={okinawa.state.equippedHandProp}
      onEquipHandProp={okinawa.equipHandProp}
    />

    <ShopModal
      shop={shop}
      coins={progress.coins}
      unlockedSet={unlockedSet}
      purchasedSouvenirIds={progress.purchasedSouvenirIds ?? []}
      onClose={() => setShopIslandId(null)}
      onBuyCosmetic={purchaseCosmetic}
      onBuySouvenir={purchaseSouvenir}
      onEquip={equipShopCosmetic}
    />

    <KnowledgeShopModal open={knowledgeShopOpen} onClose={() => setKnowledgeShopOpen(false)} />

    {walkShrineModal === 'omamori' && <OmamoriShopModal
      coins={progress.coins}
      ownedIds={progress.purchasedOmamoriIds}
      ritualCompleted={culture.visitedShrineIds.length > 0}
      onClose={() => setWalkShrineModal(null)}
      onPurchase={purchaseOmamori}
      onOpenGoshuin={() => {
        setWalkShrineModal(null);
        router.push('/island/shrine-goshuin');
      }}
    />}

    {walkShrineModal === 'ema' && <EmaWishModal
      wishes={progress.emaWishes}
      initialWishId={walkEmaViewId}
      onClose={() => {
        setWalkShrineModal(null);
        setWalkEmaViewId(null);
      }}
      onSubmit={addEmaWish}
    />}

    {walkShrineModal === 'omikuji' && <OmikujiModal
      coins={progress.coins}
      canFreeDraw={omikujiCanFreeDraw}
      ties={progress.omikujiTies}
      onClose={() => setWalkShrineModal(null)}
      onDraw={handleOmikujiDraw}
      onTie={addOmikujiTie}
    />}
  </main>;
}
