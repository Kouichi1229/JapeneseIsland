'use client';

import { useState, type KeyboardEvent } from 'react';
import type { QuizItem } from '../../types';
import { GameIcon } from '../ui/GameIcons';

function toHiragana(input: string): string {
  return input
    .normalize('NFKC')
    .trim()
    .replace(/[\u30A1-\u30F6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));
}

export default function FillInQuiz({
  quiz,
  onAnswer,
  showFeedback = true,
  disabled = false,
}: {
  quiz: QuizItem;
  onAnswer: (ok: boolean, value?: string) => void;
  showFeedback?: boolean;
  disabled?: boolean;
}) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<boolean | null>(null);

  const submit = () => {
    if (disabled) return;
    const normalizedInput = toHiragana(value);
    const ok = normalizedInput.length > 0 && quiz.correctAnswers.some((x) => toHiragana(x) === normalizedInput);
    setResult(ok);
    onAnswer(ok, value);
  };

  return <div className="fillin-box">
    <div className="fillin-row">
      <input
        className="fillin-input"
        aria-label="填空答案"
        placeholder="請輸入日文（平／片假名皆可）..."
        value={value}
        disabled={disabled}
        autoComplete="off"
        autoCapitalize="off"
        enterKeyHint="send"
        lang="ja"
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && submit()}
      />
      <button type="button" className="fillin-submit" onClick={submit} disabled={disabled}>送出答案</button>
    </div>
    {showFeedback && result !== null && (
      <div role="status" className={`quiz-feedback ${result ? 'correct' : 'incorrect'}`}>
        <strong className="inline-flex items-center gap-1.5">{result ? <><GameIcon name="check" size={14} /> 答對了！</> : <span className="inline-flex items-center gap-1.5"><GameIcon name="close" size={13} /> 正解：<span className="font-jp" lang="ja">{quiz.correctAnswers.join('／')}</span></span>}</strong>
        <p>{quiz.explanation}</p>
      </div>
    )}
  </div>;
}
