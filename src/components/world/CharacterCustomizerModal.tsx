'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import type { CharacterAppearance, UserProgress } from '../../types';
import {
  COSMETIC_ITEMS,
  HAIRSTYLE_OPTIONS,
  HAIR_COLOR_OPTIONS,
  OUTFIT_ITEMS,
  isHairColorValue,
  isHairstyleValue,
  isHeadwearValue,
  isOutfitValue,
  isPetValue,
  shirtColorForOutfit,
} from '../../data/cosmetics';
import { islandShops } from '../../data/islandShops';
import CharacterModel from './CharacterModel';
import SouvenirCollectionModal from '../shop/SouvenirCollectionModal';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { canvasDpr, canvasGl } from '../../utils/canvasQuality';

function CameraLook() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.72, 0);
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
    <Canvas shadows="percentage" dpr={canvasDpr(mobile)} camera={{ position: [0, 1.05, 2.9], fov: 34 }} gl={canvasGl(mobile)}>
      <CameraLook />
      <ambientLight intensity={1.15} />
      <hemisphereLight args={['#fff6e6', '#9db39a', 1.2]} />
      <directionalLight castShadow position={[2.4, 3.8, 2.6]} intensity={2.1} shadow-mapSize-width={512} shadow-mapSize-height={512} />
      <directionalLight position={[-2.6, 1.8, -2.2]} intensity={0.85} color="#ffd9b0" />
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
    <span className="character-stage-hint">↔ 拖曳小人旋轉 360°，看清楚側面與背部細節</span>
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
    update({
      ...appearance,
      headwear: isHeadwearValue(head) ? head : 'none',
      outfit: isOutfitValue(outfit) ? outfit : 'indigo-haori',
      pet: isPetValue(pet) ? pet : 'rabbit',
    });
  };

  return <div className="daily-modal-backdrop customizer-backdrop" role="presentation" onClick={onClose}>
    <section className="customizer-modal panel" role="dialog" aria-modal="true" aria-labelledby="customizer-title" onClick={(event) => event.stopPropagation()}>
      <button className="daily-modal-close" onClick={onClose} aria-label="關閉">×</button>
      <p className="eyebrow">ADVENTURER STUDIO · 免登入自動存檔</p>
      <h2 id="customizer-title">👕 裝扮小人與收藏櫃</h2>

      <PreviewStage appearance={appearance} celebrate={celebrate} mobile={mobile} />

      <div className="customizer-meta">
        <span>🪙 {progress.coins} 金幣</span>
        <span>👗 已解鎖 {progress.unlockedCosmetics.length} / {COSMETIC_ITEMS.length} 件</span>
        <span>🎁 名產 {purchasedSouvenirs.length} / {islandShops.length}</span>
      </div>

      <div className="customizer-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'wardrobe'} className={`customizer-tab ${tab === 'wardrobe' ? 'active' : ''}`} onClick={() => setTab('wardrobe')}>🎒 衣櫃與配件</button>
        <button type="button" role="tab" aria-selected={tab === 'souvenirs'} className={`customizer-tab ${tab === 'souvenirs' ? 'active' : ''}`} onClick={() => setTab('souvenirs')}>🎁 和風伴手禮圖鑑冊（{purchasedSouvenirs.length} / {islandShops.length}）</button>
      </div>

      {tab === 'wardrobe' ? <>
        <fieldset>
          <legend>髮型（4 種基礎立體髮型）</legend>
          <div className="cosmetic-grid">{HAIRSTYLE_OPTIONS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`cosmetic-chip ${appearance.hairStyle === item.value ? 'selected' : ''}`}
              onClick={() => isHairstyleValue(item.value) && update({ ...appearance, hairStyle: item.value })}
            >
              <span>{item.icon} {item.label}</span>
            </button>
          ))}</div>
        </fieldset>

        <fieldset>
          <legend>髮色</legend>
          <div className="hair-color-row">{HAIR_COLOR_OPTIONS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`hair-color-chip ${appearance.hairColor === item.value ? 'selected' : ''}`}
              onClick={() => isHairColorValue(item.value) && update({ ...appearance, hairColor: item.value })}
            >
              <i style={{ background: item.hex }} />{item.label}
            </button>
          ))}</div>
        </fieldset>

        <fieldset>
          <legend>頭飾（答對題目、制霸島嶼或至各島商店解鎖）</legend>
          <div className="cosmetic-grid">{headwearItems.map((item) => {
            const unlocked = unlockedIds.has(item.id);
            return <button
              key={item.id}
              type="button"
              data-event-limited={item.eventLimited ? 'true' : undefined}
              disabled={!unlocked}
              title={item.unlockHint}
              className={`cosmetic-chip ${appearance.headwear === item.value ? 'selected' : ''} ${unlocked ? '' : 'locked'}`}
              onClick={() => unlocked && isHeadwearValue(item.value) && update({ ...appearance, headwear: item.value })}
            >
              <span>{unlocked ? item.icon : '🔒'} {item.label}</span>
              {!unlocked && <small>{item.unlockHint}</small>}
            </button>;
          })}</div>
        </fieldset>

        <fieldset>
          <legend>服裝（多層次立體剪裁，正面與背部皆有細節）</legend>
          <div className="cosmetic-grid">{outfitItems.map((item) => {
            const unlocked = unlockedIds.has(item.id);
            const base = OUTFIT_ITEMS.find((outfit) => outfit.value === item.value);
            return <button
              key={item.id}
              type="button"
              data-event-limited={item.eventLimited ? 'true' : undefined}
              disabled={!unlocked}
              title={item.unlockHint}
              className={`cosmetic-chip ${appearance.outfit === item.value ? 'selected' : ''} ${unlocked ? '' : 'locked'}`}
              onClick={() => unlocked && isOutfitValue(item.value) && update({ ...appearance, outfit: item.value })}
            >
              <span>{unlocked ? item.icon : '🔒'} {item.label}</span>
              {base && <small>{base.unlockHint}</small>}
              {!unlocked && <small>{item.unlockHint}</small>}
            </button>;
          })}</div>
        </fieldset>

        <fieldset>
          <legend>隨身小跟班</legend>
          <div className="cosmetic-grid">{petItems.map((item) => {
            const unlocked = unlockedIds.has(item.id);
            return <button
              key={item.id}
              type="button"
              data-event-limited={item.eventLimited ? 'true' : undefined}
              disabled={!unlocked}
              title={item.unlockHint}
              className={`cosmetic-chip ${appearance.pet === item.value ? 'selected' : ''} ${unlocked ? '' : 'locked'}`}
              onClick={() => unlocked && isPetValue(item.value) && update({ ...appearance, pet: item.value })}
            >
              <span>{unlocked ? item.icon : '🔒'} {item.label}</span>
              {!unlocked && <small>{item.unlockHint}</small>}
            </button>;
          })}</div>
        </fieldset>
      </> : <SouvenirCollectionModal purchasedIds={purchasedSouvenirs} />}

      <div className="savecode-box">
        <div className="savecode-actions">
          <button type="button" className="tag" onClick={copySaveCode}>📋 複製存檔代碼</button>
          <input value={saveInput} onChange={(event) => setSaveInput(event.target.value)} placeholder="貼上 JLI1-... 存檔代碼還原進度" aria-label="存檔代碼" />
          <button type="button" className="tag" onClick={applySaveCode}>📥 匯入</button>
        </div>
        {saveNotice && <p className="savecode-notice">{saveNotice}</p>}
        <p className="savecode-hint">金幣、已購買名產與已解鎖穿搭皆會同步存入 localStorage 與 JLI1- 存檔代碼。</p>
      </div>

      <div className="customizer-footer">
        <button type="button" className="random-outfit-button" onClick={randomOutfit}>🎲 隨機搭配（已解鎖）</button>
        <button type="button" className="customizer-done-button" onClick={onClose}>完成</button>
      </div>
    </section>
  </div>;
}
