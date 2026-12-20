'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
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
import CharacterModel from './CharacterModel';
import CosmeticThumbnail from './CosmeticThumbnail';
import SouvenirCollectionModal from '../shop/SouvenirCollectionModal';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { canvasDpr, canvasGl } from '../../utils/canvasQuality';

function CameraLook() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.8, 0);
  }, [camera]);
  return null;
}

function Turntable({
  spin,
  dragging,
  children,
}: {
  spin: React.MutableRefObject<{ current: number; target: number; idle: number }>;
  dragging: React.MutableRefObject<boolean>;
  children: React.ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!dragging.current) {
      spin.current.idle += delta;
      if (spin.current.idle > 2.2) spin.current.target += delta * 0.42;
    }
    spin.current.current = THREE.MathUtils.damp(spin.current.current, spin.current.target, 7, delta);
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
      {locked && <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white/90 text-[11px] shadow-sm">🔒</span>}
    </span>
    <span className="line-clamp-2 w-full text-center text-[11px] font-bold leading-tight">{label}</span>
    {locked && hint && <span className="line-clamp-2 w-full text-center text-[9px] font-medium leading-tight text-stone-500">{hint}</span>}
  </button>;
}

/** 引用 eyes-sheet.svg 的單眼列，左右鏡像成完整雙眼預覽：object-contain 等比縮放至容器 80% 寬。 */
function EyeStyleThumb({ index }: { index: number }) {
  const row = Math.max(0, Math.min(3, index));
  const rowViewBox = `0 ${row * 225} 300 225`;
  return <svg
    viewBox="0 0 600 225"
    preserveAspectRatio="xMidYMid meet"
    className="mx-auto block h-full w-4/5 object-contain"
    aria-hidden="true"
  >
    <svg x="0" y="0" width="300" height="225" viewBox={rowViewBox} preserveAspectRatio="none">
      <image href="/images/avatar/face/eyes-sheet.svg" x="0" y="0" width="300" height="900" />
    </svg>
    <g transform="translate(600 0) scale(-1 1)">
      <svg x="0" y="0" width="300" height="225" viewBox={rowViewBox} preserveAspectRatio="none">
        <image href="/images/avatar/face/eyes-sheet.svg" x="0" y="0" width="300" height="900" />
      </svg>
    </g>
  </svg>;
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

function PreviewStage({ appearance, celebrate, mobile }: { appearance: CharacterAppearance; celebrate: number; mobile: boolean }) {
  const spin = useRef({ current: 0, target: 0, idle: 0 });
  const dragging = useRef(false);
  const lastX = useRef(0);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    spin.current.idle = 0;
    lastX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const delta = event.clientX - lastX.current;
    lastX.current = event.clientX;
    spin.current.target += delta * 0.014;
  };
  const stop = (event: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    spin.current.idle = 0;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return <div
    className="character-stage"
    role="img"
    aria-label="360 度角色換裝預覽台"
    onPointerDown={onPointerDown}
    onPointerMove={onPointerMove}
    onPointerUp={stop}
    onPointerCancel={stop}
    onPointerLeave={stop}
  >
    <Canvas shadows="percentage" dpr={canvasDpr(mobile)} camera={{ position: [0, 1.15, 3.2], fov: 36 }} gl={canvasGl(mobile)}>
      <CameraLook />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={['#fff4e0', '#7f9479', 0.8]} />
      <directionalLight castShadow position={[2.4, 3.8, 2.6]} intensity={2.3} shadow-mapSize-width={512} shadow-mapSize-height={512} />
      <directionalLight position={[-2.6, 1.8, -2.2]} intensity={0.55} color="#ffd9b0" />
      <directionalLight position={[-1.2, 0.6, 2.4]} intensity={0.3} color="#e8f4ff" />
      <Turntable spin={spin} dragging={dragging}>
        <group position={[0, 0.02, 0]}>
          <CharacterModel appearance={appearance} celebrate={celebrate} />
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
    <span className="character-stage-hint">↔ 拖曳環繞展示台，小人會自動面向鏡頭</span>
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
}

export default function CharacterCustomizerModal({
  open,
  onClose,
  progress,
  appearance,
  unlockedSet,
  onAppearanceChange,
  exportSaveCode,
  importProgress,
}: CharacterCustomizerModalProps) {
  const mobile = useMobileViewport();
  const [tab, setTab] = useState<'wardrobe' | 'souvenirs'>('wardrobe');
  const [wardrobeTab, setWardrobeTab] = useState<'hair' | 'face' | 'headwear' | 'outfit' | 'pet'>('hair');
  const [celebrate, setCelebrate] = useState(0);
  const [saveInput, setSaveInput] = useState('');
  const [saveNotice, setSaveNotice] = useState('');
  const unlockedIds = useMemo(
    () => new Set([...unlockedSet, ...progress.unlockedCosmetics]),
    [unlockedSet, progress.unlockedCosmetics],
  );

  useEffect(() => {
    if (!open) return;
    setTab('wardrobe');
    setWardrobeTab('hair');
    setSaveNotice('');
  }, [open]);

  if (!open) return null;

  const update = (next: CharacterAppearance) => {
    onAppearanceChange({ ...next, shirtColor: shirtColorForOutfit(next.outfit) });
    setCelebrate((value) => value + 1);
  };

  const headwearItems = COSMETIC_ITEMS.filter((item) => item.category === 'headwear');
  const outfitItems = COSMETIC_ITEMS.filter((item) => item.category === 'outfit');
  const petItems = COSMETIC_ITEMS.filter((item) => item.category === 'pet');
  const purchasedSouvenirs = progress.purchasedSouvenirIds ?? [];
  const hairColorHex = HAIR_COLOR_OPTIONS.find((item) => item.value === appearance.hairColor)?.hex ?? '#6b4226';

  const copySaveCode = async () => {
    try {
      await navigator.clipboard.writeText(exportSaveCode());
      setSaveNotice('✅ 已複製存檔代碼到剪貼簿！');
    } catch {
      setSaveInput(exportSaveCode());
      setSaveNotice('📋 已將存檔代碼顯示在下方欄位，請手動全選複製。');
    }
  };

  const applySaveCode = () => {
    if (!saveInput.trim()) return;
    try {
      importProgress(saveInput);
      setSaveNotice('🎉 存檔代碼匯入成功！進度、名產與裝扮已還原。');
      setSaveInput('');
    } catch {
      setSaveNotice('❌ 存檔代碼格式無效，請確認完整貼上。');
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
    { id: 'hair' as const, icon: '💇', label: '髮型與髮色' },
    { id: 'face' as const, icon: '😊', label: '五官臉型' },
    { id: 'headwear' as const, icon: '👒', label: '頭飾' },
    { id: 'outfit' as const, icon: '👘', label: '服裝' },
    { id: 'pet' as const, icon: '🐾', label: '小跟班' },
  ];

  return <div className="daily-modal-backdrop customizer-backdrop" role="presentation" onClick={onClose}>
    <section className="customizer-modal customizer-shell panel" role="dialog" aria-modal="true" aria-labelledby="customizer-title" onClick={(event) => event.stopPropagation()}>
      <button className="daily-modal-close" onClick={onClose} aria-label="關閉">×</button>

      <div className="customizer-landscape-grid">
        <div className="customizer-stage-column">
          <header className="shrink-0 pr-9">
            <p className="eyebrow">ADVENTURER STUDIO · 免登入自動存檔</p>
            <h2 id="customizer-title" className="!mb-1">👕 裝扮小人與收藏櫃</h2>
          </header>

          <div className="customizer-stage-wrap">
            <PreviewStage appearance={appearance} celebrate={celebrate} mobile={mobile} />
          </div>
        </div>

        <div className="customizer-panel-column">
        <div className="customizer-meta">
          <span>🪙 {progress.coins} 金幣</span>
          <span>👗 已解鎖 {progress.unlockedCosmetics.length} / {COSMETIC_ITEMS.length} 件</span>
          <span>🎁 名產 {purchasedSouvenirs.length} / {islandShops.length}</span>
        </div>

        <div className="customizer-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'wardrobe'} className={`customizer-tab ${tab === 'wardrobe' ? 'active' : ''}`} onClick={() => setTab('wardrobe')}>🎒 衣櫃與配件</button>
          <button type="button" role="tab" aria-selected={tab === 'souvenirs'} className={`customizer-tab ${tab === 'souvenirs' ? 'active' : ''}`} onClick={() => setTab('souvenirs')}>🎁 和風伴手禮圖鑑冊（{purchasedSouvenirs.length} / {islandShops.length}）</button>
        </div>

        {tab === 'wardrobe' && <div className="customizer-category-tabs" role="tablist" aria-label="換裝分類">
          {wardrobeTabs.map((item) => <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={wardrobeTab === item.id}
            className={`customizer-category-tab ${wardrobeTab === item.id ? 'active' : ''}`}
            onClick={() => setWardrobeTab(item.id)}
          >
            <span aria-hidden="true">{item.icon}</span>{item.label}
          </button>)}
        </div>}

        <div className="customizer-scroll min-h-0 flex-1 overflow-y-auto pr-0.5">
          {tab === 'wardrobe' ? <div role="tabpanel">
            {wardrobeTab === 'hair' && <div>
              <div className="customizer-option-row flex overflow-x-auto gap-3 pb-2 snap-x">
                {HAIRSTYLE_OPTIONS.map((item) => {
                  const unlocked = !item.taskLimited || unlockedIds.has(hairUnlockId(item.value));
                  return <CosmeticCard
                    key={item.value}
                    selected={appearance.hairStyle === item.value}
                    locked={!unlocked}
                    label={item.label}
                    hint={item.unlockHint}
                    thumbnail={<CosmeticThumbnail kind="hair" value={item.value} hairColor={hairColorHex} />}
                    onClick={() => unlocked && isHairstyleValue(item.value) && update({ ...appearance, hairStyle: item.value })}
                  />;
                })}
              </div>
              <p className="mt-1 text-[11px] font-medium text-stone-500">8 款基礎髮型自由搭配；4 款任務限定髮型完成任務並寫入存檔後解鎖。</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-stone-600">髮色</span>
                {HAIR_COLOR_OPTIONS.map((item) => <button
                  key={item.value}
                  type="button"
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${appearance.hairColor === item.value ? 'border-amber-500 bg-amber-50 text-amber-800' : 'border-stone-300 bg-white/70 text-stone-600'}`}
                  onClick={() => isHairColorValue(item.value) && update({ ...appearance, hairColor: item.value })}
                >
                  <span className="h-4 w-4 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.18)]" style={{ background: item.hex }} />{item.label}
                </button>)}
              </div>
            </div>}

            {wardrobeTab === 'face' && <div className="pb-3">
              <p className="mb-2 text-xs font-bold text-stone-600">膚色</p>
              <div className="flex flex-wrap items-center gap-2">
                {SKIN_TONE_OPTIONS.map((item) => <button
                  key={item.value}
                  type="button"
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${appearance.skinTone === item.value ? 'border-amber-500 bg-amber-50 text-amber-800' : 'border-stone-300 bg-white/70 text-stone-600'}`}
                  aria-pressed={appearance.skinTone === item.value}
                  onClick={() => update({ ...appearance, skinTone: item.value })}
                >
                  <span className="h-4 w-4 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.18)]" style={{ background: item.hex }} />{item.label}
                </button>)}
              </div>

              <p className="mt-3 mb-2 text-xs font-bold text-stone-600">眼型（4 款鏡像動漫眼）</p>
              <div className="customizer-option-row flex overflow-x-auto gap-3 pb-2 snap-x" role="group" aria-label="眼型選擇">
                {EYE_STYLE_OPTIONS.map((item) => <CosmeticCard
                  key={item.value}
                  wide
                  selected={appearance.eyeStyle === item.value}
                  label={item.label}
                  thumbnail={<EyeStyleThumb index={item.value - 1} />}
                  onClick={() => update({ ...appearance, eyeStyle: item.value })}
                />)}
              </div>

              <p className="mt-3 mb-2 text-xs font-bold text-stone-600">嘴型（4 款簡潔日系線條）</p>
              <div className="customizer-option-row flex overflow-x-auto gap-3 pb-2 snap-x" role="group" aria-label="嘴型選擇">
                {MOUTH_STYLE_OPTIONS.map((item) => <CosmeticCard
                  key={item.value}
                  selected={appearance.mouthStyle === item.value}
                  label={item.label}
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
                  label={item.label}
                  hint={item.unlockHint}
                  eventLimited={item.eventLimited}
                  thumbnail={<CosmeticThumbnail kind="headwear" value={item.value} />}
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
                  label={item.label}
                  hint={item.unlockHint}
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
                  label={item.label}
                  hint={item.unlockHint}
                  eventLimited={item.eventLimited}
                  thumbnail={<CosmeticThumbnail kind="pet" value={item.value} />}
                  onClick={() => unlocked && isPetValue(item.value) && update({ ...appearance, pet: item.value })}
                />;
              })}
            </div>}
          </div> : <SouvenirCollectionModal purchasedIds={purchasedSouvenirs} />}

        <details className="savecode-box customizer-savecode">
          <summary>💾 存檔代碼 / 匯入</summary>
          <div className="savecode-actions mt-2">
            <button type="button" className="tag" onClick={copySaveCode}>📋 複製存檔代碼</button>
            <input value={saveInput} onChange={(event) => setSaveInput(event.target.value)} placeholder="貼上 JLI1-... 存檔代碼還原進度" aria-label="存檔代碼" />
            <button type="button" className="tag" onClick={applySaveCode}>📥 匯入</button>
          </div>
          {saveNotice && <p className="savecode-notice">{saveNotice}</p>}
        </details>
      </div>

          <div className="customizer-footer shrink-0">
            <button type="button" className="random-outfit-button" onClick={randomOutfit}>🎲 隨機搭配（已解鎖）</button>
            <button type="button" className="customizer-done-button" onClick={onClose}>完成</button>
          </div>
        </div>
      </div>
    </section>
  </div>;
}
