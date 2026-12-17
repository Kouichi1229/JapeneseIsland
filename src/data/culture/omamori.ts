import type { OmamoriItem } from "@/features/culture/types";

/**
 * 神社島社務所（お守り授与所）的御守陣容。
 *
 * 五款御守對應日本神社常見的祈願類別；錦袋插畫與文化解說皆為本站原創示意，
 * 不是任何神社的實際授與品，也不宣稱具有真實功效。請領使用遊戲金幣。
 */
export const OMAMORI_ITEMS: OmamoriItem[] = [
  {
    id: "omamori:gakugyo",
    nameJa: "学業成就守",
    reading: "がくぎょうじょうじゅまもり",
    nameZh: "學業成就御守",
    blessingZh: "學業成就",
    price: 120,
    descriptionZh: "祈求學習順利、考試沉著的御守。日本常見於祭祀菅原道真的天滿宮，錦袋內通常放有神札；本遊戲以原創錦袋與金幣請領作為文化體驗。",
    motif: "study",
    primaryColor: "#6B4E9B",
    secondaryColor: "#F2E7C9",
    accentColor: "#D9A441",
  },
  {
    id: "omamori:enmusubi",
    nameJa: "良縁結び守",
    reading: "りょうえんむすびまもり",
    nameZh: "良緣結緣御守",
    blessingZh: "良緣結緣",
    price: 150,
    descriptionZh: "以「結び」繩結意象祈求良緣與人際和睦。出雲大社等以結緣信仰聞名的神社常見此類御守，繩結方向與顏色各有講究。",
    motif: "matchmaking",
    primaryColor: "#C6537A",
    secondaryColor: "#FBE3EA",
    accentColor: "#D9A441",
  },
  {
    id: "omamori:kotsu",
    nameJa: "交通安全守",
    reading: "こうつうあんぜんまもり",
    nameZh: "交通安全御守",
    blessingZh: "交通安全",
    price: 100,
    descriptionZh: "祈求通勤、旅行與日常出行平安。常見於道路旁的小祠與交通祈願神社，也會做成可掛在車內的細長錦袋。",
    motif: "traffic",
    primaryColor: "#3E6FA8",
    secondaryColor: "#E6F0FA",
    accentColor: "#E8C04C",
  },
  {
    id: "omamori:gokaku",
    nameJa: "合格祈願守",
    reading: "ごうかくきがんまもり",
    nameZh: "合格祈願御守",
    blessingZh: "合格祈願",
    price: 140,
    descriptionZh: "考試季限定的祈願御守，與一般學業成就守不同，特別針對入學考、資格考與面試合格祈願。常見五角形錦袋，呼應「合格」的諧音。",
    motif: "exam",
    primaryColor: "#B23A2C",
    secondaryColor: "#FBEAE2",
    accentColor: "#D9A441",
  },
  {
    id: "omamori:kinun",
    nameJa: "金運招福守",
    reading: "きんうんしょうふくまもり",
    nameZh: "金運招福御守",
    blessingZh: "金運招福",
    price: 180,
    descriptionZh: "祈求生意興隆與生活富足的御守，常以金色繩結與小判圖紋裝飾。日本商業神社與稻荷信仰中特別常見。",
    motif: "fortune",
    primaryColor: "#C9A227",
    secondaryColor: "#FFF4CF",
    accentColor: "#8C5A1E",
  },
];

export const OMAMORI_IDS = OMAMORI_ITEMS.map((item) => item.id);

export const OMAMORI_BY_ID: Record<string, OmamoriItem> = Object.fromEntries(
  OMAMORI_ITEMS.map((item) => [item.id, item]),
);

export const OMAMORI_DISCLAIMER_ZH = "遊戲原創御守示意，非神社實際授與品；金幣為遊戲內貨幣。";
