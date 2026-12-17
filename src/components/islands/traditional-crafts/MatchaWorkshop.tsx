"use client";

import MatchaWhiskGame from "@/components/minigames/crafts/MatchaWhiskGame";
import { CraftWorkshopSession, type CraftWorkshopProps } from "./CraftWorkshopModal";

/** 竹林茶室：抹茶點茶工坊（加粉 → 注熱水 → 刷茶 5 秒）。 */
export default function MatchaWorkshop(props: CraftWorkshopProps) {
  return <CraftWorkshopSession
    {...props}
    renderGame={(onFinished) => <MatchaWhiskGame craft={props.craft} onFinished={onFinished} />}
  />;
}
