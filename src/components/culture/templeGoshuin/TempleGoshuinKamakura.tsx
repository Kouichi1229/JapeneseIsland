"use client";

/**
 * 御朱印 4／5：鎌倉・長谷古寺（`kamakura-hase`）。
 *
 * 中央朱紅雙圓佛光寶印（外圓 46＋虛線內圓 32）壓在 0.28 透明度的底紋層，
 * 前方濃墨毛筆「長谷古寺」四字、右上「鎌倉」、左上「海光山」方印與右下「佛光之印」。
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

export default function TempleGoshuinKamakura({ title }: { title: string }) {
  return <TempleGoshuinFrame title={title}>
    <GoshuinWatermark>
      <circle cx="80" cy="115" r="46" fill="none" stroke={C.vermilion} strokeWidth="3.5" strokeOpacity="0.85" />
      <circle cx="80" cy="115" r="32" fill="none" stroke={C.vermilion} strokeWidth="2" strokeDasharray="6 4" />
    </GoshuinWatermark>
    <GoshuinSquareSeal chars={["海", "光", "山"]} />
    <GoshuinCenterTitle chars={["長", "谷", "古", "寺"]} />
    <GoshuinLocationText chars={["鎌", "倉"]} />
    <GoshuinSignatureSeal lines={["佛光", "之印"]} />
  </TempleGoshuinFrame>;
}
