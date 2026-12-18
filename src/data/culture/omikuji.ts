import type { OmikujiFortuneId } from "@/features/culture/types";

export interface OmikujiFortune {
  id: OmikujiFortuneId;
  labelJa: string;
  labelZh: string;
  /** 抽出機率權重；六種合計 100。 */
  weight: number;
  color: string;
  poemJa: string;
  poemZh: string;
  studyJa: string;
  studyZh: string;
}

/**
 * 籤詩亭的六種日本神籤運勢。
 *
 * 籤詩與學習運勢小語皆為本站原創示意，不是任何神社的實際籤文；
 * 抽籤與綁籤只影響遊戲內收藏，不宣稱任何真實運勢。
 */
export const OMIKUJI_FORTUNES: OmikujiFortune[] = [
  {
    id: "daikichi",
    labelJa: "大吉",
    labelZh: "大吉",
    weight: 12,
    color: "#B23A2C",
    poemJa: "雲の上まで 晴れわたる空",
    poemZh: "晴空萬里，直上雲端。",
    studyJa: "学びの扉が大きく開く。新しい分野に踏み出すと、思いがけない収穫があるでしょう。",
    studyZh: "學習之門大開，勇於挑戰新領域會有意想不到的收穫。",
  },
  {
    id: "chukichi",
    labelJa: "中吉",
    labelZh: "中吉",
    weight: 20,
    color: "#C25E3A",
    poemJa: "花は咲けども 実を結ぶはこれから",
    poemZh: "花已綻放，結果尚待時日。",
    studyJa: "努力が実り始める時期。復習を重ねると、合格へぐっと近づきます。",
    studyZh: "努力開始結果，反覆複習會讓你離合格更近一步。",
  },
  {
    id: "shokichi",
    labelJa: "小吉",
    labelZh: "小吉",
    weight: 22,
    color: "#8A6A3B",
    poemJa: "小さな灯りが 足もとを照らす",
    poemZh: "一盞小燈，照亮腳邊。",
    studyJa: "小さな積み重ねが力になる。毎日の単語練習を大切にしましょう。",
    studyZh: "小小的累積就是力量，珍惜每天的單字練習。",
  },
  {
    id: "kichi",
    labelJa: "吉",
    labelZh: "吉",
    weight: 22,
    color: "#4F7A55",
    poemJa: "風は穏やかに 帆を押している",
    poemZh: "微風正輕輕推著船帆。",
    studyJa: "穏やかな追い風。今のペースを守れば、着実に成果が見えてきます。",
    studyZh: "順風正好，維持現在的步調就能穩穩看到成果。",
  },
  {
    id: "suekichi",
    labelJa: "末吉",
    labelZh: "末吉",
    weight: 16,
    color: "#6B6F86",
    poemJa: "冬のあとに 春は必ず来る",
    poemZh: "冬天之後，春天必會到來。",
    studyJa: "今は実感がなくても、続ければ後から芽が出ます。焦らず基礎を固めましょう。",
    studyZh: "現在也許沒有感覺，但持續下去之後會發芽；別急，先打好基礎。",
  },
  {
    id: "kyo",
    labelJa: "凶",
    labelZh: "凶",
    weight: 8,
    color: "#556070",
    poemJa: "雨の日には 傘を忘れずに",
    poemZh: "雨天別忘了帶傘。",
    studyJa: "調子が上がらない時は基礎に戻ろう。丁寧な見直しが運を呼びます。",
    studyZh: "狀況不好時就回到基礎，仔細複習會把好運喚回來。",
  },
];

export const OMIKUJI_FORTUNE_IDS = OMIKUJI_FORTUNES.map((fortune) => fortune.id);

export const OMIKUJI_BY_ID: Record<string, OmikujiFortune> = Object.fromEntries(
  OMIKUJI_FORTUNES.map((fortune) => [fortune.id, fortune]),
);

/** 非每日免費時的抽籤費用（遊戲金幣）。 */
export const OMIKUJI_COST = 10;

/** 外部 3D 綁籤架同時展示的紙籤數量；完整紀錄仍保存在存檔中。 */
export const OMIKUJI_TIE_DISPLAY_LIMIT = 8;

/** 凶與末吉會特別提示可綁籤祈願。 */
export const OMIKUJI_UNLUCKY_IDS: OmikujiFortuneId[] = ["suekichi", "kyo"];

export const OMIKUJI_DISCLAIMER_ZH =
  "籤詩與運勢小語為遊戲原創示意，不是任何神社的實際籤文；抽籤與綁籤只保存在這台裝置的遊戲進度中。";

/** 依權重抽出神籤；傳入固定亂數方便驗證。 */
export function drawOmikuji(random: () => number = Math.random): OmikujiFortune {
  const total = OMIKUJI_FORTUNES.reduce((sum, fortune) => sum + fortune.weight, 0);
  let roll = Math.min(0.999999, Math.max(0, random())) * total;
  for (const fortune of OMIKUJI_FORTUNES) {
    roll -= fortune.weight;
    if (roll < 0) return fortune;
  }
  return OMIKUJI_FORTUNES[OMIKUJI_FORTUNES.length - 1];
}

export function isOmikujiFortuneId(value: unknown): value is OmikujiFortuneId {
  return typeof value === "string" && OMIKUJI_FORTUNE_IDS.includes(value as OmikujiFortuneId);
}

/** 本機日期 key（YYYY-MM-DD），用於每日免費抽籤。 */
export function omikujiDateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
