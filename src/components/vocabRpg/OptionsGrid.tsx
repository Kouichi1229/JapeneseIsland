import React from 'react';

export interface OptionsGridProps {
  options: string[];
  /** 已揭示正解時傳入，用於上色。 */
  revealed?: boolean;
  answer?: string;
  chosen?: string | null;
  /** 茶筅剔除的錯誤選項（顯示為不可點）。 */
  removedOption?: string | null;
  disabled?: boolean;
  onPick: (option: string, index: number) => void;
}

/** 4 個選項固定 2×2 網格，拇指熱區最小 48px，文字最多兩行截斷。 */
export const OptionsGrid: React.FC<OptionsGridProps> = ({
  options,
  revealed = false,
  answer,
  chosen,
  removedOption,
  disabled = false,
  onPick,
}) => (
  <div className="vrpg-options">
    {options.map((option, index) => {
      if (option === removedOption) {
        return (
          <button key={`removed-${index}`} type="button" className="vrpg-option" disabled aria-hidden="true">
            —
          </button>
        );
      }
      const isAnswer = revealed && option === answer;
      const isWrongPick = revealed && option === chosen && option !== answer;
      const classes = [
        'vrpg-option',
        isAnswer ? 'correct' : '',
        isWrongPick ? 'wrong' : '',
        revealed && option === chosen ? 'chosen' : '',
      ].filter(Boolean).join(' ');
      return (
        <button
          key={`${option}-${index}`}
          type="button"
          className={classes}
          disabled={disabled || revealed}
          onClick={() => onPick(option, index)}
          lang="ja"
        >
          {option}
        </button>
      );
    })}
  </div>
);
