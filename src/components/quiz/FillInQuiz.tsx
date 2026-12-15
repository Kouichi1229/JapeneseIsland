'use client';

import { useState, type KeyboardEvent } from 'react';
import type { QuizItem } from '../../types';

export default function FillInQuiz({ quiz, onAnswer }: { quiz: QuizItem; onAnswer: (ok: boolean) => void }) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<boolean | null>(null);

  const submit = () => {
    const answer = value.normalize('NFKC').trim();
    const ok = quiz.correctAnswers.some((x) => x.normalize('NFKC').trim() === answer);
    setResult(ok);
    onAnswer(ok);
  };

  return <div className="fillin-box">
    <div className="fillin-row">
      <input
        className="fillin-input"
        aria-label="填空答案"
        placeholder="請輸入日文假名或句型..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && submit()}
      />
      <button type="button" className="fillin-submit" onClick={submit}>送出答案</button>
    </div>
    {result !== null && (
      <div role="status" className={`quiz-feedback ${result ? 'correct' : 'incorrect'}`}>
        <strong>{result ? '⭕ 答對了！' : `❌ 正解：${quiz.correctAnswers.join('／')}`}</strong>
        <p>{quiz.explanation}</p>
      </div>
    )}
  </div>;
}
