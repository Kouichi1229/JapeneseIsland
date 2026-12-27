/**
 * 瀬長島刨冰攤位的原創 SVG 圖標（不使用 emoji）。
 *
 * 顏色沿用 `currentColor`，冰杯可依口味帶入冰山與淋醬色票。
 */
export function ShavedIceCupIcon({ size = 22, iceColor = '#a8dcf1', syrupColor = '#2f8fd0' }: {
  size?: number;
  iceColor?: string;
  syrupColor?: string;
}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6.4 9.6h11.2l-1.3 10.2a1.6 1.6 0 0 1-1.6 1.4H9.3a1.6 1.6 0 0 1-1.6-1.4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M12 3.2c2.6 1.1 4.6 3.3 4.6 6.4H7.4c0-3.1 2-5.3 4.6-6.4Z" fill={iceColor} stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M8.4 8.2c1-1.5 2-2.3 3.6-2.9 1 .5 1.9 1.2 2.6 2.1" stroke={syrupColor} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M8.2 13.4h7.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
  </svg>;
}

export function CoinIcon({ size = 15 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8.6" stroke="currentColor" strokeWidth="1.7" />
    <path d="M12 7.4v9.2M14.4 9.4c-.6-.7-1.5-1.1-2.4-1.1-1.5 0-2.6.8-2.6 2 0 1.3 1.1 1.8 2.6 2.1 1.6.3 2.6.8 2.6 2.1 0 1.2-1.1 2-2.6 2-.9 0-1.8-.4-2.4-1.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>;
}

export function IceCloseIcon({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>;
}

export function IceSparkIcon({ size = 12 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 3.4c.7 4.5 3.6 7.3 8.2 8.1-4.6.8-7.5 3.6-8.2 8.1-.7-4.5-3.6-7.3-8.2-8.1 4.6-.8 7.5-3.6 8.2-8.1Z" fill="currentColor" />
  </svg>;
}

export function MapReturnIcon({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 12.4 12 4l8 8.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6.4 11.4V20h11.2v-8.6" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
  </svg>;
}
