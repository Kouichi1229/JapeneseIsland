'use client';

import type { CharacterHairColor, CharacterHairstyle, CharacterHeadwear, CharacterOutfit, CharacterPet } from '../../types';

export type CosmeticThumbKind = 'hair' | 'headwear' | 'outfit' | 'pet';

export interface CosmeticThumbnailProps {
  kind: CosmeticThumbKind;
  value: string;
  hairColor?: string;
  className?: string;
}

const SKIN = '#f4cba7';
const INK = '#3b332b';

function ThumbShell({ children, tint = '#fffaf0' }: { children: React.ReactNode; tint?: string }) {
  return <svg viewBox="0 0 64 64" className="h-full w-full" role="img" aria-hidden="true">
    <rect x="1" y="1" width="62" height="62" rx="16" fill={tint} stroke="#e7d9bf" strokeWidth="1.4" />
    <circle cx="32" cy="33" r="24" fill="#ffffff" fillOpacity="0.45" />
    {children}
  </svg>;
}

function ChibiHead({ hair }: { hair?: React.ReactNode }) {
  return <g>
    <circle cx="32" cy="35" r="16.5" fill={SKIN} />
    <circle cx="24" cy="41" r="2.2" fill="#f4a3a3" fillOpacity="0.55" />
    <circle cx="40" cy="41" r="2.2" fill="#f4a3a3" fillOpacity="0.55" />
    <circle cx="26" cy="37" r="1.35" fill={INK} />
    <circle cx="38" cy="37" r="1.35" fill={INK} />
    <path d="M29 42c1.6 1.3 4.4 1.3 6 0" fill="none" stroke="#c8403f" strokeWidth="1.5" strokeLinecap="round" />
    {hair}
  </g>;
}

