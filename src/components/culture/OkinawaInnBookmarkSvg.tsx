'use client';

import { useId } from 'react';
import { OKINAWA_INN_BOOKMARK } from '../../data/okinawa/innBookmark';

/**
 * 「美ら島の宿 宿泊記念・三線の栞」原創 SVG。
 *
 * 直式書籤：頂端編織流蘇、沖繩赤瓦紋邊框、直排題字，
 * 中央是蛇皮紋琴身與木質琴頸的沖繩三線琴插畫。
 */
export default function OkinawaInnBookmarkSvg({ className = '' }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const paperId = `inn-paper-${uid}`;
  const neckId = `inn-neck-${uid}`;
  const snakeId = `inn-snake-${uid}`;
  const tileId = `inn-tile-${uid}`;

  return <svg
    className={`inn-bookmark-svg ${className}`.trim()}
    viewBox="0 0 220 460"
    role="img"
    aria-label={OKINAWA_INN_BOOKMARK.titleJa}
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>{OKINAWA_INN_BOOKMARK.titleJa}</title>
    <defs>
      <linearGradient id={paperId} x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0" stopColor="#fffaf0" />
        <stop offset="0.55" stopColor="#f8ecd6" />
        <stop offset="1" stopColor="#efd9b8" />
      </linearGradient>
      <linearGradient id={neckId} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8a5a35" />
        <stop offset="0.45" stopColor="#c08a58" />
        <stop offset="1" stopColor="#7a4a2b" />
      </linearGradient>
      <pattern id={snakeId} width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="#e6cfa0" />
        <path d="M7 0 14 7 7 14 0 7Z" fill="#c9a774" stroke="#8b5f38" strokeWidth="0.8" />
        <circle cx="7" cy="7" r="1.5" fill="#f4e6c8" />
        <circle cx="0" cy="0" r="1.2" fill="#d9bc8b" />
        <circle cx="14" cy="14" r="1.2" fill="#d9bc8b" />
      </pattern>
      <pattern id={tileId} width="18" height="18" patternUnits="userSpaceOnUse">
        <path d="M0 18A9 9 0 0 1 18 18" fill="none" stroke="#b8523a" strokeWidth="2.2" />
        <path d="M-9 9A9 9 0 0 1 9 9M9 9A9 9 0 0 1 27 9" fill="none" stroke="#b8523a" strokeWidth="1.1" opacity="0.65" />
      </pattern>
    </defs>

    {/* 編織流蘇繩結 */}
    <path d="M110 8 98 16 102 28 110 33 118 28 122 16Z" fill="#e3c58f" stroke="#a97a3e" strokeWidth="2" strokeLinejoin="round" />
    <path d="M98 16 90 12M122 16 130 12" stroke="#b8894a" strokeWidth="3" strokeLinecap="round" />
    <circle cx="110" cy="37" r="7" fill="#d9b36a" stroke="#a97a3e" strokeWidth="2" />
    <path d="M104 44C100 52 95 57 92 64M116 44C120 52 125 57 128 64" fill="none" stroke="#b8894a" strokeWidth="3" strokeLinecap="round" />
    <circle cx="92" cy="67" r="3" fill="#c2a675" />
    <circle cx="128" cy="67" r="3" fill="#c2a675" />

    {/* 書籤紙身與燕尾 */}
    <path
      d="M34 34Q34 26 42 26H178Q186 26 186 34V410L162 398 138 410 114 398 90 410 66 398 42 410Z"
      fill={`url(#${paperId})`}
      stroke="#c9a774"
      strokeWidth="2.5"
    />
    <circle cx="110" cy="45" r="5" fill="#f8ecd6" stroke="#b8894a" strokeWidth="2" />

    {/* 沖繩赤瓦紋樣邊框 */}
    <rect x="40" y="55" width="140" height="340" rx="9" fill="none" stroke={`url(#${tileId})`} strokeWidth="8" />
    <rect x="44" y="59" width="132" height="332" rx="6" fill="none" stroke="#b8523a" strokeWidth="1.2" opacity="0.55" />

    {/* 直排題字 */}
    {OKINAWA_INN_BOOKMARK.verticalTitle.map((column, columnIndex) => (
      <g key={`inn-title-${columnIndex}`}>
        {column.map((glyph, glyphIndex) => (
          <text
            key={`inn-title-${columnIndex}-${glyphIndex}`}
            x={160 - columnIndex * 26}
            y={82 + glyphIndex * (columnIndex === 0 ? 26 : 24)}
            fontSize={columnIndex === 0 ? 25 : 21}
            fontWeight={700}
            fill={columnIndex === 0 ? '#4a2c1c' : '#6b4226'}
            textAnchor="middle"
            fontFamily="'Noto Serif JP', 'Yu Mincho', serif"
          >{glyph}</text>
        ))}
      </g>
    ))}

    {/* 沖繩三線琴：木質琴頸＋蛇皮紋琴身 */}
    <g>
      <rect x="95" y="186" width="30" height="20" rx="6" fill="#7a5638" stroke="#5c3d24" strokeWidth="2" />
      <line x1="97" y1="191" x2="88" y2="186" stroke="#5c3d24" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="97" y1="197" x2="86" y2="195" stroke="#5c3d24" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="123" y1="191" x2="132" y2="186" stroke="#5c3d24" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="102" y="202" width="16" height="106" rx="5" fill={`url(#${neckId})`} stroke="#5c3d24" strokeWidth="2.5" />
      <rect x="104" y="206" width="3" height="98" fill="#e0b783" opacity="0.55" />
      <rect x="72" y="296" width="76" height="94" rx="21" fill="#8a4a2f" stroke="#5c3d24" strokeWidth="3" />
      <rect x="80" y="304" width="60" height="78" rx="15" fill={`url(#${snakeId})`} stroke="#6b4226" strokeWidth="1.5" />
      <circle cx="110" cy="340" r="13" fill="#3c2818" stroke="#c8a06a" strokeWidth="2" />
      <circle cx="110" cy="340" r="6" fill="#e6cfa0" opacity="0.65" />
      <rect x="91" y="362" width="38" height="6" rx="3" fill="#5c3d24" />
      <line x1="104" y1="198" x2="104" y2="364" stroke="#fff6e2" strokeWidth="1" opacity="0.9" />
      <line x1="110" y1="198" x2="110" y2="364" stroke="#fff6e2" strokeWidth="1" opacity="0.9" />
      <line x1="116" y1="198" x2="116" y2="364" stroke="#fff6e2" strokeWidth="1" opacity="0.9" />
    </g>

    {/* 底部朱印與流蘇墜飾 */}
    <rect x="60" y="366" width="20" height="20" rx="3" fill="#b8523a" opacity="0.9" />
    <path d="M66 371h8v10h-8z" fill="none" stroke="#fdf0d5" strokeWidth="1.6" />
    <path d="M138 368 146 376 154 368" fill="none" stroke="#b8894a" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M146 376v16" stroke="#b8894a" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="146" cy="394" r="3" fill="#c2a675" />
  </svg>;
}
