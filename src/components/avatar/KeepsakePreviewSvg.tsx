'use client';

/**
 * 衣櫃「✨ 裝飾品」定情信物縮圖 SVG（原創手繪風）。
 *
 * 目前只有レン的小太陽玻璃風鈴有專屬插圖，讓圖鑑與 3D 實物一致呈現
 * 「琥珀金玻璃球＋8 道太陽光芒＋淡金和紙短冊」；其餘信物沿用 emoji 縮圖。
 */
import React from 'react';

/** 8 道太陽光芒：交替長短、略帶波浪的三角火焰，繞球體等角排列。 */
const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

export function RenSunChimeSvg({ className = 'h-full w-full' }: { className?: string }) {
  const uid = `chime${React.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return <svg
    className={className}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <radialGradient id={`${uid}-glass`} cx="36%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#fff3c9" />
        <stop offset="42%" stopColor="#ffb63d" />
        <stop offset="100%" stopColor="#e07d12" />
      </radialGradient>
      <linearGradient id={`${uid}-ray`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#ffe6a1" />
        <stop offset="60%" stopColor="#f9a92b" />
        <stop offset="100%" stopColor="#d9820f" />
      </linearGradient>
      <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0%" stopColor="#fff2b8" />
        <stop offset="55%" stopColor="#e8b13c" />
        <stop offset="100%" stopColor="#b97c15" />
      </linearGradient>
      <linearGradient id={`${uid}-washi`} x1="0" y1="0" x2="0.7" y2="1">
        <stop offset="0%" stopColor="#fffbe8" />
        <stop offset="100%" stopColor="#f3e3ac" />
      </linearGradient>
    </defs>

    <path d="M32 3.5v6.2" stroke="#c99a3f" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="32" cy="11.6" r="3" stroke={`url(#${uid}-gold)`} strokeWidth="1.8" />

    <g transform="translate(32 31)">
      {RAYS.map((angle, index) => <path
        key={angle}
        d={index % 2 === 0
          ? 'M0 -23.5 Q2.4 -17 5 -13.6 L-5 -13.6 Q-2.4 -17 0 -23.5 Z'
          : 'M0 -20.5 Q2.2 -16 4.4 -13.6 L-4.4 -13.6 Q-2.2 -16 0 -20.5 Z'}
        fill={`url(#${uid}-ray)`}
        stroke="#d98a1a"
        strokeWidth="0.9"
        strokeLinejoin="round"
        transform={`rotate(${angle})`}
      />)}
      <circle r="14" fill={`url(#${uid}-glass)`} stroke="#cf7f12" strokeWidth="1.3" />
      <circle r="7.6" fill="#fff0c0" opacity="0.55" />
      <ellipse cx="-4.6" cy="-5.4" rx="4.2" ry="3.1" fill="#fffdf2" opacity="0.72" transform="rotate(-24 -4.6 -5.4)" />
      <path d="M-9.6 9.6a12 12 0 0 0 19.2 0" stroke={`url(#${uid}-gold)`} strokeWidth="1.8" strokeLinecap="round" />
    </g>

    <circle cx="32" cy="47.4" r="2" fill={`url(#${uid}-gold)`} />
    <path d="M32 49.4v2.4" stroke="#c99a3f" strokeWidth="1.2" strokeLinecap="round" />
    <rect x="27.4" y="51.4" width="9.2" height="11.4" rx="1.4" fill={`url(#${uid}-washi)`} stroke="#d8ad4a" strokeWidth="1.1" />
    <circle cx="30.2" cy="54.4" r="0.9" fill="#f7d478" />
    <circle cx="34" cy="57.6" r="0.7" fill="#f7d478" />
    <circle cx="30.6" cy="60.4" r="0.6" fill="#f7d478" />
  </svg>;
}

export default RenSunChimeSvg;