function HairThumb({ style, color }: { style: CharacterHairstyle; color: string }) {
  const dark = '#00000022';
  const accent = '#e0647d';
  let hair: React.ReactNode = null;
  switch (style) {
    case 'short':
      hair = <>
        <path d="M14 36C14 21 22 16 32 16c10 0 18 5 18 20-1.5-5-3.5-8-5.5-9-1.5 3-3.5 5-6 6-1-3-3-5-5-6.5-1.5 3-3.5 5-6 6.5-2.5-1-4.5-3-6-6-2 1-4 4-5.5 9z" fill={color} />
        <path d="M22 21c3-2.6 6-3.8 10-3.8s7 1.2 10 3.8c-3 .9-6 1.3-10 1.3s-7-.4-10-1.3z" fill={dark} />
        <path d="M15 31c0 4 1 7 3 9 1-3 1-6 0-9z" fill={color} />
        <path d="M49 31c0 4-1 7-3 9-1-3-1-6 0-9z" fill={color} />
      </>;
      break;
    case 'parted':
      hair = <>
        <path d="M13 36c0-13 8.5-21 19-21s19 8 19 21c-1.5-5-4-9-7-11.5-1.5 3-3.5 5.5-6 7.5-1.5 2-2.5 4-3 6.5-1-2.5-2-4.5-3.5-6.5-2.5-2-4.5-4.5-6-7.5-3 2.5-5.5 6.5-7 11.5z" fill={color} />
        <path d="M28 17l4 6 4-6" fill="none" stroke={dark} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M15 31c0 4 1 7 3 9 1-3 1-6 0-9z" fill={color} />
        <path d="M49 31c0 4-1 7-3 9-1-3-1-6 0-9z" fill={color} />
      </>;
      break;
    case 'spiky':
      hair = <>
        <path d="M13 38 17 22l3 6 3-14 4 10 5-13 5 13 4-10 3 14 3-6 4 16c-5-7-11-10-19-10s-14 3-19 10z" fill={color} />
        <path d="M20 24l3 5 2-7zM31 18l2 7 2-6zM41 20l2 6 3-5z" fill={dark} />
      </>;
      break;
    case 'samurai':
      hair = <>
        <path d="M14 36C14 21 22 16 32 16c10 0 18 5 18 20-2-5-4-8-6-9-2 3-6 5-12 5s-10-2-12-5c-2 1-4 4-6 9z" fill={color} />
        <circle cx="32" cy="11" r="5.5" fill={color} />
        <path d="M26 13h12" stroke={dark} strokeWidth="2" strokeLinecap="round" />
      </>;
      break;
    case 'bob':
      hair = <>
        {/* 齊劉海只蓋到眉毛上方，中央露出眼睛與腮紅。 */}
        <path d="M12 35c0-13 9-21 20-21s20 8 20 21c0 9-4 16-10 18l-3-23H25l-3 23c-6-2-10-9-10-18z" fill={color} />
        <path d="M19 21c4-4 8-5 13-5s9 1 13 5c-4 1-8 2-13 2s-9-1-13-2z" fill={dark} />
        <path d="M20 20c3 4 7 6 12 6s9-2 12-6c-1 4-2 6-4 7-2-2-5-3-8-3s-6 1-8 3c-2-1-3-3-4-7z" fill={color} />
      </>;
      break;
    case 'ponytail':
      hair = <>
        <path d="M16 34c0-11 7-18 17-18s17 7 17 18c-2-5-5-8-8-8-1-4-4-6-9-6s-8 2-9 6c-3 0-6 3-8 8z" fill={color} />
        <path d="M48 25c6 4 8 11 5 19-1 4-4 7-7 8 2-6 1-12-2-17 2-3 3-6 4-10z" fill={color} />
        <path d="M47 26c-1-3-2-6-4-8 4 1 7 3 8 6-1 1-2 1-4 2z" fill={accent} />
        <path d="M22 20c3-3 6-4 10-4s7 1 10 4c-3 1-6 2-10 2s-7-1-10-2z" fill={dark} />
      </>;
      break;
    case 'buns':
      hair = <>
        <circle cx="17" cy="19" r="8" fill={color} />
        <circle cx="47" cy="19" r="8" fill={color} />
        <circle cx="17" cy="19" r="3.6" fill={dark} />
        <circle cx="47" cy="19" r="3.6" fill={dark} />
        <path d="M16 34c0-11 7-18 17-18s17 7 17 18c-2-5-5-8-8-8-1-4-4-6-9-6s-8 2-9 6c-3 0-6 3-8 8z" fill={color} />
        <path d="M22 20c3-3 6-4 10-4s7 1 10 4c-3 1-6 2-10 2s-7-1-10-2z" fill={dark} />
      </>;
      break;
    case 'twintails':
      hair = <>
        <path d="M16 34c0-11 7-18 17-18s17 7 17 18c-2-5-5-8-8-8-1-4-4-6-9-6s-8 2-9 6c-3 0-6 3-8 8z" fill={color} />
        <path d="M14 28c-5 5-6 13-2 20 2 4 5 6 8 7-3-6-3-13 0-19-3-2-5-5-6-8z" fill={color} />
        <path d="M50 28c5 5 6 13 2 20-2 4-5 6-8 7 3-6 3-13 0-19 3-2 5-5 6-8z" fill={color} />
        <circle cx="15" cy="28" r="3.4" fill={accent} />
        <circle cx="49" cy="28" r="3.4" fill={accent} />
        <path d="M22 20c3-3 6-4 10-4s7 1 10 4c-3 1-6 2-10 2s-7-1-10-2z" fill={dark} />
      </>;
      break;
    case 'ronin':
      hair = <>
        <path d="M14 36C14 21 22 16 32 16c10 0 18 5 18 20-2-5-4-8-6-9-2 3-6 5-12 5s-10-2-12-5c-2 1-4 4-6 9z" fill={color} />
        <path d="M42 15c8 4 12 12 10 22-1 5-4 9-8 11 3-8 2-16-2-22-2-3-4-5-7-7 3-1 5-2 7-4z" fill={color} />
        <path d="M43 16c2 2 4 4 5 6" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
        <path d="M22 20c3-3 6-4 10-4s7 1 10 4c-3 1-6 2-10 2s-7-1-10-2z" fill={dark} />
      </>;
      break;
    case 'fox_ears':
      hair = <>
        <path d="M18 24 20 7l10 9zM46 24 44 7l-10 9z" fill={color} />
        <path d="M21 21l1-8 5 5zM43 21l-1-8-5 5z" fill="#fbcfe8" />
        <path d="M14 36C14 21 22 16 32 16c10 0 18 5 18 20-1.5-5-3.5-8-5.5-9-1.5 3-3.5 5-6 6-1-3-3-5-5-6.5-1.5 3-3.5 5-6 6.5-2.5-1-4.5-3-6-6-2 1-4 4-5.5 9z" fill={color} />
        <path d="M22 21c3-2.6 6-3.8 10-3.8s7 1.2 10 3.8c-3 .9-6 1.3-10 1.3s-7-.4-10-1.3z" fill={dark} />
      </>;
      break;
    case 'hime':
      hair = <>
        <path d="M12 36c0-13 9-21 20-21s20 8 20 21c-1-6-2-9-4-11-3 3-8 5-16 5s-13-2-16-5c-2 2-3 5-4 11z" fill={color} />
        <rect x="12" y="24" width="7" height="28" rx="2.4" fill={color} />
        <rect x="45" y="24" width="7" height="28" rx="2.4" fill={color} />
        <path d="M19 21c3 4 8 6 13 6s10-2 13-6c-1 5-2 8-4 10-2-2-5-4-9-4s-7 2-9 4c-2-2-3-5-4-10z" fill={color} />
        <circle cx="14" cy="22" r="2.6" fill="#fbbf24" />
        <circle cx="50" cy="22" r="2.6" fill="#fbbf24" />
      </>;
      break;
    case 'braids':
      hair = <>
        <path d="M14 36C14 21 22 16 32 16c10 0 18 5 18 20-2-5-4-8-6-9-2 3-6 5-12 5s-10-2-12-5c-2 1-4 4-6 9z" fill={color} />
        <path d="M22 20c3-3 6-4 10-4s7 1 10 4c-3 1-6 2-10 2s-7-1-10-2z" fill={dark} />
        {[0, 1, 2, 3].map((step) => <circle key={`bl-${step}`} cx={step % 2 ? 11 : 13} cy={34 + step * 6} r="4" fill={color} />)}
        {[0, 1, 2, 3].map((step) => <circle key={`br-${step}`} cx={step % 2 ? 53 : 51} cy={34 + step * 6} r="4" fill={color} />)}
        <circle cx="12" cy="55" r="3" fill="#ef4444" />
        <circle cx="52" cy="55" r="3" fill="#ef4444" />
      </>;
      break;
  }
  return <ThumbShell tint="#fdf6ea"><ChibiHead hair={hair} /></ThumbShell>;
}

