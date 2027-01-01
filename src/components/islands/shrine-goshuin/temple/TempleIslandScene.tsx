"use client";

/**
 * 右區古寺領土的 3D 場景組裝。
 *
 * 由 `ShrineSceneContents` 掛在神社參道場景內（同一顆 Canvas、同一組光源），
 * 內容物：海峽、圓角島台、石板參道、和風連通橋、五大地標（風雷山門／常香爐／
 * 弁天山鐘樓／大本堂／納經所＋僧侶）與植物石燈籠。尺寸與碰撞一律讀
 * `data/culture/templeIsland` 與 `features/culture/temple/engine`。
 */
import TempleBellTower, { useTempleBellRig } from "./TempleBellTower";
import TempleCenser from "./TempleCenser";
import TempleHondo from "./TempleHondo";
import TempleNokyosho from "./TempleNokyosho";
import TemplePropField from "./TemplePropField";
import TempleSanmon from "./TempleSanmon";
import {
  TempleApproachPaving,
  TempleBridge,
  TempleIslandPlatform,
  TempleSeaChannel,
  TempleStonePath,
} from "./TempleIslandTerrace";

export default function TempleIslandScene() {
  // 鐘與撞木的擺動介面：施工單 2/3 的 108 除夜鐘互動直接沿用這組 ref。
  const rig = useTempleBellRig();
  return <group name="temple-island">
    <TempleSeaChannel />
    <TempleIslandPlatform />
    <TempleStonePath />
    <TempleApproachPaving />
    <TempleBridge />
    <TempleSanmon />
    <TempleCenser />
    <TempleBellTower rig={rig} />
    <TempleHondo />
    <TempleNokyosho />
    <TemplePropField />
  </group>;
}
