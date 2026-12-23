
import React from 'react';

export type WeaponVisualVariant = 'magatama' | 'fan' | 'lantern';

interface UltimateGaugeProps {
  variant: WeaponVisualVariant;
  current: number;
  max: number;
  isReady: boolean;
  theme?: 'milk-tea' | 'night-sea';
}

export const UltimateGaugeSvg: React.FC<UltimateGaugeProps> = ({
  variant,
  current,
  max,
  isReady,
  theme = 'milk-tea',
}) => {
  const activeColor = theme === 'milk-tea' ? '#E07A5F' : '#64DFDF';
  const goldColor = theme === 'milk-tea' ? '#D97706' : '#FCD34D';
  const emptyStroke = theme === 'milk-tea' ? 'rgba(120, 113, 108, 0.35)' : 'rgba(203, 213, 225, 0.3)';

  // 1. 八咫勾玉御守 (Magatama)
  if (variant === 'magatama') {
    return (
      <svg viewBox="0 0 260 48" className="w-full max-w-[260px] h-12 overflow-visible">
        {/* 注連繩底線 */}
        <line
          x1="28"
          y1="24"
          x2="232"
          y2="24"
          stroke={isReady ? goldColor : emptyStroke}
          strokeWidth={isReady ? 3 : 1.5}
          strokeDasharray={isReady ? 'none' : '4 4'}
        />
        {Array.from({ length: max }).map((_, idx) => {
          const filled = idx < current;
          const cx = 30 + idx * (200 / Math.max(max - 1, 1));
          return (
            <g
              key={idx}
              transform={`translate(${cx}, 24) scale(${filled ? 1.1 : 0.9})`}
              className="transition-all duration-300"
            >
              <circle
                r="13"
                fill={filled ? (isReady ? goldColor : activeColor) : 'transparent'}
                stroke={filled ? goldColor : emptyStroke}
                strokeWidth="2"
                opacity={filled ? 0.95 : 0.6}
              />
              {/* 勾玉內核高光 */}
              <path
                d="M-2,-6 C4,-6 6,0 2,5 C-1,8 -5,5 -3,1 C-2,-1 -4,-3 -2,-6 Z"
                fill={filled ? '#FFFBEB' : emptyStroke}
              />
            </g>
          );
        })}
      </svg>
    );
  }

  // 2. 金箔和紙摺扇 (Folding Fan)
  if (variant === 'fan') {
    const progress = Math.min(current / max, 1);
    const spreadAngle = -65 + progress * 130; // 從收合到全開 130 度
    return (
      <svg viewBox="0 0 220 70" className="w-full max-w-[220px] h-16 overflow-visible">
        <g transform="translate(110, 62)">
          {/* 扇面背景弧形 */}
          <path
            d="M -68,-32 A 76,76 0 0,1 68,-32 L 24,-10 A 26,26 0 0,0 -24,-10 Z"
            fill={isReady ? goldColor : activeColor}
            opacity={0.18 + progress * 0.65}
            stroke={isReady ? goldColor : activeColor}
            strokeWidth="1.5"
          />
          {/* 動態展開的扇骨 */}
          {Array.from({ length: max + 1 }).map((_, idx) => {
            const ratio = idx / max;
            const angle = -65 + ratio * (spreadAngle + 65);
            return (
              <line
                key={idx}
                x1="0"
                y1="0"
                x2="0"
                y2="-58"
                stroke={isReady ? goldColor : emptyStroke}
                strokeWidth={idx === 0 || idx === max ? 2.5 : 1.2}
                transform={`rotate(${angle})`}
                className="transition-transform duration-300 ease-out"
              />
            );
          })}
          {/* 扇釘樞紐 */}
          <circle r="4.5" fill={goldColor} />
        </g>
      </svg>
    );
  }

  // 3. 祭典暖光燈籠 (Festival Lanterns)
  return (
    <svg viewBox="0 0 260 56" className="w-full max-w-[260px] h-14 overflow-visible">
      {/* 屋簷橫桿 */}
      <line x1="16" y1="8" x2="244" y2="8" stroke={emptyStroke} strokeWidth="2" />
      {Array.from({ length: max }).map((_, idx) => {
        const lit = idx < current;
        const cx = 32 + idx * (196 / Math.max(max - 1, 1));
        return (
          <g key={idx} transform={`translate(${cx}, 10)`} className="transition-all duration-300">
            {/* 提繩 */}
            <line x1="0" y1="0" x2="0" y2="6" stroke={emptyStroke} strokeWidth="1.5" />
            {/* 燈籠光暈 */}
            {lit && (
              <circle
                cx="0"
                cy="20"
                r={isReady ? 18 : 14}
                fill={isReady ? '#FBBF24' : '#FB923C'}
                opacity={theme === 'night-sea' ? 0.35 : 0.22}
              />
            )}
            {/* 燈籠本體 */}
            <rect
              x="-10"
              y="7"
              width="20"
              height="26"
              rx="8"
              fill={lit ? (isReady ? '#FEF3C7' : '#FFEDD5') : 'transparent'}
              stroke={lit ? goldColor : emptyStroke}
              strokeWidth="2"
            />
            {/* 上下黑漆蓋 */}
            <rect x="-7" y="5" width="14" height="3" rx="1" fill={lit ? goldColor : emptyStroke} />
            <rect x="-7" y="32" width="14" height="3" rx="1" fill={lit ? goldColor : emptyStroke} />
          </g>
        );
      })}
    </svg>
  );
};
