/**
 * 自由對話 NPC、旅遊筆記與《ポカポカGO》彩蛋的原創 SVG 圖標。
 * 一律使用簡潔線條與 `currentColor`，不使用 emoji。
 */

export function CasualChatIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 6.2A2.2 2.2 0 0 1 6.2 4h11.6A2.2 2.2 0 0 1 20 6.2v7.1a2.2 2.2 0 0 1-2.2 2.2H10l-4.4 3.4a.7.7 0 0 1-1.1-.56V15.5A2.2 2.2 0 0 1 4 13.3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M8 8.4h8M8 11.4h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>;
}

export function CasualRefreshIcon({ size = 15 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 12a8 8 0 1 1-2.6-5.9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M20 4.2v4.4h-4.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

export function CasualNoteIcon({ size = 15 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 3.6h8.4L19 8.2v12.2H6Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M14.2 3.8v4.6h4.6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M9 12h6M9 15.2h4.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>;
}

export function CasualCloseIcon({ size = 15 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>;
}

/** 老奶奶發亮的手機：圓角螢幕與柔和光暈，不使用任何精靈球圖案。 */
export function PhoneGlowIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="7" y="2.6" width="10" height="18.8" rx="2.4" stroke="currentColor" strokeWidth="1.7" />
    <rect x="9.1" y="5.4" width="5.8" height="10.4" rx="1" fill="currentColor" opacity="0.22" />
    <path d="M11.9 5.9v3.1M11.9 10.2v1.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M19.6 5.2c1.1.9 1.1 4 0 4.9M4.4 5.2c-1.1.9-1.1 4 0 4.9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
  </svg>;
}

/** 隱藏成就的星徽：圓徽＋星芒。 */
export function AchievementMedalIcon({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="9.4" r="6.2" stroke="currentColor" strokeWidth="1.7" />
    <path d="M9.2 14.3 7.6 21l4.4-2.4L16.4 21l-1.6-6.7" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="m12 5.9 1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 11.9l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4Z" fill="currentColor" />
  </svg>;
}

export function CasualLockIcon({ size = 15 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5.2" y="10.4" width="13.6" height="9.2" rx="2" stroke="currentColor" strokeWidth="1.7" />
    <path d="M8.6 10.2V8a3.4 3.4 0 0 1 6.8 0v2.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <path d="M12 14v2.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>;
}

/** 對話氣泡上的小星芒，裝飾用。 */
export function CasualSparkIcon({ size = 13 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 3.4c.7 4.5 3.6 7.3 8.2 8.1-4.6.8-7.5 3.6-8.2 8.1-.7-4.5-3.6-7.3-8.2-8.1 4.6-.8 7.5-3.6 8.2-8.1Z" fill="currentColor" />
  </svg>;
}

/**
 * 《ポカポカGO》精靈夥伴之友的原創雙色徽章。
 *
 * 以金色獎章與深海藍底描繪雷達波紋、閃耀星芒、兩對漫步足跡與沖繩黑糖星砂，
 * 未解鎖時整枚徽章轉為低彩度的石灰色，仍保留完整的徽章浮雕細節。
 */
export function PokagoFriendBadge({ size = 40, unlocked = true }: { size?: number; unlocked?: boolean }) {
  const gold = unlocked ? '#e7b859' : '#cfc4b2';
  const goldDeep = unlocked ? '#c08a22' : '#a89d8b';
  const ocean = unlocked ? '#1f6fb2' : '#8f8578';
  const oceanDeep = unlocked ? '#155a93' : '#6f675d';
  const shine = unlocked ? '#fff7da' : '#efe9dd';
  return <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    {/* 緞帶與外圈獎章 */}
    <path d="M16.4 34.6 12.8 45l6.8-3.4 2.4 4.6 3.2-8.3-3.4-1.2M31.6 34.6 35.2 45l-6.8-3.4-2.4 4.6-3.2-8.3 3.4-1.2" fill={oceanDeep} opacity="0.85" />
    <circle cx="24" cy="21" r="15.2" fill={gold} />
    <circle cx="24" cy="21" r="12.6" fill={ocean} />
    <circle cx="24" cy="21" r="12.6" stroke={shine} strokeWidth="1" opacity="0.55" />
    {/* 雷達波紋 */}
    <path d="M31.9 27.4a9.4 9.4 0 0 0 0-12.8M34.8 30.2a13.2 13.2 0 0 0 0-18.4" stroke={shine} strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
    <path d="M17.2 14.6a9.4 9.4 0 0 0 0 12.8" stroke={shine} strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
    {/* 閃耀星芒 */}
    <path d="M24 7.4c.9 4.6 2.8 6.5 7.4 7.4-4.6.9-6.5 2.8-7.4 7.4-.9-4.6-2.8-6.5-7.4-7.4 4.6-.9 6.5-2.8 7.4-7.4Z" fill={shine} />
    {/* 兩對漫步足跡 */}
    <g fill={shine} opacity="0.92">
      <ellipse cx="20.6" cy="25.2" rx="1.7" ry="2.7" transform="rotate(-18 20.6 25.2)" />
      <ellipse cx="24.6" cy="29.4" rx="1.5" ry="2.4" transform="rotate(-18 24.6 29.4)" />
      <ellipse cx="27.4" cy="24.4" rx="1.6" ry="2.6" transform="rotate(14 27.4 24.4)" />
      <ellipse cx="30.6" cy="28.4" rx="1.4" ry="2.3" transform="rotate(14 30.6 28.4)" />
    </g>
    {/* 沖繩黑糖星砂 */}
    <circle cx="14.4" cy="22.6" r="1" fill={gold} />
    <circle cx="33.6" cy="18.2" r="0.9" fill={gold} />
    <circle cx="16.2" cy="29.2" r="0.75" fill={goldDeep} />
    <circle cx="31.2" cy="31.4" r="0.8" fill={gold} />
    {!unlocked && <g>
      <rect x="20.2" y="24.8" width="7.6" height="5.4" rx="1.2" fill={oceanDeep} opacity="0.92" />
      <path d="M22 24.8v-1.6a2 2 0 0 1 4 0v1.6" stroke={shine} strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="24" cy="27.4" r="0.7" fill={shine} />
    </g>}
  </svg>;
}

/** 拐杖小圖標，成就小卡用來標記老奶奶彩蛋。 */
export function GrandmaCaneIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M9 5.2a3.4 3.4 0 0 1 6.6 1.2c0 2.2-2 3-3.4 3.9-1 .6-1.6 1.3-1.6 2.7V20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}
