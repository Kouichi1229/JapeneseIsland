"use client";

import WagashiSculptGame from "@/components/minigames/crafts/WagashiSculptGame";
import { CraftWorkshopSession, type CraftWorkshopProps } from "./CraftWorkshopModal";

/** 町家菓子屋：練切和菓子工坊（四季主題 → 畫圈揉捏 → 三角棒壓紋 → 金箔）。 */
export default function WagashiWorkshop(props: CraftWorkshopProps) {
  return <CraftWorkshopSession
    {...props}
    renderGame={(onFinished) => <WagashiSculptGame craft={props.craft} onFinished={onFinished} />}
  />;
}
