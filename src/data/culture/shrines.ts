import type { ShrineCultureItem } from "@/features/culture/types";

/**
 * 八座代表神社。所有御朱印皆為網站原創示意，不是神社官方印影或授與品。
 * blessings 為文化信仰標籤，不代表保證效果。
 */
export const SHRINES: ShrineCultureItem[] = [
  {
    id: "fushimi-inari", prefectureId: "kyoto", nameJa: "伏見稲荷大社", reading: "ふしみいなりたいしゃ", nameZh: "伏見稻荷大社",
    locationJa: "京都府京都市", locationZh: "京都府京都市", blessings: ["商売繁盛", "五穀豊穣"],
    triviaZh: "以連綿的朱紅色鳥居參道聞名。", etiquetteNoteZh: "參道行走時留意通行禮節。",
    goshuinStyle: { stampShape: "fox", primaryColor: "#B83232", secondaryColor: "#D9A441", calligraphyText: "稲荷大神", sealText: "伏見", motif: "稻穗與狐狸" }, isOriginalIllustration: true,
  },
  {
    id: "shimogamo", prefectureId: "kyoto", nameJa: "下鴨神社", reading: "しもがもじんじゃ", nameZh: "下鴨神社",
    locationJa: "京都府京都市", locationZh: "京都府京都市", blessings: ["縁結び", "安産"],
    triviaZh: "位於糺之森一帶，是京都歷史悠久的神社之一。", etiquetteNoteZh: "進入境內請尊重祭祀空間。",
    goshuinStyle: { stampShape: "crest", primaryColor: "#8B3030", secondaryColor: "#547A58", calligraphyText: "賀茂御祖神社", sealText: "下鴨", motif: "雙葉葵" }, isOriginalIllustration: true,
  },
  {
    id: "asakusa", prefectureId: "tokyo", nameJa: "浅草神社", reading: "あさくさじんじゃ", nameZh: "淺草神社",
    locationJa: "東京都台東区", locationZh: "東京都台東區", blessings: ["家内安全", "商売繁盛"],
    triviaZh: "位於淺草寺旁，與三社祭有深厚關聯。", etiquetteNoteZh: "神社與寺院是不同宗教設施。",
    goshuinStyle: { stampShape: "torii", primaryColor: "#A93232", secondaryColor: "#D7B36A", calligraphyText: "浅草神社", sealText: "三社", motif: "鳥居與祭典" }, isOriginalIllustration: true,
  },
  {
    id: "sakura-jingu", prefectureId: "tokyo", nameJa: "桜神宮", reading: "さくらじんぐう", nameZh: "櫻神宮",
    locationJa: "東京都世田谷区", locationZh: "東京都世田谷區", blessings: ["縁結び", "開運"],
    triviaZh: "以櫻花意象及季節性授與品受到旅人關注。", etiquetteNoteZh: "季節限定內容可能變動。",
    goshuinStyle: { stampShape: "sakura", primaryColor: "#C65B78", secondaryColor: "#E7B8C5", calligraphyText: "桜神宮", sealText: "桜", motif: "櫻花枝" }, isOriginalIllustration: true,
  },
  {
    id: "tsurugaoka-hachimangu", prefectureId: "kanagawa", nameJa: "鶴岡八幡宮", reading: "つるがおかはちまんぐう", nameZh: "鶴岡八幡宮",
    locationJa: "神奈川県鎌倉市", locationZh: "神奈川縣鎌倉市", blessings: ["勝運", "仕事運"],
    triviaZh: "是鎌倉重要的歷史與信仰中心。", etiquetteNoteZh: "參拜前請依現場指示使用手水舍。",
    goshuinStyle: { stampShape: "crest", primaryColor: "#A93434", secondaryColor: "#C7A45A", calligraphyText: "八幡宮", sealText: "鶴岡", motif: "鳩與神紋幾何" }, isOriginalIllustration: true,
  },
  {
    id: "izumo-taisha", prefectureId: "shimane", nameJa: "出雲大社", reading: "いずもおおやしろ", nameZh: "出雲大社",
    locationJa: "島根県出雲市", locationZh: "島根縣出雲市", blessings: ["縁結び", "良縁"],
    triviaZh: "以結緣信仰及巨大的注連繩意象聞名。", etiquetteNoteZh: "出雲大社參拜拍手次數有其特色，依官方指引。",
    goshuinStyle: { stampShape: "shimenawa", primaryColor: "#9D3434", secondaryColor: "#B79B63", calligraphyText: "出雲大社", sealText: "出雲", motif: "注連繩" }, isOriginalIllustration: true,
  },
  {
    id: "ise-jingu", prefectureId: "mie", nameJa: "伊勢神宮", reading: "いせじんぐう", nameZh: "伊勢神宮",
    locationJa: "三重県伊勢市", locationZh: "三重縣伊勢市", blessings: ["国家安泰", "家内安全"],
    triviaZh: "由皇大神宮與豐受大神宮等宮社構成，具有重要地位。", etiquetteNoteZh: "境內規範依各區域公告為準。",
    goshuinStyle: { stampShape: "circle", primaryColor: "#8E3030", secondaryColor: "#B9A16D", calligraphyText: "神宮", sealText: "伊勢", motif: "鳥居與日輪" }, isOriginalIllustration: true,
  },
  {
    id: "itsukushima", prefectureId: "hiroshima", nameJa: "嚴島神社", reading: "いつくしまじんじゃ", nameZh: "嚴島神社",
    locationJa: "広島県廿日市市", locationZh: "廣島縣廿日市市", blessings: ["海上安全", "交通安全"],
    triviaZh: "以海上社殿與大鳥居景觀聞名。", etiquetteNoteZh: "潮汐與參觀動線可能影響景觀，遵循現場安全指示。",
    goshuinStyle: { stampShape: "wave", primaryColor: "#A33A36", secondaryColor: "#547D91", calligraphyText: "嚴島神社", sealText: "嚴島", motif: "海浪與鳥居" }, isOriginalIllustration: true,
  },
];

export const SHRINE_BY_ID: Record<string, ShrineCultureItem> = Object.fromEntries(
  SHRINES.map((shrine) => [shrine.id, shrine]),
);
