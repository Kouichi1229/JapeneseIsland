'use client';

import { splitOkinawaFurigana } from '../../../../features/okinawa/travelChats/furigana';

/** 日文原文的振り仮名排版：以 <ruby> 標音，不把讀音留在括號裡。 */
export default function OkinawaFuriganaText({ text }: { text: string }) {
  return <span className="okinawa-furigana" lang="ja">
    {splitOkinawaFurigana(text).map((segment, index) => segment.reading
      ? <ruby key={`${segment.text}-${index}`}>{segment.text}<rt>{segment.reading}</rt></ruby>
      : <span key={`plain-${index}`}>{segment.text}</span>)}
  </span>;
}
