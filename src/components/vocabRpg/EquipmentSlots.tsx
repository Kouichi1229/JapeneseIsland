import React from 'react';
import { findVocabRpgItem } from '../../data/vocabRpg/equipment';
import { EquipmentIcon, type VocabRpgItemId as IconItemId } from './art/EquipmentIcons';
import type { VrpgT } from './text';
import type { VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';

export type EquipmentSlotId = 'weapon' | 'talisman';

interface SlotCardProps {
  index: string;
  label: string;
  iconId: IconItemId | null;
  name: string;
  hint?: string;
  empty?: boolean;
  equipped?: boolean;
  onClick?: () => void;
  theme: VocabRpgTheme;
}

function SlotCard({ index, label, iconId, name, hint, empty = false, equipped = false, onClick, theme }: SlotCardProps) {
  const className = `vrpg-equip-slot${empty ? '' : ' filled'}${equipped ? ' equipped' : ''}${onClick ? ' actionable' : ''}`;
  const body = (
    <>
      <span className="vrpg-equip-slot-index">{index}</span>
      <span className="vrpg-equip-slot-label">{label}</span>
      {iconId ? (
        <EquipmentIcon itemId={iconId} theme={theme} className="w-10 h-10" />
      ) : (
        <span className="vrpg-equip-slot-placeholder" aria-hidden="true">✧</span>
      )}
      <span className={empty ? 'vrpg-equip-slot-empty' : 'vrpg-equip-slot-name'}>{name}</span>
      {hint ? <span className="vrpg-equip-slot-hint">{hint}</span> : null}
    </>
  );
  if (!onClick) return <div className={className}>{body}</div>;
  return (
    <button type="button" className={className} onClick={onClick} aria-label={`${label} ${name}`}>
      {body}
    </button>
  );
}

export interface EquipmentColumnProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  save: VocabRpgSaveData;
  side: 'left' | 'right';
  onOpenSlot: (slot: EquipmentSlotId) => void;
}

/** 角色兩側的經典 RPG 裝備槽：左側法器＋補給 1，右側護符＋補給 2。 */
export const EquipmentColumn: React.FC<EquipmentColumnProps> = ({ t, theme, save, side, onOpenSlot }) => {
  const weapon = findVocabRpgItem(save.equippedWeapon);
  const talisman = save.equippedTalisman ? findVocabRpgItem(save.equippedTalisman) : null;
  const daifuku = save.consumables.matcha_daifuku ?? 0;
  const omikuji = save.consumables.lucky_omikuji ?? 0;

  const weaponCard = (
    <SlotCard
      key="weapon"
      index="①"
      label={t('vrpg.equip.slotWeapon')}
      iconId={weapon ? weapon.id : null}
      name={weapon ? t(`vrpg.item.${weapon.id}.name`) : t('vrpg.equip.slotEmpty')}
      hint={t('vrpg.equip.tapToChange')}
      empty={!weapon}
      equipped={Boolean(weapon)}
      theme={theme}
      onClick={() => onOpenSlot('weapon')}
    />
  );
  const daifukuCard = (
    <SlotCard
      key="daifuku"
      index="②"
      label={t('vrpg.equip.slotDaifuku')}
      iconId="matcha_daifuku"
      name={daifuku > 0 ? t('vrpg.equip.stockCount', { count: daifuku }) : t('vrpg.equip.stockEmpty')}
      empty={daifuku <= 0}
      theme={theme}
    />
  );
  const talismanCard = (
    <SlotCard
      key="talisman"
      index="③"
      label={t('vrpg.equip.slotTalisman')}
      iconId={talisman ? talisman.id : null}
      name={talisman ? t(`vrpg.item.${talisman.id}.name`) : t('vrpg.equip.slotEmpty')}
      hint={talisman ? t('vrpg.equip.tapToChangeOrRemove') : t('vrpg.equip.tapToAttach')}
      empty={!talisman}
      equipped={Boolean(talisman)}
      theme={theme}
      onClick={() => onOpenSlot('talisman')}
    />
  );
  const omikujiCard = (
    <SlotCard
      key="omikuji"
      index="④"
      label={t('vrpg.equip.slotOmikuji')}
      iconId="lucky_omikuji"
      name={omikuji > 0 ? t('vrpg.equip.stockCount', { count: omikuji }) : t('vrpg.equip.stockEmpty')}
      empty={omikuji <= 0}
      theme={theme}
    />
  );

  return (
    <div className={`vrpg-equip-column ${side}`}>
      {side === 'left' ? [weaponCard, daifukuCard] : [talismanCard, omikujiCard]}
    </div>
  );
};

export default EquipmentColumn;
