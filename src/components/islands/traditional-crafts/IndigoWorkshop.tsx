"use client";

import IndigoDyeGame from "@/components/minigames/crafts/IndigoDyeGame";
import { CraftWorkshopSession, type CraftWorkshopProps } from "./CraftWorkshopModal";

/** 木造染坊：藍染工坊（摺布 → 綁橡皮筋 → 浸染 → 展開決定性花紋）。 */
export default function IndigoWorkshop(props: CraftWorkshopProps) {
  return <CraftWorkshopSession
    {...props}
    renderGame={(onFinished) => <IndigoDyeGame craft={props.craft} onFinished={onFinished} />}
  />;
}
