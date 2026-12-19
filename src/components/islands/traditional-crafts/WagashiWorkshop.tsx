"use client";

import dynamic from "next/dynamic";
import { CraftWorkshopSession, type CraftWorkshopProps } from "./CraftWorkshopModal";

/** 3D 和菓子台只在開啟工坊時載入，避免全站 SSR 與初始 bundle 負擔。 */
const WagashiSculptGame = dynamic(
  () => import("@/components/minigames/crafts/WagashiSculptGame"),
  {
    ssr: false,
    loading: () => <p className="craft-note">正在準備 3D 和菓子台…</p>,
  },
);

/** 町家菓子屋：練切和菓子工坊（四季主題 → 畫圈揉捏 → 三角棒壓紋 → 金箔）。 */
export default function WagashiWorkshop(props: CraftWorkshopProps) {
  return <CraftWorkshopSession
    {...props}
    renderGame={(onFinished) => <WagashiSculptGame craft={props.craft} onFinished={onFinished} />}
  />;
}
