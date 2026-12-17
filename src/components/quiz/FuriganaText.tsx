'use client';

import { useMemo } from 'react';
import { segmentFurigana } from '../../utils/furigana';

export default function FuriganaText({ text, showFurigana = true }: { text: string; showFurigana?: boolean }) {
  const segments = useMemo(() => segmentFurigana(text), [text]);
  if (!showFurigana) return <span lang="ja">{text}</span>;
  return <span lang="ja" className="furigana-text">
    {segments.map((segment, index) => segment.reading
      ? <ruby key={`${segment.text}-${index}`}>{segment.text}<rt>{segment.reading}</rt></ruby>
      : <span key={`plain-${index}`}>{segment.text}</span>)}
  </span>;
}
