/**
 * 「沖繩味覺冒險家（ゴーヤーチャレンジャー）」的原創雙色徽章。
 *
 * 金色獎章＋南國翡翠綠底，描繪閃耀星芒、苦瓜切片與一杯南國刨冰；
 * 未解鎖時整枚徽章轉為低彩度石灰色，仍保留完整浮雕細節。
 */
export function TasteAdventurerBadge({ size = 40, unlocked = true }: { size?: number; unlocked?: boolean }) {
  const gold = unlocked ? '#f0c75e' : '#cfc4b2';
  const goldDeep = unlocked ? '#c08a22' : '#a89d8b';
  const jade = unlocked ? '#2f8f72' : '#8f8578';
  const jadeDeep = unlocked ? '#1f6f58' : '#6f675d';
  const shine = unlocked ? '#fff7da' : '#efe9dd';
  const syrup = unlocked ? '#efe2a6' : '#ded6c7';
  return <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    {/* 緞帶與外圈獎章 */}
    <path d="M16.4 34.6 12.8 45l6.8-3.4 2.4 4.6 3.2-8.3-3.4-1.2M31.6 34.6 35.2 45l-6.8-3.4-2.4 4.6-3.2-8.3 3.4-1.2" fill={jadeDeep} opacity="0.85" />
    <circle cx="24" cy="21" r="15.2" fill={gold} />
    <circle cx="24" cy="21" r="12.6" fill={jade} />
    <circle cx="24" cy="21" r="12.6" stroke={shine} strokeWidth="1" opacity="0.55" />

    {/* 閃耀星芒 */}
    <path d="M24 5.6c1 5 3.2 7.2 8.2 8.2-5 1-7.2 3.2-8.2 8.2-1-5-3.2-7.2-8.2-8.2 5-1 7.2-3.2 8.2-8.2Z" fill={shine} />
    <path d="M33.6 12.2c.5 2.4 1.6 3.5 4 4-2.4.5-3.5 1.6-4 4-.5-2.4-1.6-3.5-4-4 2.4-.5 3.5-1.6 4-4Z" fill={shine} opacity="0.8" />

    {/* 苦瓜切片：外圈突起＋中空籽室 */}
    <g transform="rotate(-14 18.6 25.4)">
      <ellipse cx="18.6" cy="25.4" rx="4.6" ry="6.4" fill={jadeDeep} />
      <ellipse cx="18.6" cy="25.4" rx="3.2" ry="4.9" fill={shine} opacity="0.9" />
      <ellipse cx="18.6" cy="25.4" rx="1.5" ry="3.1" fill={jade} opacity="0.9" />
      {[-4.2, -2.1, 0, 2.1, 4.2].map((dy) => <circle key={`goya-bump-${dy}`} cx={18.6 - Math.abs(dy) * 0.06} cy={25.4 + dy} r="0.62" fill={shine} opacity="0.85" />)}
    </g>

    {/* 南國刨冰杯 */}
    <path d="M26.6 22.6h8l-.9 7.2a1.2 1.2 0 0 1-1.2 1h-3.8a1.2 1.2 0 0 1-1.2-1Z" fill={shine} opacity="0.95" />
    <path d="M30.6 18.2c1.9.8 3.3 2.4 3.3 4.4h-6.6c0-2 1.4-3.6 3.3-4.4Z" fill={syrup} />
    <path d="M28.2 20.4c.7-1 1.4-1.6 2.4-2" stroke={jadeDeep} strokeWidth="1" strokeLinecap="round" opacity="0.7" />
    <path d="M31.2 17.4v-2.6" stroke={goldDeep} strokeWidth="1.1" strokeLinecap="round" />

    {/* 黑糖星砂 */}
    <circle cx="15.2" cy="17.6" r="0.9" fill={gold} />
    <circle cx="34.4" cy="29.4" r="0.8" fill={gold} />
    <circle cx="18.4" cy="32.2" r="0.7" fill={goldDeep} />

    {!unlocked && <g>
      <rect x="20.2" y="24.8" width="7.6" height="5.4" rx="1.2" fill={jadeDeep} opacity="0.92" />
      <path d="M22 24.8v-1.6a2 2 0 0 1 4 0v1.6" stroke={shine} strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="24" cy="27.4" r="0.7" fill={shine} />
    </g>}
  </svg>;
}
