"use client";

/**
 * 御朱印 5／5：特別紀念印「除夜百八鐘・心願成就」（`joya-108-bell`）。
 *
 * 100% 對齊 `specs/temple-goshuin-design.md` 的朱紅梵鐘輪廓印（鐘身 path 與鐘口橫線），
 * 並依同一份設計稿的筆勢補上鐘紐、三圈聲波弧線、左上「除夜鐘」方印、
 * 中央毛筆直書「心願成就」、右側直書「百八」與右下「心願成就」落款印。
 * 特別紀念印改用朱紅外框＋金色內框。
 */
import {
  GoshuinSignatureSeal,
  GoshuinSquareSeal,
  GoshuinVerticalText,
  TEMPLE_GOSHUIN_COLORS as C,
  TempleGoshuinFrame,
} from "./TempleGoshuinFrame";

export default function TempleGoshuinJoya({ title }: { title: string }) {
  return <TempleGoshuinFrame title={title} gold>
    {/* 朱紅梵鐘輪廓印 */}
    <path d="M56 125 L62 88 Q80 76 98 88 L104 125 Z" fill="none" stroke={C.vermilion} strokeWidth="3" />
    <line x1="50" y1="125" x2="110" y2="125" stroke={C.vermilion} strokeWidth="3.5" />
    {/* 鐘紐與三圈聲波：撞響第 108 下時向外擴散的暖金色光環 */}
    <circle cx="80" cy="72" r="3.2" fill="none" stroke={C.vermilion} strokeWidth="2" />
    <path d="M112 90 Q123 105 112 120" fill="none" stroke={C.gold} strokeWidth="2.4" strokeOpacity="0.9" />
    <path d="M120 84 Q134 105 120 126" fill="none" stroke={C.gold} strokeWidth="2.2" strokeOpacity="0.75" />
    <path d="M128 78 Q145 105 128 132" fill="none" stroke={C.gold} strokeWidth="2" strokeOpacity="0.6" />
    {/* 左上朱紅方印：除夜鐘 */}
    <GoshuinSquareSeal chars={["除", "夜", "鐘"]} />
    {/* 中央毛筆直書：心願成就 */}
    <GoshuinVerticalText chars={["心", "願", "成", "就"]} x={80} startY={64} gap={30} size={22} />
    {/* 右側直書：百八 */}
    <GoshuinVerticalText chars={["百", "八"]} x={132} startY={42} gap={16} size={13} />
    {/* 右下朱紅落款印 */}
    <GoshuinSignatureSeal lines={["心願", "成就"]} />
  </TempleGoshuinFrame>;
}
