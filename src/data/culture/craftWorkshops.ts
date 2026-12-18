import type { CraftId } from "@/features/culture/types";

/**
 * 和風職人體驗島的三棟 Low-Poly 工坊。
 *
 * 座標是 `CraftsIslandScene` 的場景座標（世界單位），不是地理座標；
 * 建築名稱與工藝內容仍以 `CRAFTS`（src/data/culture/crafts.ts）為單一來源。
 */
export interface CraftWorkshopDefinition {
  craftId: CraftId;
  buildingJa: string;
  buildingZh: string;
  blurbZh: string;
  position: [number, number, number];
  accent: string;
}

export const CRAFT_WORKSHOPS: CraftWorkshopDefinition[] = [
  {
    craftId: "matcha",
    buildingJa: "竹林の茶室",
    buildingZh: "竹林茶室",
    blurbZh: "穿過搖曳竹林的數寄屋茶室，在榻榻米上刷一碗抹茶。",
    position: [-8.6, 0, 1.8],
    accent: "#7fae63",
  },
  {
    craftId: "indigo",
    buildingJa: "藍染の染め場",
    buildingZh: "木造染坊",
    blurbZh: "木樑下排著藍染甕，晾布架上垂著深淺不一的藍。",
    position: [0, 0, -8.4],
    accent: "#2f5d8a",
  },
  {
    craftId: "wagashi",
    buildingJa: "和菓子の町家",
    buildingZh: "町家菓子屋",
    blurbZh: "格子上拉門的町家，玻璃櫃裡陳列著四季練切。",
    position: [8.6, 0, 1.8],
    accent: "#c9738f",
  },
];

export function getCraftWorkshop(craftId: string): CraftWorkshopDefinition | undefined {
  return CRAFT_WORKSHOPS.find((workshop) => workshop.craftId === craftId);
}
