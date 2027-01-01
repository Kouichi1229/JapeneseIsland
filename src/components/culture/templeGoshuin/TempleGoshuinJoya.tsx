"use client";

/**
 * 御朱印 5／5：特別紀念印「除夜百八鐘・心願成就」（`joya-108-bell`）。
 *
 * 中央朱紅梵鐘輪廓寶印（鐘身 path 與鐘口橫線）壓在 0.28 透明度的底紋層，
 * 前方濃墨毛筆「百八煩悩」四字、右上「心願成就」、左上「除夜鐘」方印與右下「百八達成」。
 * 特別紀念印沿用朱紅外框＋金色內框。
 */
import {
  GoshuinCenterTitle,
  GoshuinLocationText,
  GoshuinSignatureSeal,
  GoshuinSquareSeal,
  GoshuinWatermark,
  TEMPLE_GOSHUIN_COLORS as C,
  TempleGoshuinFrame,
} from "./TempleGoshuinFrame";

export default function TempleGoshuinJoya({ title }: { title: string }) {
  return <TempleGoshuinFrame title={title} gold>
    <GoshuinWatermark>
      {/* 佛光底圓把梵鐘輪廓固定在 cx 80／cy 115，撞響第 108 下時向外擴散 */}
      <circle cx="80" cy="115" r="44" fill="none" stroke={C.vermilion} strokeWidth="1.6" strokeOpacity="0.55" />
      <g transform="translate(0 9)">
        <path d="M56 125 L62 88 Q80 76 98 88 L104 125 Z" fill="none" stroke={C.vermilion} strokeWidth="3" />
        <line x1="50" y1="125" x2="110" y2="125" stroke={C.vermilion} strokeWidth="3.5" />
        {/* 鐘紐與三圈聲波：撞響第 108 下時向外擴散的暖金色光環 */}
        <circle cx="80" cy="72" r="3.2" fill="none" stroke={C.vermilion} strokeWidth="2" />
        <path d="M112 90 Q123 105 112 120" fill="none" stroke={C.gold} strokeWidth="2.4" strokeOpacity="0.9" />
        <path d="M120 84 Q134 105 120 126" fill="none" stroke={C.gold} strokeWidth="2.2" strokeOpacity="0.75" />
        <path d="M128 78 Q145 105 128 132" fill="none" stroke={C.gold} strokeWidth="2" strokeOpacity="0.6" />
      </g>
    </GoshuinWatermark>
    <GoshuinSquareSeal chars={["除", "夜", "鐘"]} />
    <GoshuinCenterTitle chars={["百", "八", "煩", "悩"]} />
    <GoshuinLocationText chars={["心", "願", "成", "就"]} />
    <GoshuinSignatureSeal lines={["百八", "達成"]} />
  </TempleGoshuinFrame>;
}
