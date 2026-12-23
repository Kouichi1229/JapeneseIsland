import React from 'react';

export type VocabRpgItemId =
  // 主手奧義法器 (Weapons)
  | 'wooden_ema'
  | 'fox_mask'
  | 'gold_fan'
  | 'festival_lanterns'
  // 隨身言靈護符 (Talismans)
  | 'furigana_loupe'
  | 'maneki_bell'
  | 'purifying_whisk'
  | 'sacred_gohei'
  // 茶屋補給品 (Consumables)
  | 'matcha_daifuku'
  | 'lucky_omikuji';

interface EquipmentIconProps {
  itemId: VocabRpgItemId;
  theme?: 'milk-tea' | 'night-sea';
  className?: string;
}

export const EquipmentIcon: React.FC<EquipmentIconProps> = ({
  itemId,
  theme = 'milk-tea',
  className = 'w-12 h-12',
}) => {
  const isNight = theme === 'night-sea';
  const strokeMain = isNight ? '#E2E8F0' : '#44403C';
  const accentGold = isNight ? '#FCD34D' : '#D97706';
  const accentCoral = isNight ? '#FB7185' : '#E07A5F';
  const accentCyan = isNight ? '#64DFDF' : '#0D9488';

  switch (itemId) {
    // 1. 木製祈願牌 (Wooden Ema)
    case 'wooden_ema':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M24 6 L40 16 L36 40 L12 40 L8 16 Z" fill="#FDE68A" stroke={strokeMain} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M20 6 Q24 2 28 6" fill="none" stroke={accentCoral} strokeWidth="2" />
          <circle cx="24" cy="24" r="6" fill={accentCoral} opacity="0.85" />
        </svg>
      );

    // 2. 初心白狐面具 (Fox Mask)
    case 'fox_mask':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M12 10 L18 20 L30 20 L36 10 L38 28 L24 42 L10 28 Z" fill="#FFFBEB" stroke={strokeMain} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M12 10 L15 16 L18 14 Z" fill={accentCoral} />
          <path d="M36 10 L33 16 L30 14 Z" fill={accentCoral} />
          <path d="M15 26 Q19 23 21 26" fill="none" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
          <path d="M27 26 Q31 23 33 26" fill="none" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="34" r="2" fill={strokeMain} />
        </svg>
      );

    // 3. 金箔和紙摺扇 (Gold Leaf Fan)
    case 'gold_fan':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M8 22 A 22,22 0 0,1 40 22 L30 36 A 10,10 0 0,0 18 36 Z" fill="#FEF3C7" stroke={accentGold} strokeWidth="2.2" />
          <line x1="24" y1="40" x2="12" y2="18" stroke={strokeMain} strokeWidth="1.5" />
          <line x1="24" y1="40" x2="24" y2="14" stroke={strokeMain} strokeWidth="1.5" />
          <line x1="24" y1="40" x2="36" y2="18" stroke={strokeMain} strokeWidth="1.5" />
          <circle cx="24" cy="40" r="3" fill={accentGold} />
        </svg>
      );

    // 4. 祭典千燈籠 (Festival Lanterns)
    case 'festival_lanterns':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <line x1="24" y1="4" x2="24" y2="10" stroke={strokeMain} strokeWidth="2" />
          <rect x="14" y="11" width="20" height="28" rx="9" fill="#FFEDD5" stroke={accentCoral} strokeWidth="2.2" />
          <line x1="14" y1="20" x2="34" y2="20" stroke={accentCoral} strokeWidth="1.2" opacity="0.6" />
          <line x1="14" y1="30" x2="34" y2="30" stroke={accentCoral} strokeWidth="1.2" opacity="0.6" />
          <rect x="17" y="9" width="14" height="3" rx="1" fill={strokeMain} />
          <rect x="17" y="38" width="14" height="3" rx="1" fill={strokeMain} />
        </svg>
      );

    // 5. 振假名放大鏡 (Furigana Loupe)
    case 'furigana_loupe':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <circle cx="21" cy="21" r="12" fill={isNight ? '#1E293B' : '#E0F2FE'} stroke={accentCyan} strokeWidth="2.5" />
          <line x1="30" y1="30" x2="41" y2="41" stroke={strokeMain} strokeWidth="3.5" strokeLinecap="round" />
          <text x="21" y="25" textAnchor="middle" fontSize="12" fontWeight="bold" fill={strokeMain}>あ</text>
        </svg>
      );

    // 6. 招財貓小判鈴 (Maneki-neko Bell)
    case 'maneki_bell':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <circle cx="24" cy="26" r="14" fill="#FBBF24" stroke={strokeMain} strokeWidth="2.2" />
          <path d="M12 24 Q24 28 36 24" fill="none" stroke={strokeMain} strokeWidth="2" />
          <circle cx="24" cy="31" r="3" fill={strokeMain} />
          <path d="M18 12 Q24 6 30 12" fill="none" stroke={accentCoral} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    // 7. 明鏡止水茶筅 (Purifying Whisk)
    case 'purifying_whisk':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <path d="M15 26 C13 14, 18 8, 24 8 C30 8, 35 14, 33 26 Z" fill="#FEF3C7" stroke={accentGold} strokeWidth="2" />
          <line x1="20" y1="10" x2="19" y2="26" stroke={accentGold} strokeWidth="1.2" />
          <line x1="24" y1="8" x2="24" y2="26" stroke={accentGold} strokeWidth="1.2" />
          <line x1="28" y1="10" x2="29" y2="26" stroke={accentGold} strokeWidth="1.2" />
          <rect x="18" y="26" width="12" height="14" rx="2" fill="#92400E" stroke={strokeMain} strokeWidth="2" />
          <line x1="18" y1="30" x2="30" y2="30" stroke="#1C1917" strokeWidth="2.5" />
        </svg>
      );

    // 8. 神明御幣・真言 (Sacred Gohei)
    case 'sacred_gohei':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <line x1="24" y1="8" x2="24" y2="43" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M24 11 L13 16 L18 22 L11 27 L17 34" fill="none" stroke={accentGold} strokeWidth="3" strokeLinejoin="round" />
          <path d="M24 11 L35 16 L30 22 L37 27 L31 34" fill="none" stroke={accentGold} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );

    // 9. 抹茶大福 (Matcha Daifuku)
    case 'matcha_daifuku':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <ellipse cx="24" cy="36" rx="18" ry="5" fill="#E7E5E4" stroke={strokeMain} strokeWidth="1.8" />
          <path d="M11 33 C11 20, 37 20, 37 33 Z" fill="#86EFAC" stroke={strokeMain} strokeWidth="2" />
          <circle cx="24" cy="23" r="3.5" fill="#F43F5E" />
        </svg>
      );

    // 10. 開運御神籤 (Lucky Omikuji)
    case 'lucky_omikuji':
      return (
        <svg viewBox="0 0 48 48" className={className}>
          <rect x="15" y="16" width="18" height="26" rx="2" fill="#FDE68A" stroke={strokeMain} strokeWidth="2.2" />
          <line x1="24" y1="7" x2="24" y2="16" stroke={accentCoral} strokeWidth="3" strokeLinecap="round" />
          <text x="24" y="33" textAnchor="middle" fontSize="11" fontWeight="bold" fill={accentCoral}>吉</text>
        </svg>
      );
  }
};
