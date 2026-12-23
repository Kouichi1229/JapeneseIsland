'use client';

import type { CharacterOutfit } from '../../types';
import { SKIN, ThumbShell } from './CosmeticThumbShared';

export function OutfitThumb({ outfit }: { outfit: CharacterOutfit }) {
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
    case 'kariyushi':
      base = '#5aa6c9'; collar = '#f4f1e8'; belt = '#2f4668';
      pattern = <>
        <circle cx="24" cy="35" r="2.4" fill="#d94a38" />
        <circle cx="39" cy="32" r="2.6" fill="#e86a5a" />
        <circle cx="32" cy="44" r="2.2" fill="#d94a38" />
        <circle cx="45" cy="42" r="1.8" fill="#f2c46a" />
      </>;
      extra = <>
        <path d="M27 24l5 7 5-7" fill="none" stroke="#f4f1e8" strokeWidth="2.4" />
        <rect x="35" y="40" width="7" height="6" rx="1.2" fill="#f4f1e8" fillOpacity="0.75" />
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

