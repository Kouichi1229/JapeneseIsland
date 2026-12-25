'use client';

/**
 * 「心動相簿」按鈕圖標：和風櫻花拍立得＋愛心的原創 SVG（取代舊的 🖼️ emoji）。
 *
 * 白框拍立得微傾斜、內嵌粉色愛心，右上角別一朵五瓣櫻花；
 * 18px 縮圖仍保留清楚輪廓，配色與粉色和風膠囊按鈕同一組色票。
 */
const PETALS = [0, 72, 144, 216, 288];

export default function LoveAlbumIcon({ size = 18, className }: { size?: number; className?: string }) {
  return <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <g transform="rotate(-8 12 12)">
      <rect x="3.4" y="2.8" width="17.2" height="18.4" rx="2.6" fill="#fff6fb" stroke="#c2477a" strokeWidth="1.4" />
      <rect x="5.4" y="4.8" width="13.2" height="10.4" rx="1.5" fill="#ffe1ee" />
      <path
        d="M12 13.5c-2.9-2-4.4-3.4-4.4-5.1 0-1.2.9-2.1 2.1-2.1.9 0 1.7.5 2.3 1.4.6-.9 1.4-1.4 2.3-1.4 1.2 0 2.1.9 2.1 2.1 0 1.7-1.5 3.1-4.4 5.1z"
        fill="#f0608f"
      />
      <rect x="7.6" y="17.2" width="8.8" height="1.9" rx="0.95" fill="#f3a9c8" />
    </g>
    <g transform="translate(19.2 4.6)">
      {PETALS.map((angle) => <ellipse
        key={angle}
        cx="0"
        cy="-1.35"
        rx="1"
        ry="1.35"
        fill="#ffd3e4"
        stroke="#d4568a"
        strokeWidth="0.55"
        transform={`rotate(${angle})`}
      />)}
      <circle r="0.72" fill="#ffd76b" stroke="#d4568a" strokeWidth="0.4" />
    </g>
    <circle cx="5.4" cy="20.6" r="0.8" fill="#ffd76b" />
  </svg>;
}
