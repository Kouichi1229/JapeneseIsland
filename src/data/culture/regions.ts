import type { Region } from "@/features/culture/types";

/** 八大地方與 47 都道府縣歸屬（採常見教學分類：三重歸近畿、福井歸中部）。 */
export const JAPAN_REGIONS: Region[] = [
  { id: "hokkaido", nameJa: "北海道地方", nameZh: "北海道地方", prefectureIds: ["hokkaido"] },
  { id: "tohoku", nameJa: "東北地方", nameZh: "東北地方", prefectureIds: ["aomori", "iwate", "miyagi", "akita", "yamagata", "fukushima"] },
  { id: "kanto", nameJa: "関東地方", nameZh: "關東地方", prefectureIds: ["ibaraki", "tochigi", "gunma", "saitama", "chiba", "tokyo", "kanagawa"] },
  { id: "chubu", nameJa: "中部地方", nameZh: "中部地方", prefectureIds: ["niigata", "toyama", "ishikawa", "fukui", "yamanashi", "nagano", "gifu", "shizuoka", "aichi"] },
  { id: "kinki", nameJa: "近畿地方", nameZh: "近畿地方", prefectureIds: ["mie", "shiga", "kyoto", "osaka", "hyogo", "nara", "wakayama"] },
  { id: "chugoku", nameJa: "中国地方", nameZh: "中國地方", prefectureIds: ["tottori", "shimane", "okayama", "hiroshima", "yamaguchi"] },
  { id: "shikoku", nameJa: "四国地方", nameZh: "四國地方", prefectureIds: ["tokushima", "kagawa", "ehime", "kochi"] },
  { id: "kyushu-okinawa", nameJa: "九州・沖縄地方", nameZh: "九州・沖繩地方", prefectureIds: ["fukuoka", "saga", "nagasaki", "kumamoto", "oita", "miyazaki", "kagoshima", "okinawa"] },
];

export const REGION_BY_ID: Record<string, Region> = Object.fromEntries(
  JAPAN_REGIONS.map((region) => [region.id, region]),
);
