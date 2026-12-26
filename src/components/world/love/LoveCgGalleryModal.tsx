'use client';

/**
 * 🖼️ 心動相簿：《落櫻散華抄》風格的粉櫻和風紀念相簿。
 *
 * 頂部 6 位主角圓形頭像 → 下方 2×2 白框明信片 CG 網格 → 點擊已解鎖卡片進入
 * 全螢幕賞圖；右側「▶」可直接重播該場心動劇場（含 Lv.2～Lv.5 CG 演出）。
 * 尚未解鎖但已達事件等級的卡片會顯示「重新挑戰解鎖 CG」按鈕，
 * 讓玩家再選一次最心動的回應，絕不會因為一次選錯就永久錯過。
 * 解鎖狀態由 `features/love/hooks/useLoveCgUnlocked` 提供，重播／重新挑戰
 * 都交給沙盒的心動劇場引擎。
 */
import { useState, type CSSProperties } from 'react';
import {
  LOVE_CG_CHARACTERS,
  LOVE_CG_TOTAL,
  LOVE_CGS,
  loveCgsForCharacter,
  type LoveCgMeta,
} from '../../../data/love/loveCgs';
import type { LoveIntimacyLevel, LoveNpcId } from '../../../features/love/types';
import { useI18n } from '../../../i18n';
import LoveCgAvatar from './LoveCgAvatar';
import LoveCgCard from './LoveCgCard';
import LoveCgLightbox from './LoveCgLightbox';

type LoveCgGalleryModalProps = {
  unlockedIds: string[];
  /** 尚未解鎖、但已達成事件等級而能重新挑戰的 CG ID。 */
  rechallengeIds?: string[];
  onClose: () => void;
  onReplay: (npcId: LoveNpcId, level: LoveIntimacyLevel) => void;
  onRechallenge?: (npcId: LoveNpcId, level: LoveIntimacyLevel) => void;
};

/** 固定花瓣位置，避免每次渲染／SSR 產生不同版面。 */
const PETALS = [
  { left: 4, top: 8, size: 12, delay: 0, duration: 11 },
  { left: 12, top: 46, size: 9, delay: 2.4, duration: 13 },
  { left: 21, top: 22, size: 14, delay: 5.1, duration: 12 },
  { left: 30, top: 62, size: 10, delay: 1.2, duration: 14 },
  { left: 38, top: 12, size: 8, delay: 3.6, duration: 10 },
  { left: 47, top: 40, size: 13, delay: 6.4, duration: 15 },
  { left: 56, top: 6, size: 9, delay: 4.2, duration: 12 },
  { left: 64, top: 54, size: 12, delay: 0.8, duration: 13 },
  { left: 73, top: 18, size: 10, delay: 2.8, duration: 11 },
  { left: 81, top: 48, size: 14, delay: 5.6, duration: 14 },
  { left: 89, top: 10, size: 9, delay: 1.8, duration: 12 },
  { left: 95, top: 66, size: 11, delay: 3.2, duration: 15 },
];

export default function LoveCgGalleryModal({
  unlockedIds, rechallengeIds = [], onClose, onReplay, onRechallenge,
}: LoveCgGalleryModalProps) {
  const { t } = useI18n();
  const [characterId, setCharacterId] = useState<LoveNpcId>('haru');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const unlocked = new Set(unlockedIds);
  const rechallenge = new Set(rechallengeIds);
  const character = LOVE_CG_CHARACTERS.find((item) => item.characterId === characterId) ?? LOVE_CG_CHARACTERS[0];
  const cgs = loveCgsForCharacter(character.characterId);
  const viewable: LoveCgMeta[] = LOVE_CGS.filter((cg) => cg.isAvailable && unlocked.has(cg.id));
  const totalUnlocked = LOVE_CGS.filter((cg) => unlocked.has(cg.id)).length;
  const style = {
    '--love-cg-theme': character.themeColor,
    '--love-cg-soft': character.softColor,
  } as CSSProperties;

  const openLightbox = (cg: LoveCgMeta) => {
    const index = viewable.findIndex((item) => item.id === cg.id);
    if (index >= 0) setLightboxIndex(index);
  };

  return <div className="love-cg-backdrop" role="presentation" onClick={onClose}>
    <section
      className="love-cg-gallery"
      role="dialog"
      aria-modal="true"
      aria-labelledby="love-cg-title"
      style={style}
      onClick={(event) => event.stopPropagation()}
    >
      <div className="love-cg-petals" aria-hidden="true">
        {PETALS.map((petal) => <span
          key={`${petal.left}-${petal.top}`}
          className="love-cg-petal"
          style={{
            left: `${petal.left}%`,
            top: `${petal.top}%`,
            width: petal.size,
            height: petal.size,
            animationDelay: `${petal.delay}s`,
            animationDuration: `${petal.duration}s`,
          }}
        />)}
      </div>

      <header className="love-cg-head">
        <button type="button" className="love-cg-back" onClick={onClose}>{t('← 返回')}</button>
        <div className="love-cg-heading">
          <span className="love-cg-eyebrow" lang="ja">思い出アルバム</span>
          <h3 id="love-cg-title">{t('心動相簿')}</h3>
        </div>
        <span className="love-cg-progress" aria-label={t('已解鎖 {count} / {total} 張 CG', { count: totalUnlocked, total: LOVE_CG_TOTAL })}>
          <b>{totalUnlocked}</b>/{LOVE_CG_TOTAL}
        </span>
      </header>

      <div className="love-cg-avatars" role="tablist" aria-label={t('選擇主角')}>
        {LOVE_CG_CHARACTERS.map((item) => <LoveCgAvatar
          key={item.characterId}
          character={item}
          active={item.characterId === characterId}
          unlockedCount={loveCgsForCharacter(item.characterId).filter((cg) => unlocked.has(cg.id)).length}
          onSelect={() => setCharacterId(item.characterId)}
        />)}
      </div>

      <p className="love-cg-subtitle">
        <b lang="ja">{character.name}</b>
        <small>{t(character.role)}</small>
        <span>{t('與 {name} 的心動回憶', { name: character.name })}</span>
      </p>

      <div className="love-cg-grid">
        {cgs.map((cg) => <LoveCgCard
          key={cg.id}
          cg={cg}
          character={character}
          unlocked={unlocked.has(cg.id)}
          rechallenge={rechallenge.has(cg.id)}
          onOpen={() => openLightbox(cg)}
          onReplay={() => onReplay(cg.characterId, cg.heartLevel)}
          onRechallenge={() => onRechallenge?.(cg.characterId, cg.heartLevel)}
        />)}
      </div>

      <footer className="love-cg-foot">
        <span>{t('🌸 選最心動的回應即可收藏該階段 CG')}</span>
        <span>{t('目前可賞圖 {count} 張', { count: viewable.length })}</span>
      </footer>
    </section>

    {lightboxIndex !== null && <LoveCgLightbox
      items={viewable}
      index={lightboxIndex}
      onIndexChange={setLightboxIndex}
      onClose={() => setLightboxIndex(null)}
    />}
  </div>;
}
