'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { HandPropIcon, type HandPropIconId } from '../svg/HandPropIcons';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import type { CharacterAppearance, CharacterMouthStyle, UserProgress } from '../../types';
import {
  BASE_HAIRSTYLE_OPTIONS,
  COSMETIC_ITEMS,
  EYE_COLOR_OPTIONS,
  EYE_STYLE_OPTIONS,
  HAIRSTYLE_OPTIONS,
  HAIR_COLOR_OPTIONS,
  MOUTH_STYLE_OPTIONS,
  SKIN_TONE_OPTIONS,
  hairUnlockId,
  isHairColorValue,
  isHairstyleValue,
  isHeadwearValue,
  isOutfitValue,
  isPetValue,
  shirtColorForOutfit,
} from '../../data/cosmetics';
import { islandShops } from '../../data/islandShops';
import { OKINAWA_PASSPORT_CARDS, OKINAWA_SOUVENIRS, type OkinawaHandPropId } from '../../data/okinawa';
import CharacterModel from './CharacterModel';
import KeepsakeAccessoryTab from './KeepsakeAccessoryTab';
import { useLoveKeepsakes } from '../../features/love/hooks/useLoveKeepsakes';
import type { LoveNpcId } from '../../features/love/types';
import CosmeticThumbnail from './CosmeticThumbnail';
import { CompanionPreviewSvg, HairPreviewSvg, HeadwearPreviewSvg } from '../avatar/AvatarUiIcons';
import { AppleCandyHairpinPreview } from './CanalYataiArt';
import SouvenirCollectionModal from '../shop/SouvenirCollectionModal';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { usePageHidden } from '../../hooks/usePageVisibility';
import { canvasDpr, canvasGl } from '../../utils/canvasQuality';
import { SceneResourceCleanup, guardWebGLContext } from '../../utils/threeResources';
import { GameIcon } from '../ui/GameIcons';
import { useI18n } from '../../i18n';

/** 展示台背景調色：base 為主要底色，glow／rim 疊出柔和光暈與邊緣。 */
const STAGE_THEMES = [
  {
    id: 'warm',
    label: '暖米杏色',
    base: '#efe7d6',
    glow: '#fdf7e8',
    rim: '#dccbb2',
    scene: '#efe7d6',
    fog: '#f7f0e2',
  },
  {
    id: 'sakura',
    label: '櫻花粉霧',
    base: '#fce7f3',
    glow: '#fff5fa',
    rim: '#f3c9dd',
    scene: '#fce7f3',
    fog: '#fdeff6',
  },
  {
    id: 'matcha',
    label: '抹茶新綠',
    base: '#dcfce7',
    glow: '#f2fff7',
    rim: '#bfeccd',
    scene: '#dcfce7',
    fog: '#eafbf0',
  },
  {
    id: 'sky',
    label: '晴空水藍',
    base: '#e0f2fe',
    glow: '#f4fbff',
    rim: '#bfe3f7',
    scene: '#e0f2fe',
    fog: '#eff9ff',
  },
] as const;

type StageThemeId = (typeof STAGE_THEMES)[number]['id'];

const STAGE_THEME_STORAGE_KEY = 'jli-customizer-stage-theme';

function isStageThemeId(value: string | null): value is StageThemeId {
  return STAGE_THEMES.some((theme) => theme.id === value);
}

function readStageTheme(): StageThemeId {
  try {
    const saved = window.localStorage.getItem(STAGE_THEME_STORAGE_KEY);
    return isStageThemeId(saved) ? saved : 'warm';
  } catch {
    return 'warm';
  }
}

function CameraLook() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.8, 0);
  }, [camera]);
  return null;
}

function Turntable({
  spin,
  children,
}: {
  spin: React.MutableRefObject<{ current: number; target: number }>;
  children: React.ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    // 完全交由玩家拖曳控制；不自動回正或自轉，阻尼拉高讓手機觸控更跟手。
    spin.current.current = THREE.MathUtils.damp(spin.current.current, spin.current.target, 14, delta);
    if (group.current) group.current.rotation.y = spin.current.current;
  });
  return <group ref={group}>{children}</group>;
}

