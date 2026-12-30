'use client';

import type { CSSProperties, ReactNode } from 'react';

export interface OkinawaChoiceOption {
  id: string;
  label: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  emphasis?: boolean;
}

/**
 * 沖繩兩個對話共用的中央毛玻璃選項浮層：首里民宿三幕與老奶奶彩蛋 CG 都走這一套，
 * 浮層壓在場景／CG 上方，選完立刻消失，底部對話框不會因為選項而變胖。
 *
 * `bottomOffset` 是底部對話框的實測高度，浮層靠它讓出空間，
 * 桌機與手機橫式都能維持「選項框與對話框同寬、同中心線」且不捲動。
 */
export default function OkinawaChoiceOverlay({
  variant,
  title,
  layout = 'stack',
  options,
  onChoose,
  bottomOffset,
}: {
  variant: 'inn' | 'grandma-cg';
  title: string;
  layout?: 'stack' | 'row';
  options: OkinawaChoiceOption[];
  onChoose: (id: string) => void;
  bottomOffset: number;
}) {
  // 對話框還沒量到高度時不設變數，讓 CSS 的 42dvh 後備值先撐住，避免浮層壓到對話框。
  const style = (bottomOffset > 0
    ? { '--okinawa-choice-bottom': `calc(${bottomOffset}px + 14px)` }
    : {}) as CSSProperties;

  return <div className={`okinawa-choice-layer okinawa-choice-layer--${variant}`} style={style}>
    <p className="okinawa-choice-title">{title}</p>
    <div
      className={`okinawa-choice-options${layout === 'row' ? ' is-row' : ''}`}
      role="group"
      aria-label={title}
    >
      {options.map((option) => <button
        key={option.id}
        type="button"
        className={`okinawa-choice-option${option.emphasis ? ' is-emphasis' : ''}`}
        onClick={() => onChoose(option.id)}
      >
        {option.icon && <span className="okinawa-choice-option-icon">{option.icon}</span>}
        <span className="okinawa-choice-option-text">
          <span className="okinawa-choice-option-label">{option.label}</span>
          {option.sub && <span className="okinawa-choice-option-sub">{option.sub}</span>}
        </span>
      </button>)}
    </div>
  </div>;
}
