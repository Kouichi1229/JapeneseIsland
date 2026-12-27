/**
 * ゆいレール 乘車系統的原創 SVG 圖標。
 *
 * 一律使用簡潔線條小圖標，不使用 emoji；尺寸由 `size` 控制，
 * 顏色沿用 `currentColor` 以便跟著按鈕文字變色。
 */
export function MonorailIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5" y="3" width="14" height="13" rx="4" stroke="currentColor" strokeWidth="1.8" />
    <path d="M5 9.5h14" stroke="currentColor" strokeWidth="1.6" />
    <path d="M9 3V1.6M15 3V1.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M8.5 12.4h1.4M14.1 12.4h1.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M0.8 18.4h22.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M7.2 18.4 5.4 21.4M16.8 18.4l1.8 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>;
}

export function TicketIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3 7.4a1.6 1.6 0 0 1 1.6-1.6h14.8A1.6 1.6 0 0 1 21 7.4v2.1a2.4 2.4 0 0 0 0 5v2.1a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 16.6v-2.1a2.4 2.4 0 0 0 0-5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M9 9.6v4.8M12.6 9.6v4.8M16.2 9.6v4.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>;
}

export function SkipIcon({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4.5 6.2 12 12l-7.5 5.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M12.6 6.2 20 12l-7.4 5.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>;
}

export function RailCloseIcon({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>;
}

/** 路線圖上的車站圓點：現在地為實心紅點，其他站為空心灰點。 */
export function RailStationDot({ current = false, size = 18 }: { current?: boolean; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" fill={current ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" />
    {current && <circle cx="12" cy="12" r="3.2" fill="#fff8e7" />}
  </svg>;
}

/** 接駁巴士：圓角車身＋車窗與兩顆輪子，用於瀬長島轉乘按鈕。 */
export function BusIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3.4" y="4.4" width="17.2" height="13" rx="2.4" stroke="currentColor" strokeWidth="1.7" />
    <path d="M5.6 14.4h12.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M6.8 7.2h4.2v3.4H6.8zM13 7.2h4.2v3.4H13z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <circle cx="7.4" cy="19.2" r="1.6" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="16.6" cy="19.2" r="1.6" stroke="currentColor" strokeWidth="1.5" />
  </svg>;
}

/** 站員廣播喇叭：三層聲波線條，用於乘車字幕卡的「重聽廣播」按鈕。 */
export function SpeakerIcon({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 9.6h3.2L12 5.6v12.8L7.2 14.4H4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M15.2 9.2a4 4 0 0 1 0 5.6M17.8 6.8a7.4 7.4 0 0 1 0 10.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>;
}