function CosmeticCard({
  selected,
  locked,
  label,
  hint,
  thumbnail,
  onClick,
  eventLimited,
  wide,
}: {
  selected: boolean;
  locked?: boolean;
  label: string;
  hint?: string;
  thumbnail: React.ReactNode;
  onClick: () => void;
  eventLimited?: boolean;
  wide?: boolean;
}) {
  return <button
    type="button"
    disabled={locked}
    title={hint}
    data-event-limited={eventLimited ? 'true' : undefined}
    onClick={onClick}
    className={`cosmetic-card ${wide ? 'w-[7.5rem]' : 'w-28'} shrink-0 snap-start ${selected ? 'selected' : ''} ${locked ? 'locked' : ''}`}
  >
    <span className="cosmetic-card-thumb relative block h-16 w-full overflow-hidden rounded-xl">
      {thumbnail}
      {locked && <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white/90 shadow-sm"><GameIcon name="lock" size={12} /></span>}
    </span>
    <span className="line-clamp-2 w-full text-center text-[11px] font-bold leading-tight">{label}</span>
    {locked && hint && <span className="line-clamp-2 w-full text-center text-[9px] font-medium leading-tight text-stone-500">{hint}</span>}
  </button>;
}

/** 動森風無眼白大眼：左右對稱的雙眼＋眉型預覽，對應 ChibiHeadAndHair 的 eyeStyle 1～4。 */
function EyeStyleThumb({ index }: { index: number }) {
  const style = Math.max(1, Math.min(4, index + 1));
  const gradientId = `eye-preview-gradient-${style}`;
  const gradient = style === 3
    ? ['#5a7fc0', '#2f4b7c', '#16253f']
    : style === 4
      ? ['#f0b85a', '#c98a2e', '#5f3510']
      : ['#a8703f', '#6b4423', '#3a2112'];

  return <svg viewBox="0 0 200 112" className="mx-auto block h-full w-full" aria-hidden="true">
    <defs>
      <radialGradient id={gradientId} cx="36%" cy="28%" r="80%">
        <stop offset="0%" stopColor={gradient[0]} />
        <stop offset="62%" stopColor={gradient[1]} />
        <stop offset="100%" stopColor={gradient[2]} />
      </radialGradient>
    </defs>
    <g transform="translate(58 64)">
      <EyePreviewShape style={style} gradientId={gradientId} />
    </g>
    <g transform="translate(142 64) scale(-1 1)">
      <EyePreviewShape style={style} gradientId={gradientId} />
    </g>
  </svg>;
}

function EyePreviewShape({ style, gradientId }: { style: number; gradientId: string }) {
  const fill = `url(#${gradientId})`;
  return <>
    {style === 1 && <>
      <ellipse cx="0" cy="-1" rx="20" ry="22" fill={fill} stroke="#4a3525" strokeWidth="2.4" />
      <circle cx="-7" cy="-9" r="6.5" fill="#ffffff" opacity="0.95" />
      <path d="M-24,-29 Q-6,-38 20,-33" fill="none" stroke="#4a3525" strokeWidth="4.4" strokeLinecap="round" />
    </>}

    {style === 2 && <>
      <ellipse cx="0" cy="-2" rx="22" ry="23" fill={fill} stroke="#4a3525" strokeWidth="2.2" />
      <circle cx="-8" cy="-10" r="8" fill="#ffffff" opacity="0.96" />
      <circle cx="7" cy="6" r="3.6" fill="#ffffff" opacity="0.88" />
      <path d="M-22,-21 l-6,-7 M20,-20 l6,-7" fill="none" stroke="#4a3525" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M-23,-33 Q0,-43 23,-33" fill="none" stroke="#4a3525" strokeWidth="4.2" strokeLinecap="round" />
    </>}

    {style === 3 && <>
      <path d="M-24,-4 A24,24 0 0 0 24,-4 Z" fill={fill} stroke="#4a3525" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M-27,-5 H27" fill="none" stroke="#1c2c4a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="-8" cy="1" r="4.8" fill="#ffffff" opacity="0.92" />
      <path d="M-26,-38 L24,-30" fill="none" stroke="#4a3525" strokeWidth="4.6" strokeLinecap="round" />
    </>}

    {style === 4 && <>
      <path d="M-26,-8 Q-6,-20 22,0 Q4,16 -14,10 Q-24,6 -26,-8 Z" fill={fill} stroke="#4a3525" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M-35,-16 L-28,-9 Q-2,-23 24,-1" fill="none" stroke="#4a3525" strokeWidth="3.8" strokeLinecap="round" />
      <circle cx="-10" cy="-6" r="4.4" fill="#ffffff" opacity="0.9" />
      <path d="M-27,-31 L-2,-40 L24,-33" fill="none" stroke="#4a3525" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    </>}
  </>;
}

/** 四款日系線條嘴型預覽，與 ChibiHeadAndHair 的 mouthStyle 一一對應。 */
function MouthStyleThumb({ style }: { style: CharacterMouthStyle }) {
  return <span className="flex h-full w-full items-center justify-center" aria-hidden="true">
    <svg viewBox="0 0 32 32" className="h-9 w-9">
      <g fill="none" stroke="#5b4636" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {style === 1 && <path d="M8 14 Q16 22 24 14" />}
        {style === 2 && <>
          <path d="M7 14 Q11.5 19.5 16 14" />
          <path d="M16 14 Q20.5 19.5 25 14" />
        </>}
        {style === 3 && <path d="M10 13 Q16 24 22 13 Z" fill="#8a5a48" />}
        {style === 4 && <path d="M9 16 Q16 13 23 16" />}
      </g>
    </svg>
  </span>;
}

function PreviewStage({
  appearance,
  celebrate,
  handProp,
  mobile,
  stageTheme,
  onStageThemeChange,
}: {
  appearance: CharacterAppearance;
  celebrate: number;
  handProp: OkinawaHandPropId | null;
  mobile: boolean;
  stageTheme: (typeof STAGE_THEMES)[number];
  onStageThemeChange: (id: StageThemeId) => void;
}) {
  const { t } = useI18n();
  const pageHidden = usePageHidden();
  const spin = useRef({ current: 0, target: 0 });
  const dragging = useRef(false);
  const lastX = useRef(0);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    lastX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const delta = event.clientX - lastX.current;
    lastX.current = event.clientX;
    // 觸控 rotateSpeed ≈ 1.6：手指滑動的位移直接反映在旋轉角度上。
    spin.current.target += delta * 0.0224;
  };
  const stop = (event: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return <div
    className="character-stage"
    role="img"
    aria-label={t('360 度角色換裝預覽台')}
    style={{ background: `radial-gradient(circle at 50% 22%, ${stageTheme.glow}, ${stageTheme.base} 70%, ${stageTheme.rim})` }}
    onPointerDown={onPointerDown}
    onPointerMove={onPointerMove}
    onPointerUp={stop}
    onPointerCancel={stop}
    onPointerLeave={stop}
  >
    <Canvas shadows="percentage" frameloop={pageHidden ? 'never' : 'always'} dpr={canvasDpr(mobile)} camera={{ position: [0, 1.15, 3.2], fov: 36 }} gl={canvasGl(mobile)} onCreated={guardWebGLContext}>
      <SceneResourceCleanup />
      <CameraLook />
      <color attach="background" args={[stageTheme.scene]} />
      <fog attach="fog" args={[stageTheme.fog, 3.6, 8]} />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={['#fff4e0', '#7f9479', 0.8]} />
      <directionalLight castShadow position={[2.4, 3.8, 2.6]} intensity={2.3} shadow-mapSize-width={512} shadow-mapSize-height={512} />
      <directionalLight position={[-2.6, 1.8, -2.2]} intensity={0.55} color="#ffd9b0" />
      <directionalLight position={[-1.2, 0.6, 2.4]} intensity={0.3} color="#e8f4ff" />
      <Turntable spin={spin}>
        <group position={[0, 0.02, 0]}>
          <CharacterModel appearance={appearance} celebrate={celebrate} handProp={handProp} />
        </group>
      </Turntable>
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.86, 0.9, 0.07, 28]} />
        <meshStandardMaterial color="#8fb87a" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.88, 0.98, 32]} />
        <meshStandardMaterial color="#6f9a5e" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => {
        const angle = (i / 7) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(angle) * 0.66, 0.02, Math.sin(angle) * 0.66]}>
          <coneGeometry args={[0.035, 0.11, 4]} />
          <meshStandardMaterial color={i % 2 ? '#7cae68' : '#a7cf86'} roughness={0.9} />
        </mesh>;
      })}
      <ContactShadows position={[0, 0.005, 0]} opacity={0.35} scale={2.4} blur={2.4} far={1.2} resolution={256} color="#33422c" />
    </Canvas>
    <div className="character-stage-swatches absolute left-2 top-1/2 z-[3] flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-full bg-white/70 px-1 py-2 shadow-[0_2px_8px_#3e363922] backdrop-blur-[3px]" role="group" aria-label={t('展示台背景色調')} onPointerDown={(event) => event.stopPropagation()}>
      {STAGE_THEMES.map((theme) => <button
        key={theme.id}
        type="button"
        title={t('{name}背景', { name: t(theme.label) })}
        aria-label={t('{name}背景', { name: t(theme.label) })}
        aria-pressed={stageTheme.id === theme.id}
        className={`character-stage-swatch h-4 w-4 shrink-0 rounded-full border-2 border-[#4a3525]/30 p-0 transition-transform hover:scale-110 sm:h-[18px] sm:w-[18px] ${stageTheme.id === theme.id ? 'ring-2 ring-[#b8844f] ring-offset-1 ring-offset-white' : ''}`}
        style={{ background: theme.base }}
        onClick={() => onStageThemeChange(theme.id)}
      />)}
    </div>
    <span className="character-stage-hint">{t('↔ 拖曳自由旋轉 360°，手機觸控更跟手')}</span>
  </div>;
}

