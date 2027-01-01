"use client";

/**
 * 古剎御朱印繪製器：依御朱印 ID 挑選對應的專屬 SVG。
 *
 * 五款圖樣分別放在同資料夾的五個檔案，這裡只做派發，
 * 圖鑑詳情、納經所領印彈窗與冒險者護照收藏室共用同一個入口。
 */
import { isTempleGoshuinId, templeGoshuinItem, type TempleGoshuinId } from "@/data/culture/templeGoshuin";
import TempleGoshuinAsakusa from "./TempleGoshuinAsakusa";
import TempleGoshuinJoya from "./TempleGoshuinJoya";
import TempleGoshuinKamakura from "./TempleGoshuinKamakura";
import TempleGoshuinNara from "./TempleGoshuinNara";
import TempleGoshuinOtowa from "./TempleGoshuinOtowa";

export type { TempleGoshuinId };

export default function TempleGoshuinSvg({ id, title }: { id: string; title?: string }) {
  if (!isTempleGoshuinId(id)) return null;
  const label = title ?? templeGoshuinItem(id)?.nameJa ?? id;
  switch (id) {
    case "asakusa-kinryu":
      return <TempleGoshuinAsakusa title={label} />;
    case "kyoto-otowa":
      return <TempleGoshuinOtowa title={label} />;
    case "nara-daibutsu":
      return <TempleGoshuinNara title={label} />;
    case "kamakura-hase":
      return <TempleGoshuinKamakura title={label} />;
    case "joya-108-bell":
      return <TempleGoshuinJoya title={label} />;
    default:
      return null;
  }
}
