/**
 * 心動劇場 CG 疊層專用的原創小圖標（純 SVG，跟隨 currentColor）。
 *
 * 以櫻花拍立得愛心、閉眼與對話氣泡三個手繪線條圖形，取代先前的裝飾 emoji。
 */
type GlyphProps = { size?: number; className?: string };

export function CgMemoryGlyph({ size = 14, className }: GlyphProps) {
  return <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <rect x="3.4" y="3.2" width="17.2" height="17.6" rx="2.6" stroke="currentColor" strokeWidth="1.5" />
    <rect x="6" y="5.9" width="12" height="9" rx="1.4" fill="currentColor" opacity="0.16" />
    <path
      d="M12 13.4c-1.7-1.1-2.7-2-2.7-3.1 0-.8.6-1.4 1.4-1.4.5 0 1 .3 1.3.7.3-.4.8-.7 1.3-.7.8 0 1.4.6 1.4 1.4 0 1.1-1 2-2.7 3.1Z"
      fill="currentColor"
    />
    <circle cx="17.1" cy="17.6" r="0.95" fill="currentColor" opacity="0.55" />
    <circle cx="19" cy="18.9" r="0.95" fill="currentColor" opacity="0.4" />
    <circle cx="15.2" cy="18.9" r="0.95" fill="currentColor" opacity="0.4" />
  </svg>;
}

export function HideSubtitleGlyph({ size = 14, className }: GlyphProps) {
  return <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M3.4 10.4c2.5 2.7 5.4 4 8.6 4s6.1-1.3 8.6-4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path d="M4.6 13.1 2.9 15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M9.3 14.7 8.4 17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M14.7 14.7 15.6 17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M19.4 13.1 21.1 15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>;
}

export function ShowSubtitleGlyph({ size = 14, className }: GlyphProps) {
  return <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M4 4.6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8.2L7.4 20v-3.4H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <ellipse cx="12" cy="10.6" rx="3" ry="2.3" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="12" cy="10.6" r="1.05" fill="currentColor" />
  </svg>;
}
