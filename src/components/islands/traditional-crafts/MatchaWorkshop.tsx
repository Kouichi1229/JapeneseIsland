"use client";

import dynamic from "next/dynamic";
import { CraftWorkshopSession, type CraftWorkshopProps } from "./CraftWorkshopModal";

/** 3D 料理台只在開啟工坊時載入，避免全站 SSR 與初始 bundle 負擔。 */
const MatchaWhiskGame = dynamic(
  () => import("@/components/minigames/crafts/MatchaWhiskGame"),
  {
    ssr: false,
    loading: () => <p className="craft-note">正在準備 3D 料理台…</p>,
  },
);

/** 竹林茶室：抹茶點茶工坊（篩粉 → 注熱水 → 速度＋方向折返刷茶）。 */
export default function MatchaWorkshop(props: CraftWorkshopProps) {
  return <CraftWorkshopSession
    {...props}
    renderGame={(onFinished) => <MatchaWhiskGame craft={props.craft} onFinished={onFinished} />}
  />;
}
