"use client";

/**
 * 御朱印 2／5：京都・音羽古寺（`kyoto-otowa`）。
 *
 * 100% 對齊 `specs/temple-goshuin-design.md`：朱紅三重波紋印（象徵音羽三泉）、
 * 左上「音羽山」方印、中央毛筆直書「音羽古寺」、右側直書「京都」與右下「慈悲之印」。
 */
import {
  GoshuinSignatureSeal,
  GoshuinSquareSeal,
  GoshuinVerticalText,
  TEMPLE_GOSHUIN_COLORS as C,
  TempleGoshuinFrame,
} from "./TempleGoshuinFrame";

export default function TempleGoshuinOtowa({ title }: { title: string }) {
  return <TempleGoshuinFrame title={title}>
    {/* 朱紅三重波紋印（音羽三泉） */}
    <circle cx="80" cy="110" r="46" fill="none" stroke={C.vermilion} strokeWidth="3.5" strokeOpacity="0.85" />
    <path d="M44 102 Q62 92 80 102 T116 102" fill="none" stroke={C.vermilion} strokeWidth="2.5" />
    <path d="M44 114 Q62 104 80 114 T116 114" fill="none" stroke={C.vermilion} strokeWidth="2.5" />
    <path d="M48 126 Q64 118 80 126 T112 126" fill="none" stroke={C.vermilion} strokeWidth="2.5" />
    {/* 左上朱紅方印：音羽山 */}
    <GoshuinSquareSeal chars={["音", "羽", "山"]} />
    {/* 中央毛筆直書：音羽古寺 */}
    <GoshuinVerticalText chars={["音", "羽", "古", "寺"]} x={80} startY={64} gap={30} size={22} />
    {/* 右側直書：京都 */}
    <GoshuinVerticalText chars={["京", "都"]} x={132} startY={42} gap={16} size={13} />
    {/* 右下朱紅落款印 */}
    <GoshuinSignatureSeal lines={["慈悲", "之印"]} />
  </TempleGoshuinFrame>;
}
