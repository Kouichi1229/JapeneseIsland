'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { findVocabRpgItem } from '../../data/vocabRpg/equipment';
import { BASE_LOADOUT_STATS, compareLoadoutStats, statsOfSave, type LoadoutStats } from '../../utils/vocabRpg/loadoutStats';
import { EquipmentColumn, type EquipmentSlotId } from './EquipmentSlots';
import { EquipmentPicker } from './EquipmentPicker';
import { CharacterStatsPanel } from './CharacterStatsPanel';
import type { VrpgT } from './text';
import type { CharacterAppearance } from '../../types';
import type { VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';

const CharacterPreviewCanvas = dynamic(() => import('./CharacterPreviewCanvas'), { ssr: false });

export interface CharacterEquipmentPanelProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  save: VocabRpgSaveData;
  appearance: CharacterAppearance;
  onEquip: (itemId: string) => void;
}

/** 經典 RPG 紙娃娃面板：中央全身立繪、左右裝備槽與下方即時戰鬥屬性。 */
export const CharacterEquipmentPanel: React.FC<CharacterEquipmentPanelProps> = ({
  t,
  theme,
  save,
  appearance,
  onEquip,
}) => {
  const [openSlot, setOpenSlot] = useState<EquipmentSlotId | null>(null);
  const stats = useMemo(() => statsOfSave(save), [save]);
  const equipKey = `${save.equippedWeapon}|${save.equippedTalisman ?? ''}`;
  const seen = useRef<{ key: string; stats: LoadoutStats }>({ key: equipKey, stats: BASE_LOADOUT_STATS });
  const [reference, setReference] = useState<LoadoutStats>(BASE_LOADOUT_STATS);

  // 換裝後以「換裝前的數值」當基準，讓上升的屬性即時顯示綠色差值。
  useEffect(() => {
    if (seen.current.key === equipKey) return;
    setReference(seen.current.stats);
    seen.current = { key: equipKey, stats };
  }, [equipKey, stats]);

  const deltas = useMemo(() => compareLoadoutStats(reference, stats), [reference, stats]);
  const weapon = findVocabRpgItem(save.equippedWeapon);

  const handleEquip = (itemId: string) => {
    onEquip(itemId);
    setOpenSlot(null);
  };

  return (
    <section className="vrpg-character" aria-label={t('vrpg.equip.title')}>
      <div className="vrpg-equip-board">
        <EquipmentColumn t={t} theme={theme} save={save} side="left" onOpenSlot={setOpenSlot} />

        <div className="vrpg-equip-portrait">
          <CharacterPreviewCanvas appearance={appearance} weaponId={save.equippedWeapon} theme={theme} />
          <span className="vrpg-equip-portrait-halo" aria-hidden="true" />
          <p className="vrpg-equip-portrait-tag vrpg-equip-nameplate">
            {weapon ? t(`vrpg.item.${weapon.id}.name`) : t('vrpg.equip.slotEmpty')}
          </p>
        </div>

        <EquipmentColumn t={t} theme={theme} save={save} side="right" onOpenSlot={setOpenSlot} />
      </div>

      {openSlot ? (
        <EquipmentPicker
          t={t}
          theme={theme}
          save={save}
          slot={openSlot}
          onEquip={handleEquip}
          onClose={() => setOpenSlot(null)}
        />
      ) : null}

      <CharacterStatsPanel t={t} deltas={deltas} />
    </section>
  );
};

export default CharacterEquipmentPanel;
