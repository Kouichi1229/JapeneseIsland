"use client";

/**
 * 浅草・金龍古寺：朱紅風雷山門（巨型紅燈籠）→ 仲見世通石板參道 →
 * 寶藏門 → 常香爐 → 淺草大本堂 ＋ 右側弁天山鐘樓（108 除夜鐘）＋ 朱紅五重塔。
 *
 * 這是四座古剎裡唯一有雷門、仲見世通與寶藏門的一座；其餘三座各用自己的
 * 山門與本堂，建築群整組替換、彼此不共用（見 `TempleIslandScene` 的條件渲染）。
 * 常香爐與納經所是四座古剎共用的參拜設施，掛在場景層。
 */
import TempleBellTower, { useTempleBellRig } from "./TempleBellTower";
import TempleHondo from "./TempleHondo";
import TempleHozomon from "./TempleHozomon";
import TempleNakamise from "./TempleNakamise";
import TemplePagoda from "./TemplePagoda";
import TemplePropField from "./TemplePropField";
import TempleSanmon from "./TempleSanmon";

export default function AsakusaTempleGroup({
  strikeToken = 0,
  templeName,
}: {
  /** 每次敲鐘遞增：撞木與梵鐘擺動、聲波光環都靠它觸發。 */
  strikeToken?: number;
  /** 大本堂掛牌上的古剎名稱。 */
  templeName?: string;
}) {
  const rig = useTempleBellRig();
  return <group name="temple-group-asakusa">
    <TempleNakamise />
    <TempleSanmon />
    <TempleHozomon />
    <TempleBellTower rig={rig} strikeToken={strikeToken} />
    <TempleHondo templeName={templeName} />
    <TemplePagoda />
    <TemplePropField />
  </group>;
}
