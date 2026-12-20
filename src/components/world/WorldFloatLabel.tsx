import type { ReactNode } from "react";

/**
 * 3D 場景浮動名牌的統一彈性容器樣式。
 * 所有 <Html> 地標名牌都套用這個 class，長名稱會自動換行而不是衝出卡片框線。
 */
export const WORLD_FLOAT_LABEL_CLASS =
  "world-float-label inline-flex flex-col items-center w-max max-w-[160px] sm:max-w-[220px] px-2.5 py-1 text-center break-words whitespace-normal";

/** 島內頂部中央地標膠囊：比一般 3D 名牌更寬，長名稱以兩行緊湊顯示。 */
export const SPOT_LANDMARK_CLASS =
  "spot-name-tag world-float-label inline-flex items-center justify-center gap-1 w-fit max-w-[42vw] px-3 py-1 text-xs text-center break-words whitespace-normal";

export default function WorldFloatLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`${WORLD_FLOAT_LABEL_CLASS} ${className}`.trim()}>{children}</span>;
}
