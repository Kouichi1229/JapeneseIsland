'use client';

/**
 * 衣櫃「✨ 裝飾品（アクセサリー）」分頁。
 *
 * 列出「無（卸下）」與六位角色的 Lv.5 定情信物；未解鎖顯示灰階鎖定與
 * 解鎖條件，已解鎖點選即時套用到 3D 試穿預覽，再由衣櫃「完成」同步全島。
 */
import type { ReactNode } from 'react';
import { LOVE_KEEPSAKES, loveKeepsakeUnlockHintZh } from '../../data/love/keepsakes';
import { LOVE_NPC_BY_ID } from '../../data/love/npcs';
import type { LoveNpcId } from '../../features/love/types';
import { GameIcon } from '../ui/GameIcons';
import { RenSunChimeSvg } from '../avatar/KeepsakePreviewSvg';
import { useI18n } from '../../i18n';

type KeepsakeAccessoryTabProps = {
  equippedKeepsake?: LoveNpcId | null;
  unlockedKeepsakes: readonly LoveNpcId[];
  onEquipKeepsake?: (keepsakeId: LoveNpcId | null) => void;
};

export default function KeepsakeAccessoryTab({
  equippedKeepsake = null,
  unlockedKeepsakes,
  onEquipKeepsake,
}: KeepsakeAccessoryTabProps) {
  const { t, locale } = useI18n();
  const equipped = equippedKeepsake ?? null;

  const card = (
    key: string,
    selected: boolean,
    locked: boolean,
    thumb: ReactNode,
    label: string,
    hint: string,
    onClick: () => void,
  ) => <button
    key={key}
    type="button"
    disabled={locked}
    title={hint}
    data-keepsake-id={key}
    aria-pressed={selected}
    onClick={onClick}
    className={`cosmetic-card keepsake-card w-28 shrink-0 snap-start ${selected ? 'selected' : ''} ${locked ? 'locked' : ''}`}
    style={{ touchAction: 'manipulation' }}
  >
    <span className="cosmetic-card-thumb relative block h-16 w-full overflow-hidden rounded-xl">
      <span
        className="keepsake-card-emoji grid h-full w-full place-items-center text-3xl"
        style={{ filter: locked ? 'grayscale(1) opacity(.55)' : undefined }}
        aria-hidden="true"
      >{thumb}</span>
      {locked && <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white/90 shadow-sm"><GameIcon name="lock" size={12} /></span>}
    </span>
    <span className="line-clamp-2 w-full text-center text-[11px] font-bold leading-tight">{label}</span>
    <span className="line-clamp-2 w-full text-center text-[9px] font-medium leading-tight text-stone-500">{hint}</span>
  </button>;

  return <div>
    <p className="mb-2 text-xs font-bold text-stone-600">{t('✨ 裝飾品（アクセサリー）')}</p>
    <div className="customizer-option-row flex overflow-x-auto gap-3 pb-2 snap-x">
      {card(
        'none',
        equipped === null,
        false,
        '🚫',
        t('無（卸下）'),
        t('目前裝備'),
        () => onEquipKeepsake?.(null),
      )}
      {LOVE_KEEPSAKES.map((keepsake) => {
        const npc = LOVE_NPC_BY_ID.get(keepsake.id);
        const unlocked = unlockedKeepsakes.includes(keepsake.id);
        const hint = unlocked
          ? t('已解鎖・點擊試穿')
          : locale === 'en'
            ? `Unlocks with ${npc?.nameEn ?? keepsake.nameEn} Lv.5 confession event`
            : loveKeepsakeUnlockHintZh(npc?.name ?? keepsake.nameZh);
        return card(
          keepsake.id,
          equipped === keepsake.id,
          !unlocked,
          keepsake.id === 'ren' ? <RenSunChimeSvg /> : keepsake.emoji,
          `${locale === 'en' ? keepsake.nameEn : keepsake.nameZh}`,
          hint,
          () => onEquipKeepsake?.(keepsake.id),
        );
      })}
    </div>
    <p className="mt-1 text-[11px] font-medium text-stone-500">
      {t('與角色達成 Lv.5 滿溢紅心告白事件後解鎖；點選即可在 3D 預覽即時試穿。')}
    </p>
  </div>;
}
