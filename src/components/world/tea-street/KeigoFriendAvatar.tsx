'use client';

import { KEIGO_FRIEND_PALETTE } from '../../../data/keigo/friendLook';

/**
 * 同行朋友的圓形頭像徽章（2D 版）：配色全部取自 `friendLook.ts`，
 * 與街上 3D 女角同一套栗子棕 bob＋米色貝雷帽＋茜草紅絲巾。
 */
export default function KeigoFriendAvatar({
  size = 62,
  label,
}: {
  size?: number;
  label: string;
}) {
  const palette = KEIGO_FRIEND_PALETTE;
  return <svg
    className="keigo-friend-avatar"
    width={size}
    height={size}
    viewBox="0 0 64 64"
    role="img"
    aria-label={label}
  >
    <defs>
      <clipPath id="keigo-friend-avatar-clip">
        <circle cx="32" cy="32" r="30" />
      </clipPath>
    </defs>
    <circle cx="32" cy="32" r="30" fill={palette.cardigan} />
    <g clipPath="url(#keigo-friend-avatar-clip)">
      <path
        d="M12 31c0-12 9-21 20-21s20 9 20 21v17c0 2-2 3-4 2-1-6-3-9-3-14-4 4-9 6-13 6s-9-2-13-6c0 5-2 8-3 14-2 1-4 0-4-2z"
        fill={palette.hair}
      />
      <ellipse cx="32" cy="35" rx="13" ry="14" fill={palette.skin} />
      <path d="M19 31c0-8 5-13 13-13s13 5 13 13c-3-4-7-6-13-6s-10 2-13 6z" fill={palette.hair} />
      <ellipse cx="32" cy="17" rx="15" ry="7" fill={palette.beret} />
      <rect x="20" y="20" width="24" height="3" rx="1.5" fill={palette.beretBand} />
      <ellipse cx="26" cy="35" rx="2.1" ry="2.7" fill={palette.eye} />
      <ellipse cx="38" cy="35" rx="2.1" ry="2.7" fill={palette.eye} />
      <circle cx="22" cy="40" r="2.4" fill={palette.blush} opacity="0.7" />
      <circle cx="42" cy="40" r="2.4" fill={palette.blush} opacity="0.7" />
      <path d="M29 42c1.4 2 4.6 2 6 0" stroke={palette.eye} strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <path d="M20 48c6 4 18 4 24 0l3 7H17z" fill={palette.scarf} />
    </g>
    <circle cx="32" cy="32" r="30" fill="none" stroke={palette.bagBuckle} strokeWidth="2" />
  </svg>;
}