function HeadwearThumb({ kind }: { kind: CharacterHeadwear }) {
  const head = <ChibiHead />;
  let item: React.ReactNode = null;
  switch (kind) {
    case 'none':
      item = <>
        <circle cx="32" cy="20" r="9" fill="none" stroke="#b9a98d" strokeWidth="1.6" strokeDasharray="3 3" />
        <path d="M25 13l14 14" stroke="#b9a98d" strokeWidth="1.6" strokeLinecap="round" />
      </>;
      break;
    case 'straw-hat':
      item = <>
        <ellipse cx="32" cy="22" rx="24" ry="7" fill="#d9a04f" stroke="#b98232" strokeWidth="1.2" />
        <path d="M20 22c1-8 5-12 12-12s11 4 12 12z" fill="#e5b267" stroke="#c48c3c" strokeWidth="1.2" />
        <rect x="20" y="20" width="24" height="4" rx="2" fill="#b5473c" />
      </>;
      break;
    case 'headband':
      item = <>
        <path d="M17 28c2-9 8-14 15-14s13 5 15 14" fill="none" stroke="#c34a3e" strokeWidth="5" strokeLinecap="round" />
        <path d="M17 27l-6 4 3 5 6-3z" fill="#c34a3e" />
      </>;
      break;
    case 'fox-mask':
      // 預設頭飾是能面（小面）：象牙白鵝蛋臉、中分烏黑髮線、殿上引眉與朱紅小口。
      item = <>
        <ellipse cx="32" cy="31" rx="12" ry="14.5" fill="#f4ead5" stroke="#d9c9a8" strokeWidth="1.1" />
        <path d="M20 28c0-11 5-16 12-16s12 5 12 16c-2-4-5-6-8-7-1 3-4 4-8 3-2 0-4 1-8 4z" fill="#1f1e24" />
        <path d="M32 13c-1.2 3-1.4 6-.6 9" stroke="#f4ead5" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        <path d="M24.5 26c1.7-1 3.6-1 5.2 0M34.3 26c1.7-1 3.6-1 5.2 0" stroke="#2a2421" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <path d="M26 31.5c1.3-.6 2.9-.6 4.2 0M33.8 31.5c1.3-.6 2.9-.6 4.2 0" stroke="#2a2421" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        <ellipse cx="32" cy="38.5" rx="2.6" ry="1.5" fill="#c93b3b" />
      </>;
      break;
    case 'fushimi-fox-mask':
      item = <>
        <path d="M20 22l2-10 7 6 6-7 6 7 7-6 2 10c2 8-2 15-12 18-10-3-14-10-12-18z" fill="#fffdf7" stroke="#c8453a" strokeWidth="1.4" />
        <path d="M24 22l-1-6 4 4zM44 22l1-6-4 4z" fill="#c8453a" />
        <circle cx="27" cy="31" r="2" fill="#2c2731" />
        <circle cx="37" cy="31" r="2" fill="#2c2731" />
        <path d="M29 38c1.5-1.2 4.5-1.2 6 0" fill="none" stroke="#c8453a" strokeWidth="1.5" strokeLinecap="round" />
      </>;
      break;
    case 'sakura-pin':
      item = <>
        {[0, 72, 144, 216, 288].map((angle) => <ellipse key={angle} cx="44" cy="18" rx="5" ry="3.2" fill="#f4a6bd" transform={`rotate(${angle} 44 18)`} />)}
        <circle cx="44" cy="18" r="2.2" fill="#f6d76b" />
      </>;
      break;
    case 'samurai-topknot':
      item = <>
        <path d="M24 18c2-5 14-5 16 0 1 4-2 7-8 7s-9-3-8-7z" fill="#26232e" />
        <path d="M30 12c0-4 4-6 4-2 1-4 4-2 2 2z" fill="#221f28" />
      </>;
      break;
    case 'gold-kabuto':
      item = <>
        <path d="M15 24c1-10 8-15 17-15s16 5 17 15z" fill="#e6b32e" stroke="#b98a1e" strokeWidth="1.2" />
        <path d="M14 24c3 6 10 9 18 9s15-3 18-9l-4 3c-4 3-9 4-14 4s-10-1-14-4z" fill="#c99a24" />
        <path d="M30 10c-6-6-10-6-13-4 4 0 7 2 9 5zM34 10c6-6 10-6 13-4-4 0-7 2-9 5z" fill="#f6d35a" />
        <circle cx="32" cy="16" r="2.4" fill="#f8dd6d" />
      </>;
      break;
    case 'ninja-hood':
      item = <>
        <path d="M16 32c0-11 7-18 16-18s16 7 16 18c0 3-1 5-2 7H18c-1-2-2-4-2-7z" fill="#20242f" />
        <rect x="18" y="29" width="28" height="7" rx="3.5" fill="#f4cba7" />
        <circle cx="26" cy="32.5" r="1.3" fill={INK} />
        <circle cx="38" cy="32.5" r="1.3" fill={INK} />
      </>;
      break;
    case 'fuji-crown':
      item = <>
        <path d="M18 22l7-12 7 8 7-8 7 12z" fill="#3f7fbe" stroke="#2f6295" strokeWidth="1.2" />
        <path d="M25 10l4 5 3-2 3 2 4-5-3 10H28z" fill="#fbfdff" />
        <rect x="17" y="22" width="30" height="5" rx="2.5" fill="#f6d05a" />
      </>;
      break;
    case 'momiji-hairpin':
      item = <>
        <path d="M42 8l4 6 7-2-3 7 6 4-7 2 1 7-6-4-5 5-1-7-7-1 5-5-3-6 7 2z" fill="#e2582f" />
        <path d="M44 28v10" stroke="#8a5a3b" strokeWidth="2" strokeLinecap="round" />
      </>;
      break;
    case 'shirasagi-kabuto':
      item = <>
        <path d="M15 24c1-10 8-15 17-15s16 5 17 15z" fill="#fbf8f1" stroke="#d9d2c3" strokeWidth="1.2" />
        <path d="M16 24c3 5 9 8 16 8s13-3 16-8l-3 2c-4 2-8 3-13 3s-9-1-13-3z" fill="#f3efe4" />
        <path d="M26 14c0-6 6-9 6-3 0-6 6-3 6 3" fill="none" stroke="#e8c04c" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="32" cy="15" r="2" fill="#f2cf62" />
      </>;
      break;
    case 'lavender-wreath':
      item = <>
        <path d="M16 30c0-10 7-16 16-16s16 6 16 16" fill="none" stroke="#7f9b5c" strokeWidth="4" strokeLinecap="round" />
        {[19, 25, 31, 37, 43, 47].map((x, index) => <circle key={x} cx={x} cy={18 + (index % 2) * 5} r="3" fill={index % 2 ? '#b9a0e0' : '#a48ad6'} />)}
      </>;
      break;
    case 'deer-antler':
      item = <>
        <path d="M24 20c-4-4-5-9-3-13 1 4 3 6 5 7-2-4-2-8 0-11 0 4 2 6 4 8M40 20c4-4 5-9 3-13-1 4-3 6-5 7 2-4 2-8 0-11 0 4-2 6-4 8" fill="none" stroke="#8a5f3c" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="24" cy="24" rx="5" ry="3" fill="#c99a6d" />
        <ellipse cx="40" cy="24" rx="5" ry="3" fill="#c99a6d" />
      </>;
      break;
    case 'edo-tenugui':
      item = <>
        <path d="M17 27c2-8 8-13 15-13s13 5 15 13" fill="none" stroke="#3f6fa8" strokeWidth="5" strokeLinecap="round" />
        <path d="M17 27l-5 3 2 5 5-3z" fill="#3f6fa8" />
        {[22, 28, 34, 40].map((x) => <path key={x} d={`M${x} 20l2 8`} stroke="#f4f7fb" strokeWidth="1.2" />)}
      </>;
      break;
    case 'silver-goggles':
      item = <>
        <path d="M17 28c2-8 8-13 15-13s13 5 15 13" fill="none" stroke="#9aa8b4" strokeWidth="3" strokeLinecap="round" />
        <circle cx="25" cy="29" r="6.5" fill="#cfe6f5" stroke="#9aa8b4" strokeWidth="2.2" />
        <circle cx="39" cy="29" r="6.5" fill="#cfe6f5" stroke="#9aa8b4" strokeWidth="2.2" />
        <path d="M31.5 29h1" stroke="#9aa8b4" strokeWidth="2.2" />
      </>;
      break;
    case 'snow-beanie':
      item = <>
        <path d="M16 28c0-10 7-16 16-16s16 6 16 16z" fill="#e9eef5" stroke="#cfd9e6" strokeWidth="1.2" />
        <rect x="16" y="26" width="32" height="6" rx="3" fill="#cfd9e6" />
        <circle cx="32" cy="9" r="4" fill="#f7fbff" />
        <rect x="37" y="20" width="8" height="7" rx="2" fill="#f2b64c" />
      </>;
      break;
    case 'bamboo-hat':
      item = <>
        <path d="M8 26c8-3 16-5 24-5s16 2 24 5c-5 4-14 6-24 6S13 30 8 26z" fill="#6f9a4e" stroke="#527a39" strokeWidth="1.2" />
        <path d="M18 25c2-9 7-13 14-13s12 4 14 13z" fill="#7fab5c" stroke="#527a39" strokeWidth="1.2" />
        <circle cx="32" cy="12" r="2" fill="#4f7236" />
      </>;
      break;
    case 'eboshi':
      item = <>
        <path d="M24 22c0-9 4-14 8-14s8 5 8 14c0 4-3 6-8 6s-8-2-8-6z" fill="#1d1c24" />
        <path d="M22 22c4 3 16 3 20 0l-2 5c-4 2-12 2-16 0z" fill="#23222b" />
        <circle cx="32" cy="11" r="2" fill="#c9a54a" />
      </>;
      break;
    case 'fuji-goraiko-crown':
      item = <>
        <path d="M19 23l6-10 7 6 7-6 6 10z" fill="#4a7fb5" stroke="#2f6295" strokeWidth="1.2" />
        <path d="M25 13l4 4 3-2 3 2 4-4-2 9H27z" fill="#fbfdff" />
        <rect x="17" y="22" width="30" height="5" rx="2.5" fill="#c9a54a" />
        <circle cx="32" cy="10" r="3" fill="#ffd75e" />
      </>;
      break;
    case 'sakura-wagashi':
      item = <>
        {[0, 72, 144, 216, 288].map((angle) => <ellipse key={angle} cx="42" cy="19" rx="6" ry="3.6" fill="#f7c3d2" transform={`rotate(${angle} 42 19)`} />)}
        <circle cx="42" cy="19" r="2.4" fill="#f3dd8e" />
        <path d="M39 25l6 5" stroke="#8aa86a" strokeWidth="2" strokeLinecap="round" />
      </>;
      break;
    default:
      item = null;
  }
  return <ThumbShell tint="#fdf3e3">{head}{item}</ThumbShell>;
}

