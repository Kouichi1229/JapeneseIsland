import React from 'react';
import type { LoadoutStatKey } from '../../../utils/vocabRpg/loadoutStats';

interface StatIconProps {
  stat: LoadoutStatKey;
  className?: string;
}

/**
 * 角色戰鬥屬性六宮格的專屬線性圖示：元氣（心）、傷害（刀）、
 * 會心（星）、連擊（勾玉）、金幣加成（錢幣）、替身（分身）。
 */
export const StatIcon: React.FC<StatIconProps> = ({ stat, className = 'w-5 h-5' }) => {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
  };

  switch (stat) {
    case 'maxHp':
      return (
        <svg {...common}>
          <path d="M12 20s-7-4.4-7-9.2A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7 2.8C19 15.6 12 20 12 20z" />
        </svg>
      );
    case 'baseDamage':
      return (
        <svg {...common}>
          <path d="M18.5 4.5 13 10l1.6 1.6 5.5-5.5z" />
          <path d="M13 10 5.5 19.5M4.5 15.5l4 4" />
        </svg>
      );
    case 'critMultiplier':
      return (
        <svg {...common}>
          <path d="m12 3.8 2.5 5.2 5.7.7-4.2 4 1.1 5.6L12 16.6 6.9 19.3l1.1-5.6-4.2-4 5.7-.7z" />
        </svg>
      );
    case 'ultimateCombo':
      return (
        <svg {...common}>
          <path d="M12 3.5c3 3.4 5.4 5.8 5.4 9a5.4 5.4 0 0 1-10.8 0c0-3.2 2.4-5.6 5.4-9z" />
          <circle cx="12" cy="14" r="1.7" />
        </svg>
      );
    case 'feverGoldBonus':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 7.8v8.4M9.6 12h4.8" />
        </svg>
      );
    case 'substitutes':
    default:
      return (
        <svg {...common}>
          <circle cx="9" cy="8.6" r="3.1" />
          <path d="M3.8 19.2c.4-3 2.6-4.8 5.2-4.8s4.8 1.8 5.2 4.8" />
          <path d="M15.2 6.2a3.1 3.1 0 0 1 0 6M15.6 14.8c2.2.3 3.8 2 4.1 4.4" />
        </svg>
      );
  }
};

export default StatIcon;
