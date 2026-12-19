"use client";

import dynamic from "next/dynamic";
import { CraftWorkshopSession, type CraftWorkshopProps } from "./CraftWorkshopModal";

/** 3D 染坊只在開啟工坊時載入，避免全站 SSR 與初始 bundle 負擔。 */
const IndigoDyeGame = dynamic(
  () => import("@/components/minigames/crafts/IndigoDyeGame"),
  {
    ssr: false,
    loading: () => <p className="craft-note">正在準備 3D 染坊…</p>,
  },
);

/** 木造染坊：藍染工坊（摺布 → 綁橡皮筋 → 浸染 → 展開決定性花紋）。 */
export default function IndigoWorkshop(props: CraftWorkshopProps) {
  return <CraftWorkshopSession
    {...props}
    renderGame={(onFinished) => <IndigoDyeGame craft={props.craft} onFinished={onFinished} />}
  />;
}
