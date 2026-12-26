'use client';

/**
 * 戀愛心動島的原創和風互動小圖標（純 SVG，不使用任何 emoji）。
 *
 * 線條圓潤、以 currentColor 上色，能直接塞進膠囊按鈕或標題列；
 * 三款圖標分別對應「坐下休息」「起身離開」與「繪馬祈願」。
 */

type IconProps = { size?: number; className?: string };

/** 和風木長椅：厚實椅板＋兩條椅背橫板＋愛心小凹刻。 */
export function LoveSitBenchIcon({ size = 18, className }: IconProps) {
  return <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <path d="M4.2 12.6h15.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M5.4 12.6v5.2M18.6 12.6v5.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M4.8 9.1h14.4M4.8 6.3h14.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.72" />
    <path d="M5.6 6.3v6.3M18.4 6.3v6.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.72" />
    <path d="M12 10.7c-.9-1.3-2.8-.7-2.8.7 0 1.2 1.6 2 2.8 2.8 1.2-.8 2.8-1.6 2.8-2.8 0-1.4-1.9-2-2.8-.7Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
  </svg>;
}

/** 起身離開：同一張木長椅，右側加上往上跳的離開箭頭。 */
export function LoveStandIcon({ size = 18, className }: IconProps) {
  return <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <path d="M3.4 13.6h10.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M4.4 13.6v4.6M12.6 13.6v4.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M3.9 10.6h9.2M3.9 8.2h9.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
    <path d="M4.6 8.2v5.4M12.4 8.2v5.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
    <path d="M18.2 16.8V7.6M15.4 10.4l2.8-2.8 2.8 2.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

/** 素雅白木繪馬：圓角木牌＋頂部朱紅結繩＋角落淡紅結印。 */
export function LoveEmaIcon({ size = 18, className }: IconProps) {
  return <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <path d="M6.4 5.6h11.2l1.6 2.1v9.5a1.6 1.6 0 0 1-1.6 1.6H6.4a1.6 1.6 0 0 1-1.6-1.6V7.7l1.6-2.1Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M8.6 5.6 10 3.8h4l1.4 1.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 5.6V3.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M13.2 5.2c1.2-.8 2.4-.4 2.4.6 0 .9-1.2 1.4-2.4 2-1.2-.6-2.4-1.1-2.4-2 0-1 1.2-1.4 2.4-.6Z" fill="#c8464f" fillOpacity="0.9" />
    <path d="M8.8 10.4h6.4M8.8 13h4.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
    <path d="M16.6 16.2c.8-.5 1.6-.2 1.6.4 0 .6-.8 1-1.6 1.4-.8-.4-1.6-.8-1.6-1.4 0-.6.8-.9 1.6-.4Z" stroke="#c8464f" strokeWidth="0.9" strokeLinejoin="round" opacity="0.7" />
  </svg>;
}
