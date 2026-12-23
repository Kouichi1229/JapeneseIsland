import React from 'react';
import { UltimateGaugeSvg, type WeaponVisualVariant } from './art/UltimateGauges';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';
import type { VrpgT } from './text';

export interface UltimateBarProps {
  t: VrpgT;
  variant: WeaponVisualVariant;
  current: number;
  max: number;
  ready: boolean;
  theme: VocabRpgTheme;
  onCast: () => void;
  disabled?: boolean;
}

/** 奧義蓄力條（純 SVG 勾玉／摺扇／燈籠皮膚）＋ 朱紅印章按鈕。 */
export const UltimateBar: React.FC<UltimateBarProps> = ({
  t,
  variant,
  current,
  max,
  ready,
  theme,
  onCast,
  disabled = false,
}) => (
  <div className="vrpg-gauge-row">
    <UltimateGaugeSvg variant={variant} current={current} max={max} isReady={ready} theme={theme} />
    <button
      type="button"
      className="vrpg-ultimate-btn"
      onClick={onCast}
      disabled={!ready || disabled}
      aria-label={t('vrpg.battle.castUltimate')}
      title={ready ? t('vrpg.battle.ultimateReady') : t('vrpg.battle.ultimateCharging', { count: Math.max(0, max - current) })}
    >
      {ready ? t('vrpg.battle.castUltimate') : t('vrpg.battle.ultimateCharging', { count: Math.max(0, max - current) })}
    </button>
  </div>
);
