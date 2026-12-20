import type { ShrineCultureItem } from "@/features/culture/types";

/**
 * 八座代表神社。所有御朱印皆為網站原創示意，不是神社官方印影或授與品。
 * blessings 為文化信仰標籤，不代表保證效果。
 *
 * scene 為 3D 參道場景的資料驅動設定：地面材質、標誌性地標組合、
 * 專屬彩蛋的觸發座標與日語文化小知識。場景只讀這份資料，不另外硬寫神社分支。
 */
export const SHRINES: ShrineCultureItem[] = [
  {
    id: "fushimi-inari", prefectureId: "kyoto", nameJa: "伏見稲荷大社", reading: "ふしみいなりたいしゃ", nameZh: "伏見稻荷大社",
    locationJa: "京都府京都市", locationZh: "京都府京都市", blessings: ["商売繁盛", "五穀豊穣"],
    triviaZh: "以連綿的朱紅色鳥居參道聞名。", etiquetteNoteZh: "參道行走時留意通行禮節。",
    goshuinStyle: { stampShape: "fox", primaryColor: "#B83232", secondaryColor: "#D9A441", calligraphyText: "伏見稲荷大社", sealText: "伏見", motif: "稻穗與狐狸", illustration: "senbon-inari" }, isOriginalIllustration: true,
    scene: {
      groundTheme: "vermilion-gravel",
      landmarks: ["senbon-torii", "fox-statues", "omokaru-stone"],
      accentColor: "#c0392b",
      skyTint: "#f6e6cf",
      specialEgg: {
        id: "fushimi-omokaru",
        kind: "lift-stone",
        nameJa: "おもかる石",
        nameZh: "輕重石",
        actionLabelZh: "舉起石燈籠寶珠，秤一秤心願的重量",
        anchor: { x: 4.6, z: -10.4 },
        triviaJa: "思ったより軽ければ願いが叶うと言われています。",
        triviaZh: "傳說舉起寶珠時若比想像中輕，願望就容易實現；比想像中重則代表還需要努力。",
      },
    },
  },
  {
    id: "shimogamo", prefectureId: "kyoto", nameJa: "下鴨神社", reading: "しもがもじんじゃ", nameZh: "下鴨神社",
    locationJa: "京都府京都市", locationZh: "京都府京都市", blessings: ["縁結び", "安産"],
    triviaZh: "位於糺之森一帶，是京都歷史悠久的神社之一。", etiquetteNoteZh: "進入境內請尊重祭祀空間。",
    goshuinStyle: { stampShape: "crest", primaryColor: "#8B3030", secondaryColor: "#547A58", calligraphyText: "下鴨神社", sealText: "下鴨", motif: "雙葉葵", illustration: "futaba-aoi" }, isOriginalIllustration: true,
    scene: {
      groundTheme: "moss-stone",
      landmarks: ["tadasu-forest", "mitarashi-stream", "maiden-hall", "water-fortune-table"],
      accentColor: "#547a58",
      skyTint: "#e8f0dc",
      specialEgg: {
        id: "shimogamo-mizumikuji",
        kind: "water-fortune",
        nameJa: "水みくじ",
        nameZh: "水占卜",
        actionLabelZh: "把空白和紙浸入御手洗川，看運勢浮現",
        anchor: { x: -4.8, z: 1.2 },
        triviaJa: "水みくじは御手洗川に浸すと文字が浮かび上がります。",
        triviaZh: "水占卜把空白和紙浸在御手洗川的清水裡，字跡會慢慢浮現，是下鴨神社的夏季風物詩。",
      },
    },
  },
  {
    id: "asakusa", prefectureId: "tokyo", nameJa: "浅草神社", reading: "あさくさじんじゃ", nameZh: "淺草神社",
    locationJa: "東京都台東区", locationZh: "東京都台東區", blessings: ["家内安全", "商売繁盛"],
    triviaZh: "位於淺草寺旁，與三社祭有深厚關聯。", etiquetteNoteZh: "神社與寺院是不同宗教設施。",
    goshuinStyle: { stampShape: "torii", primaryColor: "#A93232", secondaryColor: "#D7B36A", calligraphyText: "浅草神社", sealText: "三社", motif: "鳥居與祭典", illustration: "kaminarimon" }, isOriginalIllustration: true,
    scene: {
      groundTheme: "edo-paving",
      landmarks: ["kaminarimon-lantern", "nakamise-stalls", "jokoro-incense", "omikuji-stall"],
      accentColor: "#a93232",
      skyTint: "#f3e4cf",
      specialEgg: {
        id: "asakusa-omikuji",
        kind: "shake-omikuji",
        nameJa: "浅草おみくじ",
        nameZh: "淺草抽籤",
        actionLabelZh: "搖動六角木籤筒，抽出江戶風籤詩",
        anchor: { x: 5.2, z: -9.6 },
        triviaJa: "浅草では六角形の木筒を振っておみくじを引きます。",
        triviaZh: "淺草的御神籤所使用六角木籤筒，搖出籤號後再換取籤詩，是江戶下町的參拜樂趣。",
      },
    },
  },
  {
    id: "sakura-jingu", prefectureId: "tokyo", nameJa: "桜神宮", reading: "さくらじんぐう", nameZh: "櫻神宮",
    locationJa: "東京都世田谷区", locationZh: "東京都世田谷區", blessings: ["縁結び", "開運"],
    triviaZh: "以櫻花意象及季節性授與品受到旅人關注。", etiquetteNoteZh: "季節限定內容可能變動。",
    goshuinStyle: { stampShape: "sakura", primaryColor: "#C65B78", secondaryColor: "#E7B8C5", calligraphyText: "桜神宮", sealText: "桜", motif: "櫻花枝", illustration: "sakura-branch" }, isOriginalIllustration: true,
    scene: {
      groundTheme: "sakura-petal",
      landmarks: ["kawazu-sakura", "petal-drift", "copper-irimoya", "enmusubi-rail"],
      accentColor: "#c65b78",
      skyTint: "#fbe6ec",
      specialEgg: {
        id: "sakura-enmusubi",
        kind: "tie-ribbon",
        nameJa: "えんむすび花帯",
        nameZh: "結緣花帶",
        actionLabelZh: "在欄杆繫上一條粉紅結緣花帶",
        anchor: { x: -4.4, z: -8.6 },
        triviaJa: "ピンクの花帯を結ぶと縁が結ばれると言われています。",
        triviaZh: "把粉紅色花帶繫在拜殿旁的欄杆上，象徵把良緣牢牢繫住，是櫻神宮的春季風景。",
      },
    },
  },
  {
    id: "tsurugaoka-hachimangu", prefectureId: "kanagawa", nameJa: "鶴岡八幡宮", reading: "つるがおかはちまんぐう", nameZh: "鶴岡八幡宮",
    locationJa: "神奈川県鎌倉市", locationZh: "神奈川縣鎌倉市", blessings: ["勝運", "仕事運"],
    triviaZh: "是鎌倉重要的歷史與信仰中心。", etiquetteNoteZh: "參拜前請依現場指示使用手水舍。",
    goshuinStyle: { stampShape: "crest", primaryColor: "#A93434", secondaryColor: "#C7A45A", calligraphyText: "鶴岡八幡宮", sealText: "鶴岡", motif: "鳩與神紋幾何", illustration: "dove-hydrangea" }, isOriginalIllustration: true,
    scene: {
      groundTheme: "white-gravel",
      landmarks: ["shiraishi-path", "odan-dan-stairs", "two-story-roumon", "bushi-ema-rack"],
      accentColor: "#a93434",
      skyTint: "#eef1ea",
      specialEgg: {
        id: "tsurugaoka-ishidan",
        kind: "climb-view",
        nameJa: "大石段の眺め",
        nameZh: "大石段登高",
        actionLabelZh: "登上大石段，俯瞰鎌倉參道並掛上武士繪馬",
        anchor: { x: 0, z: -12.9 },
        triviaJa: "大石段を上り切ると鎌倉の街並みを見渡せます。",
        triviaZh: "走完 61 級大石段後，可以從樓門前回望筆直的段葛參道，是鎌倉最具代表性的俯瞰視角。",
      },
    },
  },
  {
    id: "izumo-taisha", prefectureId: "shimane", nameJa: "出雲大社", reading: "いずもおおやしろ", nameZh: "出雲大社",
    locationJa: "島根県出雲市", locationZh: "島根縣出雲市", blessings: ["縁結び", "良縁"],
    triviaZh: "以結緣信仰及巨大的注連繩意象聞名。", etiquetteNoteZh: "出雲大社參拜拍手次數有其特色，依官方指引。",
    goshuinStyle: { stampShape: "shimenawa", primaryColor: "#9D3434", secondaryColor: "#B79B63", calligraphyText: "出雲大社", sealText: "出雲", motif: "注連繩", illustration: "shimenawa-rabbit" }, isOriginalIllustration: true,
    scene: {
      groundTheme: "pine-sand",
      landmarks: ["great-shimenawa", "chigi-roof", "inaba-rabbit"],
      accentColor: "#9d3434",
      skyTint: "#efe6d4",
      specialEgg: {
        id: "izumo-four-clap",
        kind: "four-clap",
        nameJa: "四拍手の古礼",
        nameZh: "四拍手古禮",
        actionLabelZh: "依古禮完成四次拍手，向大国主大神致意",
        anchor: { x: 0, z: -3.2 },
        triviaJa: "出雲大社は「二拝四拍手一拝」の古礼で参拝します。",
        triviaZh: "出雲大社自古傳承「二拜四拍手一拜」，比一般神社多兩次拍手，稱為出雲古禮。",
      },
    },
  },
  {
    id: "ise-jingu", prefectureId: "mie", nameJa: "伊勢神宮", reading: "いせじんぐう", nameZh: "伊勢神宮",
    locationJa: "三重県伊勢市", locationZh: "三重縣伊勢市", blessings: ["国家安泰", "家内安全"],
    triviaZh: "由皇大神宮與豐受大神宮等宮社構成，具有重要地位。", etiquetteNoteZh: "境內規範依各區域公告為準。",
    goshuinStyle: { stampShape: "circle", primaryColor: "#8E3030", secondaryColor: "#B9A16D", calligraphyText: "伊勢神宮", sealText: "伊勢", motif: "鳥居與日輪", illustration: "rising-sun-cedar" }, isOriginalIllustration: true,
    scene: {
      groundTheme: "tamagaki-white",
      landmarks: ["shinmei-hall", "white-maku", "tamagaki-gravel", "ancient-cedar"],
      accentColor: "#8e7a55",
      skyTint: "#eef2e6",
      specialEgg: {
        id: "ise-tamagaki",
        kind: "gravel-listen",
        nameJa: "玉砂利の音",
        nameZh: "玉砂利靜謐",
        actionLabelZh: "踩踏玉砂利、聆聽古杉林間的鳥鳴",
        anchor: { x: 0, z: 6.5 },
        triviaJa: "玉砂利を踏む音は心を清めるとされています。",
        triviaZh: "踩在玉砂利白石上的沙沙聲被認為能淨化心緒，走進古杉林時不妨放慢腳步。",
      },
    },
  },
  {
    id: "itsukushima", prefectureId: "hiroshima", nameJa: "嚴島神社", reading: "いつくしまじんじゃ", nameZh: "嚴島神社",
    locationJa: "広島県廿日市市", locationZh: "廣島縣廿日市市", blessings: ["海上安全", "交通安全"],
    triviaZh: "以海上社殿與大鳥居景觀聞名。", etiquetteNoteZh: "潮汐與參觀動線可能影響景觀，遵循現場安全指示。",
    goshuinStyle: { stampShape: "wave", primaryColor: "#A33A36", secondaryColor: "#547D91", calligraphyText: "嚴島神社", sealText: "嚴島", motif: "海浪與鳥居", illustration: "sea-torii" }, isOriginalIllustration: true,
    scene: {
      groundTheme: "sea-boardwalk",
      landmarks: ["sea-surface", "overwater-corridor", "hirabutai-stage", "offshore-torii"],
      accentColor: "#a33a36",
      skyTint: "#dceaf2",
      specialEgg: {
        id: "itsukushima-hirabutai",
        kind: "photo-spot",
        nameJa: "海上大鳥居の記念撮影",
        nameZh: "海上大鳥居打卡",
        actionLabelZh: "在平舞台與海上大鳥居同框留念",
        anchor: { x: 0, z: -3.6 },
        triviaJa: "満潮の海上に浮かぶ大鳥居は厳島神社の象徴です。",
        triviaZh: "滿潮時大鳥居彷彿浮在海上，從平舞台拍過去能同時收進朱紅迴廊與瀨戶內海。",
      },
    },
  },
];

export const SHRINE_BY_ID: Record<string, ShrineCultureItem> = Object.fromEntries(
  SHRINES.map((shrine) => [shrine.id, shrine]),
);

/** 八社彩蛋 ID → 神社，供存檔與驗證共用。 */
export const SHRINE_EGG_BY_ID: Record<string, ShrineCultureItem> = Object.fromEntries(
  SHRINES.map((shrine) => [shrine.scene.specialEgg.id, shrine]),
);
