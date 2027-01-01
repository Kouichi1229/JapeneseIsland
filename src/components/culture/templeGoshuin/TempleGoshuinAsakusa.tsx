"use client";

/**
 * 御朱印 1／5：浅草・金龍古寺（`asakusa-kinryu`）。
 *
 * 中央朱紅蓮花輪寶印（大圓 46／內圓 38＋四片蓮瓣）壓在 0.28 透明度的底紋層，
 * 前方濃墨毛筆「金龍古寺」四字、右上「浅草」、左上「金龍山」方印與右下「納経之印」。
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

export default function TempleGoshuinAsakusa({ title }: { title: string }) {
  return <TempleGoshuinFrame title={title}>
    <GoshuinWatermark>
      <circle cx="80" cy="115" r="46" fill="none" stroke={C.vermilion} strokeWidth="3.5" strokeOpacity="0.85" />
      <circle cx="80" cy="115" r="38" fill="none" stroke={C.vermilion} strokeWidth="1.5" strokeOpacity="0.7" />
      <ellipse cx="80" cy="82" rx="8" ry="18" fill="none" stroke={C.vermilion} strokeWidth="2" />
      <ellipse cx="80" cy="138" rx="8" ry="18" fill="none" stroke={C.vermilion} strokeWidth="2" />
      <ellipse cx="52" cy="110" rx="18" ry="8" fill="none" stroke={C.vermilion} strokeWidth="2" />
      <ellipse cx="108" cy="110" rx="18" ry="8" fill="none" stroke={C.vermilion} strokeWidth="2" />
    </GoshuinWatermark>
    <GoshuinSquareSeal chars={["金", "龍", "山"]} />
    <GoshuinCenterTitle chars={["金", "龍", "古", "寺"]} />
    <GoshuinLocationText chars={["浅", "草"]} />
    <GoshuinSignatureSeal lines={["納経", "之印"]} />
  </TempleGoshuinFrame>;
}
