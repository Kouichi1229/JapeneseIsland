"use client";

/**
 * 御朱印 1／5：浅草・金龍古寺（`asakusa-kinryu`）。
 *
 * 100% 對齊 `specs/temple-goshuin-design.md`：朱紅蓮花輪印（大圓 46／內圓 38＋四片蓮瓣）、
 * 左上「金龍山」方印、中央毛筆直書「金龍古寺」、右側直書「浅草」與右下「納経之印」。
 */
import {
  GoshuinSignatureSeal,
  GoshuinSquareSeal,
  GoshuinVerticalText,
  TEMPLE_GOSHUIN_COLORS as C,
  TempleGoshuinFrame,
} from "./TempleGoshuinFrame";

export default function TempleGoshuinAsakusa({ title }: { title: string }) {
  return <TempleGoshuinFrame title={title}>
    {/* 朱紅蓮花輪印 */}
    <circle cx="80" cy="110" r="46" fill="none" stroke={C.vermilion} strokeWidth="3.5" strokeOpacity="0.85" />
    <circle cx="80" cy="110" r="38" fill="none" stroke={C.vermilion} strokeWidth="1.5" strokeOpacity="0.7" />
    <ellipse cx="80" cy="82" rx="8" ry="18" fill="none" stroke={C.vermilion} strokeWidth="2" />
    <ellipse cx="80" cy="138" rx="8" ry="18" fill="none" stroke={C.vermilion} strokeWidth="2" />
    <ellipse cx="52" cy="110" rx="18" ry="8" fill="none" stroke={C.vermilion} strokeWidth="2" />
    <ellipse cx="108" cy="110" rx="18" ry="8" fill="none" stroke={C.vermilion} strokeWidth="2" />
    {/* 左上朱紅方印：金龍山 */}
    <GoshuinSquareSeal chars={["金", "龍", "山"]} />
    {/* 中央毛筆直書：金龍古寺 */}
    <GoshuinVerticalText chars={["金", "龍", "古", "寺"]} x={80} startY={64} gap={30} size={22} />
    {/* 右側直書：浅草 */}
    <GoshuinVerticalText chars={["浅", "草"]} x={132} startY={42} gap={16} size={13} />
    {/* 右下朱紅落款印 */}
    <GoshuinSignatureSeal lines={["納経", "之印"]} />
  </TempleGoshuinFrame>;
}