function OutfitThumb({ outfit }: { outfit: CharacterOutfit }) {
  let base = '#f4f1e8';
  let collar = '#334b78';
  let belt = '#c9b184';
  let pattern: React.ReactNode = null;
  let extra: React.ReactNode = null;

  switch (outfit) {
    case 'indigo-haori':
      base = '#f6f3ec'; collar = '#2f4468'; belt = '#c9b184';
      extra = <path d="M27 28l5 8 5-8" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />;
      break;
    case 'sunset-hoodie':
      base = '#e07a3f'; collar = '#cf6a32'; belt = '#2f3545';
      extra = <>
        <path d="M22 27c2-8 8-11 10-11s8 3 10 11c-3 3-6 4-10 4s-7-1-10-4z" fill="#cf6a32" />
        <path d="M28 40h8v6h-8z" fill="#cf6a32" />
        <path d="M30 30v8M34 30v8" stroke="#fbf6ec" strokeWidth="1.2" />
      </>;
      break;
    case 'matcha-cape':
      base = '#f1e8cf'; collar = '#3f6b4d'; belt = '#4b4a55';
      extra = <>
        <path d="M18 27l8-7 6 4 6-4 8 7-4 22H22z" fill="#3f6b4d" fillOpacity="0.9" />
        <path d="M28 27l4 6 4-6" fill="none" stroke="#e8dfc6" strokeWidth="2" />
        <rect x="18" y="44" width="28" height="6" rx="3" fill="#8a5a3b" />
      </>;
      break;
    case 'miko':
      base = '#fbf8f1'; collar = '#c23b34'; belt = '#a92f2a';
      extra = <>
        <path d="M17 40h30l-3 14H20z" fill="#c23b34" />
        <path d="M27 27l5 8 5-8" fill="none" stroke="#ffffff" strokeWidth="2" />
        <path d="M22 42h20" stroke="#8f2622" strokeWidth="1.4" />
      </>;
      break;
    case 'furisode':
      base = '#eda3bb'; collar = '#f7cdd9'; belt = '#d9b45e';
      pattern = <>
        <circle cx="24" cy="36" r="2" fill="#fff3f6" />
        <circle cx="40" cy="33" r="2.4" fill="#d4698a" />
        <circle cx="34" cy="45" r="2" fill="#fff3f6" />
      </>;
      extra = <path d="M16 44c5 3 10 4 16 4s11-1 16-4" fill="none" stroke="#d9b45e" strokeWidth="4" />;
      break;
    case 'ninja':
      base = '#232733'; collar = '#e8ecf1'; belt = '#2f3545';
      extra = <path d="M27 27l5 8 5-8" fill="none" stroke="#e8ecf1" strokeWidth="2" />;
      break;
    case 'gold-haori':
      base = '#f6ecd6'; collar = '#d9b347'; belt = '#3a2f2a';
      extra = <>
        <path d="M24 27l4 24M40 27l-4 24" stroke="#d9b347" strokeWidth="5" />
        <circle cx="32" cy="34" r="3" fill="#b5473c" />
      </>;
      break;
    case 'shirakawa-cloak':
      base = '#e8dcc4'; collar = '#b59a6d'; belt = '#6b5a43';
      extra = <>
        <path d="M18 26l14 28 14-28-4 4-10 20-10-20z" fill="#b59a6d" />
        <path d="M22 28c3 3 7 4 10 4s7-1 10-4" fill="none" stroke="#fbf8f1" strokeWidth="3" />
      </>;
      break;
    case 'hakone-yukata':
      base = '#eef4fa'; collar = '#2f4668'; belt = '#2f4668';
      extra = <>
        {[24, 30, 36, 42].map((x) => <path key={x} d={`M${x} 28v24`} stroke="#5f88b8" strokeWidth="2" />)}
        <rect x="18" y="42" width="28" height="6" rx="3" fill="#2f4668" />
        <rect x="25" y="10" width="14" height="4" rx="2" fill="#fbfdff" />
      </>;
      break;
    case 'indigo-dye-haori':
      base = '#f4f1e8'; collar = '#26406b'; belt = '#1f3457';
      pattern = <>
        {[30, 38, 46].map((y) => <rect key={y} x="34" y={y} width="4" height="4" fill="#cfe0f2" transform={`rotate(45 36 ${y + 2})`} />)}
      </>;
      extra = <>
        <path d="M22 27l6 24M42 27l-6 24" stroke="#26406b" strokeWidth="6" />
        <path d="M28 27l4 6 4-6" fill="none" stroke="#f4f1e8" strokeWidth="2" />
      </>;
      break;
    default:
      break;
  }

  return <ThumbShell tint="#fbf2e6">
    <circle cx="32" cy="15" r="8" fill={SKIN} />
    <path d="M26 21h12v5H26z" fill={SKIN} />
    <path d="M20 25l12-4 12 4 5 29H15z" fill={base} stroke="#00000018" strokeWidth="1.2" />
    <path d="M27 24l5 9 5-9" fill="none" stroke={collar} strokeWidth="4" strokeLinejoin="round" />
    <rect x="17" y="43" width="30" height="6" rx="3" fill={belt} />
    {pattern}
    {extra}
    <path d="M22 52h20" stroke="#00000018" strokeWidth="2" />
  </ThumbShell>;
}

