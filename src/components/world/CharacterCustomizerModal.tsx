'use client';

import { useEffect, useMemo, useState } from 'react';
import { HandPropIcon, type HandPropIconId } from '../svg/HandPropIcons';
import type { CharacterAppearance, UserProgress } from '../../types';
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
import KeepsakeAccessoryTab from './KeepsakeAccessoryTab';
import { useLoveKeepsakes } from '../../features/love/hooks/useLoveKeepsakes';
import { resolveEquippedKeepsake, withEquippedKeepsake } from '../../features/love/selectors/keepsakes';
import type { LoveNpcId } from '../../features/love/types';
import CosmeticThumbnail from './CosmeticThumbnail';
import { CompanionPreviewSvg, HairPreviewSvg, HeadwearPreviewSvg } from '../avatar/AvatarUiIcons';
import { AppleCandyHairpinPreview } from './CanalYataiArt';
import SouvenirCollectionModal from '../shop/SouvenirCollectionModal';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { GameIcon } from '../ui/GameIcons';
import PreviewStage from './wardrobe/PreviewStage';
import { CosmeticCard, EyeStyleThumb, MouthStyleThumb } from './wardrobe/cosmeticCards';
import { STAGE_THEMES, readStageTheme, writeStageTheme, type StageThemeId } from '../../features/wardrobe/stageThemes';
import SaveCodePanel from './wardrobe/SaveCodePanel';
import { useI18n } from '../../i18n';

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
  onLoveUnlock?: () => void;
  devSnapshotAvailable?: boolean;
  onRestoreDevSnapshot?: () => void;
  /** 沖繩旅行島解鎖的 3D 手持物（獨立存檔，不寫進 jli-progress）。 */
  okinawaUnlocked?: string[];
  equippedHandProp?: OkinawaHandPropId | '';
  onEquipHandProp?: (handProp: OkinawaHandPropId | '') => void;
  /** 戀愛心動島定情信物（存於外觀存檔，舊存檔無此欄位時視為 null）。 */
  equippedKeepsake?: LoveNpcId | null;
  /** 選取信物後的通知回呼；實際存檔一律走 `onAppearanceChange`。 */
  onEquipKeepsake?: (keepsakeId: LoveNpcId | null) => void;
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
  onDevAllUnlock,
  onLoveUnlock,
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
  const keepsakeSelection = resolveEquippedKeepsake(equippedKeepsake ?? appearance.equippedKeepsake, keepsakes.unlockedKeepsakes);
  const [celebrate, setCelebrate] = useState(0);
  const [stageThemeId, setStageThemeId] = useState<StageThemeId>('warm');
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
  }, [open]);

  if (!open) return null;

  const stageTheme = STAGE_THEMES.find((theme) => theme.id === stageThemeId) ?? STAGE_THEMES[0];

  const chooseStageTheme = (id: StageThemeId) => { setStageThemeId(id); writeStageTheme(id); };

  const update = (next: CharacterAppearance) => {
    onAppearanceChange({ ...next, shirtColor: shirtColorForOutfit(next.outfit) });
    setCelebrate((value) => value + 1);
  };

  /** 「完成」時再 flush 一次目前外觀，確保最後選取的信物已寫入存檔。 */
  const finishWardrobe = () => {
    onAppearanceChange(appearance);
    onClose();
  };

  /** 點選信物：立即寫回外觀存檔（3D 預覽與「完成」共用同一份狀態）。 */
  const selectKeepsake = (keepsakeId: LoveNpcId | null) => {
    const next = withEquippedKeepsake(appearance, keepsakeId, keepsakes.unlockedKeepsakes);
    update(next);
    onEquipKeepsake?.(next.equippedKeepsake ?? null);
  };

  const headwearItems = COSMETIC_ITEMS.filter((item) => item.category === 'headwear');
  const outfitItems = COSMETIC_ITEMS.filter((item) => item.category === 'outfit');
  const petItems = COSMETIC_ITEMS.filter((item) => item.category === 'pet');
  const hairColorHex = HAIR_COLOR_OPTIONS.find((item) => item.value === appearance.hairColor)?.hex ?? '#6b4226';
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
              equippedKeepsake={keepsakeSelection}
              unlockedKeepsakes={keepsakes.unlockedKeepsakes}
              onEquipKeepsake={selectKeepsake}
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

        <SaveCodePanel
          exportSaveCode={exportSaveCode}
          importProgress={importProgress}
          onDevAllUnlock={onDevAllUnlock}
          onLoveUnlock={onLoveUnlock}
          devSnapshotAvailable={devSnapshotAvailable}
          onRestoreDevSnapshot={onRestoreDevSnapshot}
        />
      </div>

          <div className="customizer-footer shrink-0">
            <button type="button" className="random-outfit-button" onClick={randomOutfit}><GameIcon name="dice" size={15} />{t('隨機搭配（已解鎖）')}</button>
            <button type="button" className="customizer-done-button" onClick={finishWardrobe}>{t('完成')}</button>
          </div>
        </div>
      </div>
    </section>
  </div>;
}
