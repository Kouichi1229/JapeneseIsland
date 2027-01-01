"use client";

/**
 * 四大古剎的專屬 3D 地標切換器。
 *
 * 圖鑑選哪一座古剎，大本堂前就換上哪一組地標：
 * 浅草・金龍古寺 → 風雷山門巨型紅燈籠與弁天山鐘樓（沿用既有場景，不另加量體）；
 * 京都・音羽古寺 → 清水舞台＋音羽三泉；
 * 奈良・大佛古寺 → 青銅大佛像＋大佛鼻孔木柱；
 * 鎌倉・長谷古寺 → 露天青銅大佛＋紫陽花參道。
 */
import { templeSignatureKind } from "@/data/culture/templeSignature";
import TempleDaibutsuShrine from "./TempleDaibutsuShrine";
import TempleHaseBuddha from "./TempleHaseBuddha";
import TempleOtowaStage from "./TempleOtowaStage";

export default function TempleSignatureLandmark({ templeId }: { templeId?: string }) {
  const kind = templeSignatureKind(templeId ?? "asakusa-kinryu");
  if (kind === "otowa-springs") return <TempleOtowaStage />;
  if (kind === "daibutsu-pillar") return <TempleDaibutsuShrine />;
  if (kind === "hase-buddha") return <TempleHaseBuddha />;
  return null;
}
