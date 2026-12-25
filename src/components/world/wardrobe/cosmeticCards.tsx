'use client';

/** 換裝台共用的化妝品卡片與五官預覽縮圖。 */
import type { CharacterMouthStyle } from '../../../types';
import { GameIcon } from '../../ui/GameIcons';

export function CosmeticCard({
  selected,
  locked,
  label,
  hint,
  thumbnail,
  onClick,
  eventLimited,
  wide,
}: {
  selected: boolean;
  locked?: boolean;
  label: string;
  hint?: string;
  thumbnail: React.ReactNode;
  onClick: () => void;
  eventLimited?: boolean;
  wide?: boolean;
}) {
  return <button
    type="button"
    disabled={locked}
    title={hint}
    data-event-limited={eventLimited ? 'true' : undefined}
    onClick={onClick}
    className={`cosmetic-card ${wide ? 'w-[7.5rem]' : 'w-28'} shrink-0 snap-start ${selected ? 'selected' : ''} ${locked ? 'locked' : ''}`}
  >
    <span className="cosmetic-card-thumb relative block h-16 w-full overflow-hidden rounded-xl">
      {thumbnail}
      {locked && <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white/90 shadow-sm"><GameIcon name="lock" size={12} /></span>}
    </span>
    <span className="line-clamp-2 w-full text-center text-[11px] font-bold leading-tight">{label}</span>
    {locked && hint && <span className="line-clamp-2 w-full text-center text-[9px] font-medium leading-tight text-stone-500">{hint}</span>}
  </button>;
}

/** 動森風無眼白大眼：左右對稱的雙眼＋眉型預覽，對應 ChibiHeadAndHair 的 eyeStyle 1～4。 */
export function EyeStyleThumb({ index }: { index: number }) {
  const style = Math.max(1, Math.min(4, index + 1));
  const gradientId = `eye-preview-gradient-${style}`;
  const gradient = style === 3
    ? ['#5a7fc0', '#2f4b7c', '#16253f']
    : style === 4
      ? ['#f0b85a', '#c98a2e', '#5f3510']
      : ['#a8703f', '#6b4423', '#3a2112'];

  return <svg viewBox="0 0 200 112" className="mx-auto block h-full w-full" aria-hidden="true">
    <defs>
      <radialGradient id={gradientId} cx="36%" cy="28%" r="80%">
        <stop offset="0%" stopColor={gradient[0]} />
        <stop offset="62%" stopColor={gradient[1]} />
        <stop offset="100%" stopColor={gradient[2]} />
      </radialGradient>
    </defs>
    <g transform="translate(58 64)">
      <EyePreviewShape style={style} gradientId={gradientId} />
    </g>
    <g transform="translate(142 64) scale(-1 1)">
      <EyePreviewShape style={style} gradientId={gradientId} />
    </g>
  </svg>;
}

function EyePreviewShape({ style, gradientId }: { style: number; gradientId: string }) {
  const fill = `url(#${gradientId})`;
  return <>
    {style === 1 && <>
      <ellipse cx="0" cy="-1" rx="20" ry="22" fill={fill} stroke="#4a3525" strokeWidth="2.4" />
      <circle cx="-7" cy="-9" r="6.5" fill="#ffffff" opacity="0.95" />
      <path d="M-24,-29 Q-6,-38 20,-33" fill="none" stroke="#4a3525" strokeWidth="4.4" strokeLinecap="round" />
    </>}

    {style === 2 && <>
      <ellipse cx="0" cy="-2" rx="22" ry="23" fill={fill} stroke="#4a3525" strokeWidth="2.2" />
      <circle cx="-8" cy="-10" r="8" fill="#ffffff" opacity="0.96" />
      <circle cx="7" cy="6" r="3.6" fill="#ffffff" opacity="0.88" />
      <path d="M-22,-21 l-6,-7 M20,-20 l6,-7" fill="none" stroke="#4a3525" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M-23,-33 Q0,-43 23,-33" fill="none" stroke="#4a3525" strokeWidth="4.2" strokeLinecap="round" />
    </>}

    {style === 3 && <>
      <path d="M-24,-4 A24,24 0 0 0 24,-4 Z" fill={fill} stroke="#4a3525" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M-27,-5 H27" fill="none" stroke="#1c2c4a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="-8" cy="1" r="4.8" fill="#ffffff" opacity="0.92" />
      <path d="M-26,-38 L24,-30" fill="none" stroke="#4a3525" strokeWidth="4.6" strokeLinecap="round" />
    </>}

    {style === 4 && <>
      <path d="M-26,-8 Q-6,-20 22,0 Q4,16 -14,10 Q-24,6 -26,-8 Z" fill={fill} stroke="#4a3525" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M-35,-16 L-28,-9 Q-2,-23 24,-1" fill="none" stroke="#4a3525" strokeWidth="3.8" strokeLinecap="round" />
      <circle cx="-10" cy="-6" r="4.4" fill="#ffffff" opacity="0.9" />
      <path d="M-27,-31 L-2,-40 L24,-33" fill="none" stroke="#4a3525" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    </>}
  </>;
}

/** 四款日系線條嘴型預覽，與 ChibiHeadAndHair 的 mouthStyle 一一對應。 */
export function MouthStyleThumb({ style }: { style: CharacterMouthStyle }) {
  return <span className="flex h-full w-full items-center justify-center" aria-hidden="true">
    <svg viewBox="0 0 32 32" className="h-9 w-9">
      <g fill="none" stroke="#5b4636" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {style === 1 && <path d="M8 14 Q16 22 24 14" />}
        {style === 2 && <>
          <path d="M7 14 Q11.5 19.5 16 14" />
          <path d="M16 14 Q20.5 19.5 25 14" />
        </>}
        {style === 3 && <path d="M10 13 Q16 24 22 13 Z" fill="#8a5a48" />}
        {style === 4 && <path d="M9 16 Q16 13 23 16" />}
      </g>
    </svg>
  </span>;
}
