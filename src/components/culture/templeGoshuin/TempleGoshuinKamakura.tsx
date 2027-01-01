"use client";

/**
 * 御朱印 4／5：鎌倉・長谷古寺（`kamakura-hase`）。
 *
 * 100% 對齊 `specs/temple-goshuin-design.md`：朱紅雙圓佛光印（外圓 46＋虛線內圓 32）、
 * 左上「海光山」方印、中央毛筆直書「長谷古寺」、右側直書「鎌倉」與右下「佛光之印」。
 */
import {
  GoshuinSignatureSeal,
  GoshuinSquareSeal,
  GoshuinVerticalText,
  TEMPLE_GOSHUIN_COLORS as C,
  TempleGoshuinFrame,
} from "./TempleGoshuinFrame";

export default function TempleGoshuinKamakura({ title }: { title: string }) {
  return <TempleGoshuinFrame title={title}>
    {/* 朱紅雙圓佛光印 */}
    <circle cx="80" cy="110" r="46" fill="none" stroke={C.vermilion} strokeWidth="3.5" strokeOpacity="0.85" />
    <circle cx="80" cy="110" r="32" fill="none" stroke={C.vermilion} strokeWidth="2" strokeDasharray="6 4" />
    {/* 左上朱紅方印：海光山 */}
    <GoshuinSquareSeal chars={["海", "光", "山"]} />
    {/* 中央毛筆直書：長谷古寺 */}
    <GoshuinVerticalText chars={["長", "谷", "古", "寺"]} x={80} startY={64} gap={30} size={22} />
    {/* 右側直書：鎌倉 */}
    <GoshuinVerticalText chars={["鎌", "倉"]} x={132} startY={42} gap={16} size={13} />
    {/* 右下朱紅落款印 */}
    <GoshuinSignatureSeal lines={["佛光", "之印"]} />
  </TempleGoshuinFrame>;
}
