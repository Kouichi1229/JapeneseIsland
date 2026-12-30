'use client';

import Image, { type StaticImageData } from 'next/image';
import { useState } from 'react';

/**
 * 品牌徽章＋站長數位簽名圖騰。
 * 簽名圖騰平常藏在 logo 正後方（透明），滑鼠移到徽章或點擊徽章才淡入顯現；
 * 圖騰本身為 aria-hidden 裝飾，不會出現在玩家可見文案或無障礙名稱中。
 */
export default function BrandMark({
  src,
  alt,
}: {
  src: StaticImageData;
  alt: string;
}) {
  const [revealed, setRevealed] = useState(false);

  return <span
    className="passport-brand-mark"
    data-revealed={revealed ? 'true' : undefined}
    onClick={() => setRevealed((open) => !open)}
  >
    <Image src={src} alt={alt} className="passport-avatar passport-brand-logo" priority />
    <span className="brand-signature" aria-hidden="true">
      <svg viewBox="0 0 64 64" role="presentation" focusable="false">
        <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3.4" opacity="0.55" />
        <circle cx="32" cy="32" r="23.5" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.8" />
        <circle cx="32" cy="30" r="8.6" fill="currentColor" opacity="0.92" />
        {Array.from({ length: 12 }).map((_, index) => {
          const angle = (index * Math.PI) / 6;
          const inner = 12.4;
          const outer = index % 2 === 0 ? 18 : 15.6;
          const x1 = 32 + Math.cos(angle) * inner;
          const y1 = 30 + Math.sin(angle) * inner;
          const x2 = 32 + Math.cos(angle) * outer;
          const y2 = 30 + Math.sin(angle) * outer;
          return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />;
        })}
        <path d="M14 45c5 3.4 11 3.4 16 0s11-3.4 16 0 7 3 7 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
      </svg>
    </span>
  </span>;
}