function PetThumb({ pet }: { pet: CharacterPet }) {
  let content: React.ReactNode = null;
  switch (pet) {
    case 'none':
      content = <>
        <circle cx="32" cy="34" r="16" fill="none" stroke="#b9a98d" strokeWidth="1.8" strokeDasharray="3 3" />
        <path d="M22 24l20 20" stroke="#b9a98d" strokeWidth="1.8" strokeLinecap="round" />
      </>;
      break;
    case 'shiba':
      content = <>
        <ellipse cx="32" cy="50" rx="17" ry="4" fill="#00000012" />
        <ellipse cx="32" cy="42" rx="15" ry="11" fill="#d98d4e" />
        <circle cx="32" cy="28" r="12" fill="#df9858" />
        <path d="M21 20l2-9 7 6zM43 20l-2-9-7 6z" fill="#b96e42" />
        <ellipse cx="32" cy="33" rx="6" ry="4.5" fill="#f7efdf" />
        <circle cx="27" cy="27" r="1.4" fill={INK} />
        <circle cx="37" cy="27" r="1.4" fill={INK} />
        <path d="M29 32c1.5-1 4.5-1 6 0" fill="none" stroke="#6b4226" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M46 38c6-2 7 4 3 7" fill="none" stroke="#e7b27a" strokeWidth="4" strokeLinecap="round" />
      </>;
      break;
    case 'rabbit':
      content = <>
        <ellipse cx="32" cy="50" rx="16" ry="4" fill="#00000012" />
        <ellipse cx="32" cy="42" rx="14" ry="10" fill="#f6f1e7" />
        <circle cx="32" cy="29" r="11" fill="#fffaf2" />
        <ellipse cx="27" cy="14" rx="3.5" ry="9" fill="#f8ecdf" transform="rotate(-10 27 14)" />
        <ellipse cx="37" cy="14" rx="3.5" ry="9" fill="#f8ecdf" transform="rotate(10 37 14)" />
        <circle cx="27.5" cy="28" r="1.4" fill={INK} />
        <circle cx="36.5" cy="28" r="1.4" fill={INK} />
        <path d="M30 33c1.2-1 2.8-1 4 0" fill="none" stroke="#e48f9c" strokeWidth="1.3" strokeLinecap="round" />
      </>;
      break;
    case 'seagull':
      content = <>
        <ellipse cx="32" cy="50" rx="16" ry="4" fill="#00000012" />
        <ellipse cx="32" cy="38" rx="13" ry="10" fill="#f8f6ee" />
        <circle cx="32" cy="26" r="9" fill="#fdfcf7" />
        <path d="M16 34c-4 1-6 4-5 7 5-1 8-3 10-6zM48 34c4 1 6 4 5 7-5-1-8-3-10-6z" fill="#dfe7e5" />
        <path d="M38 27l7 3-7 3z" fill="#e6a14b" />
        <circle cx="28" cy="25" r="1.3" fill={INK} />
        <circle cx="34" cy="25" r="1.3" fill={INK} />
      </>;
      break;
    case 'kitsune':
      content = <>
        <ellipse cx="32" cy="50" rx="16" ry="4" fill="#00000012" />
        <ellipse cx="32" cy="42" rx="14" ry="10" fill="#fff7ed" />
        <circle cx="32" cy="29" r="11" fill="#ffedd5" />
        <path d="M21 21l1-9 7 6zM43 21l-1-9-7 6z" fill="#ea580c" />
        <circle cx="27.5" cy="28" r="1.4" fill={INK} />
        <circle cx="36.5" cy="28" r="1.4" fill={INK} />
        <path d="M46 38c7-4 9 3 4 8-3 3-7 2-8-1 2-2 3-4 4-7z" fill="#fb923c" />
      </>;
      break;
    case 'matcha-bowl':
      content = <>
        <ellipse cx="32" cy="50" rx="17" ry="4" fill="#00000012" />
        <path d="M15 32h34l-4 16H19z" fill="#e8ddc4" stroke="#c9b184" strokeWidth="1.2" />
        <ellipse cx="32" cy="32" rx="17" ry="5" fill="#6f9e57" />
        <ellipse cx="32" cy="32" rx="13" ry="3.4" fill="#8fbf74" />
        <circle cx="27" cy="31" r="1.3" fill={INK} />
        <circle cx="37" cy="31" r="1.3" fill={INK} />
        <path d="M30 35c1.2-1 2.8-1 4 0" fill="none" stroke="#4b6b3b" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M25 22c-2-3 2-4 0-7M32 20c-2-3 2-4 0-7M39 22c-2-3 2-4 0-7" fill="none" stroke="#b9c9ae" strokeWidth="1.6" strokeLinecap="round" />
      </>;
      break;
    default:
      content = null;
  }
  return <ThumbShell tint="#f2f8ea">{content}</ThumbShell>;
}

export default function CosmeticThumbnail({ kind, value, hairColor = '#6b4226', className }: CosmeticThumbnailProps) {
  const body = kind === 'hair'
    ? <HairThumb style={value as CharacterHairstyle} color={hairColor} />
    : kind === 'headwear'
      ? <HeadwearThumb kind={value as CharacterHeadwear} />
      : kind === 'outfit'
        ? <OutfitThumb outfit={value as CharacterOutfit} />
        : <PetThumb pet={value as CharacterPet} />;
  return <span className={className ?? 'block h-full w-full'}>{body}</span>;
}
