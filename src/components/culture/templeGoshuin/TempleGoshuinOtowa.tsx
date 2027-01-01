"use client";

/**
 * 御朱印 2／5：京都・音羽古寺（`kyoto-otowa`）。
 *
 * 中央朱紅三重波紋寶印（象徵音羽三泉）壓在 0.28 透明度的底紋層，
 * 前方濃墨毛筆「音羽古寺」四字、右上「京都」、左上「音羽山」方印與右下「慈悲之印」。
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

export default function TempleGoshuinOtowa({ title }: { title: string }) {
  return <TempleGoshuinFrame title={title}>
    <GoshuinWatermark>
      <circle cx="80" cy="115" r="46" fill="none" stroke={C.vermilion} strokeWidth="3.5" strokeOpacity="0.85" />
      <path d="M44 102 Q62 92 80 102 T116 102" fill="none" stroke={C.vermilion} strokeWidth="2.5" />
      <path d="M44 114 Q62 104 80 114 T116 114" fill="none" stroke={C.vermilion} strokeWidth="2.5" />
      <path d="M48 126 Q64 118 80 126 T112 126" fill="none" stroke={C.vermilion} strokeWidth="2.5" />
    </GoshuinWatermark>
    <GoshuinSquareSeal chars={["音", "羽", "山"]} />
    <GoshuinCenterTitle chars={["音", "羽", "古", "寺"]} />
    <GoshuinLocationText chars={["京", "都"]} />
    <GoshuinSignatureSeal lines={["慈悲", "之印"]} />
  </TempleGoshuinFrame>;
}
