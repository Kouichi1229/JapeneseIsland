import type { CraftDefinition } from "@/features/culture/types";

/**
 * 三種和風職人體驗。
 *
 * reward.slot 對齊既有換裝台的三個槽位（headwear / outfit / pet），
 * reward.avatarItemId 必須存在於 src/data/cosmetics.ts 的 COSMETIC_ITEMS，
 * 且該道具標記為 eventLimited（不可用金幣購買，只能由工藝完成免費解鎖）。
 */
export const CRAFTS: CraftDefinition[] = [
  {
    id: "matcha", nameJa: "抹茶", nameZh: "抹茶點茶", workshopNameZh: "竹林茶室",
    vocabulary: [
      { ja: "茶筅", reading: "ちゃせん", zh: "茶筅" },
      { ja: "点てる", reading: "たてる", zh: "刷茶／點茶" },
      { ja: "ふわふわ", reading: "ふわふわ", zh: "蓬鬆綿密" },
      { ja: "苦い", reading: "にがい", zh: "苦的" },
    ],
    steps: ["add-powder", "pour-water", "whisk"],
    reward: { id: "reward-matcha-bowl", slot: "pet", nameJa: "抹茶茶碗の精", nameZh: "抹茶茶碗小精靈", avatarItemId: "pet:matcha-bowl" },
  },
  {
    id: "indigo", nameJa: "藍染", nameZh: "藍染體驗", workshopNameZh: "木造染坊",
    vocabulary: [
      { ja: "折る", reading: "おる", zh: "折疊" },
      { ja: "縛る", reading: "しばる", zh: "綁緊" },
      { ja: "浸す", reading: "ひたす", zh: "浸泡" },
      { ja: "濃い", reading: "こい", zh: "深／濃" },
    ],
    steps: ["fold-fabric", "tie-rubber-band", "dye-fabric", "reveal-pattern"],
    reward: { id: "reward-indigo-haori", slot: "outfit", nameJa: "藍染の羽織", nameZh: "手作藍染羽織", avatarItemId: "outfit:indigo-dye-haori" },
  },
  {
    id: "wagashi", nameJa: "和菓子", nameZh: "練切和菓子", workshopNameZh: "町家菓子屋",
    vocabulary: [
      { ja: "練り切り", reading: "ねりきり", zh: "練切" },
      { ja: "丸める", reading: "まるめる", zh: "搓圓" },
      { ja: "押す", reading: "おす", zh: "按壓" },
      { ja: "季節感", reading: "きせつかん", zh: "季節感" },
    ],
    steps: ["choose-season", "shape-dough", "press-pattern", "add-decoration"],
    reward: { id: "reward-sakura-wagashi-hairpin", slot: "headwear", nameJa: "桜の練切髪飾り", nameZh: "櫻花練切髮飾", avatarItemId: "headwear:sakura-wagashi" },
  },
];

export const CRAFT_BY_ID: Record<string, CraftDefinition> = Object.fromEntries(
  CRAFTS.map((craft) => [craft.id, craft]),
);
