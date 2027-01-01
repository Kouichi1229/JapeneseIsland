"use client";

/**
 * 御朱印 3／5：奈良・大佛古寺（`nara-daibutsu`）。
 *
 * 中央朱紅八瓣蓮華寶印壓在 0.28 透明度的底紋層，
 * 前方濃墨毛筆「大佛古寺」四字、右上「奈良」、左上「南都大」方印與右下「蓮華寶印」。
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

export default function TempleGoshuinNara({ title }: { title: string }) {
  return <TempleGoshuinFrame title={title}>
    <GoshuinWatermark>
      <circle cx="80" cy="115" r="46" fill="none" stroke={C.vermilion} strokeWidth="3.5" strokeOpacity="0.85" />
      <polygon
        points="80,68 92,98 122,110 92,122 80,152 68,122 38,110 68,98"
        fill="none"
        stroke={C.vermilion}
        strokeWidth="2"
      />
    </GoshuinWatermark>
    <GoshuinSquareSeal chars={["南", "都", "大"]} />
    <GoshuinCenterTitle chars={["大", "佛", "古", "寺"]} />
    <GoshuinLocationText chars={["奈", "良"]} />
    <GoshuinSignatureSeal lines={["蓮華", "寶印"]} />
  </TempleGoshuinFrame>;
}
