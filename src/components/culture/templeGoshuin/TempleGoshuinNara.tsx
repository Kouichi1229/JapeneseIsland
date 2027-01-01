"use client";

/**
 * 御朱印 3／5：奈良・大佛古寺（`nara-daibutsu`）。
 *
 * 100% 對齊 `specs/temple-goshuin-design.md`：朱紅八瓣蓮華寶印、
 * 左上「南都大」方印、中央毛筆直書「大佛古寺」、右側直書「奈良」與右下「蓮華寶印」。
 */
import {
  GoshuinSignatureSeal,
  GoshuinSquareSeal,
  GoshuinVerticalText,
  TEMPLE_GOSHUIN_COLORS as C,
  TempleGoshuinFrame,
} from "./TempleGoshuinFrame";

export default function TempleGoshuinNara({ title }: { title: string }) {
  return <TempleGoshuinFrame title={title}>
    {/* 朱紅八瓣蓮華寶印 */}
    <circle cx="80" cy="110" r="46" fill="none" stroke={C.vermilion} strokeWidth="3.5" strokeOpacity="0.85" />
    <polygon
      points="80,68 92,98 122,110 92,122 80,152 68,122 38,110 68,98"
      fill="none"
      stroke={C.vermilion}
      strokeWidth="2"
    />
    {/* 左上朱紅方印：南都大 */}
    <GoshuinSquareSeal chars={["南", "都", "大"]} />
    {/* 中央毛筆直書：大佛古寺 */}
    <GoshuinVerticalText chars={["大", "佛", "古", "寺"]} x={80} startY={64} gap={30} size={22} />
    {/* 右側直書：奈良 */}
    <GoshuinVerticalText chars={["奈", "良"]} x={132} startY={42} gap={16} size={13} />
    {/* 右下朱紅落款印 */}
    <GoshuinSignatureSeal lines={["蓮華", "寶印"]} />
  </TempleGoshuinFrame>;
}
