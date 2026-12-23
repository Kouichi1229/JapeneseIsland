'use client';

import React, { useEffect } from 'react';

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

const FORM_TAG = /^(INPUT|TEXTAREA|SELECT)$/;

/** 4 個選項固定 2×2 網格，支援滑鼠／觸控與鍵盤 1～4 快捷鍵。 */
export const OptionsGrid: React.FC<OptionsGridProps> = ({
  options,
  revealed = false,
  answer,
  chosen,
  removedOption,
  disabled = false,
  onPick,
}) => {
  useEffect(() => {
    if (disabled || revealed) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && FORM_TAG.test(target.tagName)) return;
      const index = Number(event.key) - 1;
      if (!Number.isInteger(index) || index < 0 || index >= options.length) return;
      const option = options[index];
      if (option === removedOption) return;
      event.preventDefault();
      onPick(option, index);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabled, onPick, options, removedOption, revealed]);

  return (
    <div className="vrpg-options">
      {options.map((option, index) => {
        if (option === removedOption) {
          return (
            <button key={`removed-${index}`} type="button" className="vrpg-option min-h-[48px]" disabled aria-hidden="true">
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
            className={`${classes} min-h-[48px]`}
            disabled={disabled || revealed}
            onClick={() => onPick(option, index)}
            aria-keyshortcuts={String(index + 1)}
          >
            <span className="vrpg-option-key" aria-hidden="true">{index + 1}</span>
            <span className="vrpg-option-text text-xl font-bold" lang="ja">{option}</span>
          </button>
        );
      })}
    </div>
  );
};

export default OptionsGrid;