export interface CharacterCustomizerModalProps {
  open: boolean;
  onClose: () => void;
  progress: UserProgress;
  appearance: CharacterAppearance;
  unlockedSet: Set<string>;
  onAppearanceChange: (appearance: CharacterAppearance) => void;
  exportSaveCode: () => string;
  importProgress: (value: string) => void;
  onDevAllUnlock?: () => void;
  devSnapshotAvailable?: boolean;
  onRestoreDevSnapshot?: () => void;
  /** 沖繩旅行島解鎖的 3D 手持物（獨立存檔，不寫進 jli-progress）。 */
  okinawaUnlocked?: string[];
  equippedHandProp?: OkinawaHandPropId | '';
  onEquipHandProp?: (handProp: OkinawaHandPropId | '') => void;
  /** 戀愛心動島定情信物（存於外觀存檔，舊存檔無此欄位時視為 null）。 */
  equippedKeepsake?: LoveNpcId | null;
  onEquipKeepsake?: (keepsakeId: LoveNpcId | null) => void;
}

const DEV_ALL_UNLOCK_CODES = new Set(['POKA-DEV-ALL', 'SUNNY2026']);

export default function CharacterCustomizerModal({
  open,
  onClose,
  progress,
  appearance,
  unlockedSet,
  onAppearanceChange,
  exportSaveCode,
  importProgress,
  onDevAllUnlock,
  devSnapshotAvailable = false,
  onRestoreDevSnapshot,
  okinawaUnlocked = [],
  equippedHandProp = '',
  onEquipHandProp,
  equippedKeepsake = null,
  onEquipKeepsake,
}: CharacterCustomizerModalProps) {
  const { t } = useI18n();
  const mobile = useMobileViewport();
  const keepsakes = useLoveKeepsakes();
  const [tab, setTab] = useState<'wardrobe' | 'souvenirs'>('wardrobe');
  const [wardrobeTab, setWardrobeTab] = useState<'hair' | 'face' | 'headwear' | 'outfit' | 'pet' | 'handprop' | 'accessory'>('hair');
  const [celebrate, setCelebrate] = useState(0);
  const [stageThemeId, setStageThemeId] = useState<StageThemeId>('warm');
  const [saveInput, setSaveInput] = useState('');
  const [saveNotice, setSaveNotice] = useState('');
  const unlockedIds = useMemo(
    () => new Set([...unlockedSet, ...progress.unlockedCosmetics]),
    [unlockedSet, progress.unlockedCosmetics],
  );
  const purchasedSouvenirs = progress.purchasedSouvenirIds ?? [];
  const okinawaSvgIds = useMemo(
    () => [
      ...OKINAWA_SOUVENIRS.filter((souvenir) => souvenir.kind === 'svg').map((souvenir) => souvenir.id),
      ...OKINAWA_PASSPORT_CARDS.map((card) => card.id),
    ],
    [],
  );
  const souvenirOwned = purchasedSouvenirs.length + okinawaUnlocked.filter((id) => okinawaSvgIds.some((svgId) => svgId === id)).length;
  const souvenirTotal = islandShops.length + okinawaSvgIds.length;

  useEffect(() => {
    setStageThemeId(readStageTheme());
  }, []);

  useEffect(() => {
    if (!open) return;
    setTab('wardrobe');
    setWardrobeTab('hair');
    setSaveNotice('');
  }, [open]);

  if (!open) return null;

  const stageTheme = STAGE_THEMES.find((theme) => theme.id === stageThemeId) ?? STAGE_THEMES[0];

  const chooseStageTheme = (id: StageThemeId) => {
    setStageThemeId(id);
    try {
      window.localStorage.setItem(STAGE_THEME_STORAGE_KEY, id);
    } catch {
      // 私密瀏覽模式可能停用 localStorage，色票仍可在本次瀏覽中切換。
    }
  };

  const update = (next: CharacterAppearance) => {
    onAppearanceChange({ ...next, shirtColor: shirtColorForOutfit(next.outfit) });
    setCelebrate((value) => value + 1);
  };

  const headwearItems = COSMETIC_ITEMS.filter((item) => item.category === 'headwear');
  const outfitItems = COSMETIC_ITEMS.filter((item) => item.category === 'outfit');
  const petItems = COSMETIC_ITEMS.filter((item) => item.category === 'pet');
  const hairColorHex = HAIR_COLOR_OPTIONS.find((item) => item.value === appearance.hairColor)?.hex ?? '#6b4226';

  const copySaveCode = async () => {
    try {
      await navigator.clipboard.writeText(exportSaveCode());
      setSaveNotice(t('已複製存檔代碼到剪貼簿！'));
    } catch {
      setSaveInput(exportSaveCode());
      setSaveNotice(t('已將存檔代碼顯示在下方欄位，請手動全選複製。'));
    }
  };

  const applySaveCode = () => {
    const value = saveInput.trim();
    if (!value) return;
    if (DEV_ALL_UNLOCK_CODES.has(value.toUpperCase())) {
      if (!onDevAllUnlock) {
        setSaveNotice(t('此裝置未啟用站長密技。'));
        return;
      }
      onDevAllUnlock();
      setSaveNotice(t('站長測試模式：全道具已解鎖（42 件外觀、圖鑑、御朱印、99999 金幣）。'));
      setSaveInput('');
      return;
    }
    try {
      importProgress(value);
      setSaveNotice(t('存檔代碼匯入成功！進度、名產與裝扮已還原。'));
      setSaveInput('');
    } catch {
      setSaveNotice(t('存檔代碼格式無效，請確認完整貼上。'));
    }
  };

  const randomOutfit = () => {
    const pick = <T,>(items: T[]): T | undefined => items[Math.floor(Math.random() * items.length)];
    const heads = headwearItems.filter((item) => unlockedIds.has(item.id));
    const outfits = outfitItems.filter((item) => unlockedIds.has(item.id));
    const pets = petItems.filter((item) => unlockedIds.has(item.id));
    const head = pick(heads)?.value ?? 'none';
    const outfit = pick(outfits)?.value ?? 'indigo-haori';
    const pet = pick(pets)?.value ?? 'rabbit';
    const hair = pick(BASE_HAIRSTYLE_OPTIONS)?.value ?? 'short';
    const hairColor = pick(HAIR_COLOR_OPTIONS)?.value ?? 'chestnut';
    const skin = pick(SKIN_TONE_OPTIONS)?.value ?? 'warm';
    const eyes = pick(EYE_STYLE_OPTIONS)?.value ?? 1;
    const mouth = pick(MOUTH_STYLE_OPTIONS)?.value ?? 1;
    const eyeColor = pick(EYE_COLOR_OPTIONS)?.value ?? 'deep-brown';
    update({
      ...appearance,
      headwear: isHeadwearValue(head) ? head : 'none',
      hairStyle: isHairstyleValue(hair) ? hair : 'short',
      hairColor: isHairColorValue(hairColor) ? hairColor : 'chestnut',
      outfit: isOutfitValue(outfit) ? outfit : 'indigo-haori',
      pet: isPetValue(pet) ? pet : 'rabbit',
      skinTone: skin,
      eyeStyle: eyes,
      eyebrowStyle: 1,
      mouthStyle: mouth,
      eyeColor,
    });
  };

  const wardrobeTabs = [
    { id: 'hair' as const, icon: 'scissors' as const, label: t('髮型與髮色') },
    { id: 'face' as const, icon: 'face' as const, label: t('五官臉型') },
    { id: 'headwear' as const, icon: 'hat' as const, label: t('頭飾') },
    { id: 'outfit' as const, icon: 'yukata' as const, label: t('服裝') },
    { id: 'pet' as const, icon: 'paw' as const, label: t('小跟班') },
    { id: 'handprop' as const, icon: 'gift' as const, label: t('手持物') },
    { id: 'accessory' as const, icon: 'heart' as const, label: t('✨ 裝飾品'), badge: keepsakes.unlockedKeepsakes.length },
  ];

  return <div className="daily-modal-backdrop customizer-backdrop" role="presentation" onClick={onClose}>
    <section className="customizer-modal customizer-shell panel" role="dialog" aria-modal="true" aria-labelledby="customizer-title" onClick={(event) => event.stopPropagation()}>
      <button className="daily-modal-close" onClick={onClose} aria-label={t('關閉')}>×</button>

      <div className="customizer-landscape-grid">
        <div className="customizer-stage-column">
          <header className="shrink-0 pr-9">
            <p className="eyebrow">{t('ADVENTURER STUDIO · 免登入自動存檔')}</p>
            <h2 id="customizer-title" className="!mb-1 flex items-center gap-2"><GameIcon name="shirt" size={24} />{t('裝扮小人與收藏櫃')}</h2>
          </header>

          <div className="customizer-stage-wrap">
            <PreviewStage
              appearance={appearance}
              celebrate={celebrate}
              handProp={equippedHandProp || null}
              mobile={mobile}
              stageTheme={stageTheme}
              onStageThemeChange={chooseStageTheme}
            />
          </div>
        </div>

        <div className="customizer-panel-column">
        <div className="customizer-meta">
          <span className="inline-flex items-center gap-1"><GameIcon name="coin" size={15} />{progress.coins} {t('金幣')}</span>
          <span className="inline-flex items-center gap-1"><GameIcon name="yukata" size={15} />{t('已解鎖')} {progress.unlockedCosmetics.length} / {COSMETIC_ITEMS.length} {t('件')}</span>
          <span className="inline-flex items-center gap-1"><GameIcon name="gift" size={15} />{t('名產')} {souvenirOwned} / {souvenirTotal}</span>
        </div>

        <div className="customizer-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'wardrobe'} className={`customizer-tab ${tab === 'wardrobe' ? 'active' : ''}`} onClick={() => setTab('wardrobe')}><GameIcon name="bag" size={16} />{t('衣櫃與配件')}</button>
          <button type="button" role="tab" aria-selected={tab === 'souvenirs'} className={`customizer-tab ${tab === 'souvenirs' ? 'active' : ''}`} onClick={() => setTab('souvenirs')}><GameIcon name="gift" size={16} />{t('和風伴手禮圖鑑冊（{owned} / {total}）', { owned: souvenirOwned, total: souvenirTotal })}</button>
        </div>

        {tab === 'wardrobe' && <>
        <div className="customizer-category-tabs" role="tablist" aria-label={t('換裝分類')}>
          {wardrobeTabs.map((item) => <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={wardrobeTab === item.id}
            className={`customizer-category-tab ${wardrobeTab === item.id ? 'active' : ''} ${item.id === 'accessory' ? 'is-keepsake' : ''}`}
            onClick={() => setWardrobeTab(item.id)}
          >
            <GameIcon name={item.icon} size={15} />{t(item.label)}
            {(item.badge ?? 0) > 0 && <span className="customizer-category-badge" aria-label={t('已解鎖 {count} 件定情信物', { count: item.badge ?? 0 })}>{item.badge}</span>}
          </button>)}
        </div>
        <p className="customizer-category-scroll-hint">{t('← 橫向滑動分類列，右側還有「✨ 裝飾品（定情信物）」分頁 →')}</p>
        </>}

        <div className="customizer-scroll min-h-0 flex-1 overflow-y-auto pb-6 pr-0.5">
          {tab === 'wardrobe' ? <div role="tabpanel">
            {wardrobeTab === 'hair' && <div>
              <div className="customizer-option-row flex overflow-x-auto gap-3 pb-2 snap-x">
                {HAIRSTYLE_OPTIONS.map((item) => {
                  const unlocked = !item.taskLimited || unlockedIds.has(hairUnlockId(item.value));
                  return <CosmeticCard
                    key={item.value}
                    selected={appearance.hairStyle === item.value}
                    locked={!unlocked}
                    label={t(item.label)}
                    hint={item.unlockHint ? t(item.unlockHint) : undefined}
                    thumbnail={<HairPreviewSvg hairId={item.value} hairColor={hairColorHex} />}
                    onClick={() => unlocked && isHairstyleValue(item.value) && update({ ...appearance, hairStyle: item.value })}
                  />;
                })}
              </div>
              <p className="mt-1 text-[11px] font-medium text-stone-500">{t('8 款基礎髮型自由搭配；4 款任務限定髮型完成任務並寫入存檔後解鎖。')}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-stone-600">{t('髮色')}</span>
                {HAIR_COLOR_OPTIONS.map((item) => <button
                  key={item.value}
                  type="button"
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${appearance.hairColor === item.value ? 'border-amber-500 bg-amber-50 text-amber-800' : 'border-stone-300 bg-white/70 text-stone-600'}`}
                  onClick={() => isHairColorValue(item.value) && update({ ...appearance, hairColor: item.value })}
                >
                  <span className="h-4 w-4 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.18)]" style={{ background: item.hex }} />{t(item.label)}
                </button>)}
              </div>
            </div>}

            {wardrobeTab === 'face' && <div className="pb-3">
              <p className="mb-2 text-xs font-bold text-stone-600">{t('膚色')}</p>
              <div className="flex flex-wrap items-center gap-2">
                {SKIN_TONE_OPTIONS.map((item) => <button
                  key={item.value}
                  type="button"
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${appearance.skinTone === item.value ? 'border-amber-500 bg-amber-50 text-amber-800' : 'border-stone-300 bg-white/70 text-stone-600'}`}
                  aria-pressed={appearance.skinTone === item.value}
                  onClick={() => update({ ...appearance, skinTone: item.value })}
                >
                  <span className="h-4 w-4 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.18)]" style={{ background: item.hex }} />{t(item.label)}
                </button>)}
              </div>

              <p className="mt-3 mb-2 text-xs font-bold text-stone-600">{t('眼型（4 款鏡像動漫眼）')}</p>
              <div className="customizer-option-row flex overflow-x-auto gap-3 pb-2 snap-x" role="group" aria-label={t('眼型選擇')}>
                {EYE_STYLE_OPTIONS.map((item) => <CosmeticCard
                  key={item.value}
                  wide
                  selected={appearance.eyeStyle === item.value}
                  label={t(item.label)}
                  thumbnail={<EyeStyleThumb index={item.value - 1} />}
                  onClick={() => update({ ...appearance, eyeStyle: item.value })}
                />)}
              </div>

              <p className="mt-3 mb-2 text-xs font-bold text-stone-600">{t('嘴型（4 款簡潔日系線條）')}</p>
              <div className="customizer-option-row flex overflow-x-auto gap-3 pb-2 snap-x" role="group" aria-label={t('嘴型選擇')}>
                {MOUTH_STYLE_OPTIONS.map((item) => <CosmeticCard
                  key={item.value}
                  selected={appearance.mouthStyle === item.value}
                  label={t(item.label)}
                  thumbnail={<MouthStyleThumb style={item.value} />}
                  onClick={() => update({ ...appearance, mouthStyle: item.value })}
                />)}
              </div>
            </div>}

            {wardrobeTab === 'headwear' && <div className="customizer-option-row flex overflow-x-auto gap-3 pb-2 snap-x">
              {headwearItems.map((item) => {
                const unlocked = unlockedIds.has(item.id);
                return <CosmeticCard
                  key={item.id}
                  selected={appearance.headwear === item.value}
                  locked={!unlocked}
                  label={t(item.label)}
                  hint={item.unlockHint ? t(item.unlockHint) : undefined}
                  eventLimited={item.eventLimited}
                  thumbnail={item.id === 'headwear:apple-candy-hairpin'
                    ? <AppleCandyHairpinPreview />
                    : <HeadwearPreviewSvg id={item.id} name={t(item.label)} />}
                  onClick={() => unlocked && isHeadwearValue(item.value) && update({ ...appearance, headwear: item.value })}
                />;
              })}
            </div>}

            {wardrobeTab === 'outfit' && <div className="customizer-option-row flex overflow-x-auto gap-3 pb-2 snap-x">
              {outfitItems.map((item) => {
                const unlocked = unlockedIds.has(item.id);
                return <CosmeticCard
                  key={item.id}
                  selected={appearance.outfit === item.value}
                  locked={!unlocked}
                  label={t(item.label)}
                  hint={item.unlockHint ? t(item.unlockHint) : undefined}
                  eventLimited={item.eventLimited}
                  thumbnail={<CosmeticThumbnail kind="outfit" value={item.value} />}
                  onClick={() => unlocked && isOutfitValue(item.value) && update({ ...appearance, outfit: item.value })}
                />;
              })}
            </div>}

            {wardrobeTab === 'pet' && <div className="customizer-option-row flex overflow-x-auto gap-3 pb-2 snap-x">
              {petItems.map((item) => {
                const unlocked = unlockedIds.has(item.id);
                return <CosmeticCard
                  key={item.id}
                  selected={appearance.pet === item.value}
                  locked={!unlocked}
                  label={t(item.label)}
                  hint={item.unlockHint ? t(item.unlockHint) : undefined}
                  eventLimited={item.eventLimited}
                  thumbnail={<CompanionPreviewSvg id={item.id} name={t(item.label)} />}
                  onClick={() => unlocked && isPetValue(item.value) && update({ ...appearance, pet: item.value })}
                />;
              })}
            </div>}

            {wardrobeTab === 'accessory' && <KeepsakeAccessoryTab
              equippedKeepsake={equippedKeepsake}
              unlockedKeepsakes={keepsakes.unlockedKeepsakes}
              onEquipKeepsake={onEquipKeepsake}
            />}

            {wardrobeTab === 'handprop' && <div className="customizer-option-row customizer-handprop-row flex overflow-x-auto gap-3 pb-2 snap-x">
              {([
                { id: 'none', label: t('空手（卸下）'), hint: t('目前裝備'), level: 0 },
                { id: 'yui_rail', label: 'ゆいレール列車', hint: t('旅行島第 {level} 關獎勵', { level: 2 }), level: 2 },
                { id: 'sanshin', label: t('迷你三線琴'), hint: t('旅行島第 {level} 關獎勵', { level: 3 }), level: 3 },
                { id: 'blue_seal_icecream', label: t('雙球冰淇淋'), hint: t('旅行島第 {level} 關獎勵', { level: 4 }), level: 4 },
                { id: 'shisa_figurine', label: t('Q版石獅子'), hint: t('旅行島第 {level} 關獎勵', { level: 6 }), level: 6 },
              ] as { id: HandPropIconId; label: string; hint: string; level: number }[]).map((item) => {
                const unlocked = item.id === 'none' || okinawaUnlocked.includes(item.id);
                return <CosmeticCard
                  key={item.id}
                  selected={item.id === 'none' ? !equippedHandProp : item.id === equippedHandProp}
                  locked={!unlocked}
                  label={t(item.label)}
                  hint={unlocked ? (item.id === 'none' ? t('目前裝備') : t('已解鎖・點擊裝備')) : item.hint}
                  thumbnail={<HandPropIcon id={item.id} />}
                  onClick={() => {
                    if (!unlocked || !onEquipHandProp) return;
                    onEquipHandProp(item.id === 'none' ? '' : item.id as OkinawaHandPropId);
                  }}
                />;
              })}
            </div>}
          </div> : <SouvenirCollectionModal purchasedIds={purchasedSouvenirs} okinawaUnlocked={okinawaUnlocked} />}

        <details className="savecode-box customizer-savecode">
          <summary className="inline-flex items-center gap-1.5"><GameIcon name="save" size={15} />{t('存檔代碼 / 匯入')}</summary>
          <div className="savecode-actions mt-2">
            <button type="button" className="tag" onClick={copySaveCode}><GameIcon name="copy" size={14} />{t('複製存檔代碼')}</button>
            <input value={saveInput} onChange={(event) => setSaveInput(event.target.value)} placeholder={t('貼上 JLI1-... 存檔代碼還原進度')} aria-label={t('存檔代碼')} />
            <button type="button" className="tag" onClick={applySaveCode}><GameIcon name="download" size={14} />{t('匯入')}</button>
          </div>
          {devSnapshotAvailable && <div className="dev-unlock-row">
            <span>{t('已啟用站長預覽模式')}</span>
            <button type="button" className="tag" onClick={onRestoreDevSnapshot}>{t('一鍵恢復一般模式')}</button>
          </div>}
          {saveNotice && <p className="savecode-notice">{saveNotice}</p>}
        </details>
      </div>

          <div className="customizer-footer shrink-0">
            <button type="button" className="random-outfit-button" onClick={randomOutfit}><GameIcon name="dice" size={15} />{t('隨機搭配（已解鎖）')}</button>
            <button type="button" className="customizer-done-button" onClick={onClose}>{t('完成')}</button>
          </div>
        </div>
      </div>
    </section>
  </div>;
}
