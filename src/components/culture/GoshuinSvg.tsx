"use client";

import { useMemo } from "react";
import { useI18n } from "../../i18n";
import { buildGoshuinScene } from "@/features/culture/svg/goshuinScene";
import type { GoshuinSvgStyle } from "@/features/culture/types";

export interface GoshuinSvgProps {
  style: GoshuinSvgStyle;
  /** 令和日期標籤（toReiwaLabel 的輸出）。 */
  eraLabel: string;
  /** 神社名或「地理達人」，用於 <title> 與 aria。 */
  title: string;
  className?: string;
  /** 縮圖模式：省略部分裝飾，供集章牆列表使用。 */
  compact?: boolean;
}

/**
 * 原創 SVG 御朱印。
 *
 * 只用 React SVG 元素渲染白名單形狀，不注入任何 HTML 字串；
 * 幾何由 buildGoshuinScene() 決定性產生，與驗證腳本共用同一份模型。
 */
export default function GoshuinSvg({ style, eraLabel, title, className = "", compact = false }: GoshuinSvgProps) {
  const { t } = useI18n();
  const scene = useMemo(() => {
    try {
      return buildGoshuinScene(style, eraLabel, { title, compact });
    } catch {
      return null;
    }
  }, [style, eraLabel, title, compact]);

  if (!scene) {
    return <p className={`goshuin-svg-fallback ${className}`}>{t('御朱印樣式無法顯示')}</p>;
  }

  return <svg
    className={`goshuin-svg ${className}`}
    viewBox={scene.viewBox}
    width={scene.width}
    height={scene.height}
    role="img"
    aria-label={`${title} ${t('御朱印（遊戲原創示意，非神社官方授與品）')}`}
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>{`${title} ${t('御朱印')}`}</title>
    {scene.primitives.map((primitive, index) => {
      switch (primitive.kind) {
        case "rect":
          return <rect
            key={index}
            x={primitive.x}
            y={primitive.y}
            width={primitive.width}
            height={primitive.height}
            rx={primitive.rx}
            fill={primitive.fill}
            stroke={primitive.stroke}
            strokeWidth={primitive.strokeWidth}
            opacity={primitive.opacity}
          />;
        case "circle":
          return <circle
            key={index}
            cx={primitive.cx}
            cy={primitive.cy}
            r={primitive.r}
            fill={primitive.fill}
            stroke={primitive.stroke}
            strokeWidth={primitive.strokeWidth}
            opacity={primitive.opacity}
          />;
        case "path":
          return <path
            key={index}
            d={primitive.d}
            fill={primitive.fill ?? "none"}
            stroke={primitive.stroke}
            strokeWidth={primitive.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={primitive.opacity}
          />;
        case "text":
          return <text
            key={index}
            x={primitive.x}
            y={primitive.y}
            fontSize={primitive.size}
            fill={primitive.fill}
            stroke={primitive.stroke}
            strokeWidth={primitive.strokeWidth}
            textAnchor={primitive.anchor}
            fontWeight={primitive.weight}
            letterSpacing={primitive.spacing}
            opacity={primitive.opacity}
            fontFamily={primitive.font}
            transform={primitive.rotate === undefined ? undefined : `rotate(${primitive.rotate} ${primitive.x} ${primitive.y})`}
          >{primitive.text}</text>;
        default:
          return null;
      }
    })}
  </svg>;
}
