/**
 * 戀愛心動島六位 NPC 的資料契約。
 *
 * 3D 模型由外部建模工具製作後上傳到 public/models/love/{id}.glb；
 * 立繪放在 public/images/love/{id}_normal.png。兩者都允許缺席，
 * 場景會自動降級為色票名牌與立繪預留框。
 */
import type { LoveZoneId } from './island';
import type { LoveNpcId } from './types';

export type LoveNpcSchedule = 'day' | 'night';

export type LoveNpcOption = {
  label: string;
  reply: string;
  affection: number;
};

export type LoveNpcSpec = {
  id: LoveNpcId;
  name: string;
  /** 英文羅馬拼音，名牌依目前語言切換顯示。 */
  nameEn: string;
  kana: string;
  role: string;
  zone: LoveZoneId;
  schedule: LoveNpcSchedule;
  /** 沙盒座標（x, z）；高度由 loveLayout 的 getLoveGroundHeight 計算。 */
  position: [number, number];
  /**
   * 相對於 getLoveGroundHeight 的額外貼地微調；星光舞台木地板已納入地面高度，
   * 一般角色留空即可。
   */
  groundOffset?: number;
  rotation: number;
  /** 固定守望型 NPC：不巡邏也不平移，只在定點面向玩家做律動。 */
  stationary?: boolean;
  /** 玩家進入這個半徑就柔和轉向並打招呼；預設 3.5，守望型巫女為 4.0。 */
  senseRadius?: number;
  palette: { primary: string; accent: string; hair: string };
  tagline: string;
  lineKanji: string;
  lineKana: string;
  options: LoveNpcOption[];
};

export const LOVE_NPCS: LoveNpcSpec[] = [
  {
    id: 'haru',
    name: 'ハル',
    nameEn: 'Haru',
    kana: 'はる',
    role: '咖啡餐車店長',
    zone: 'coast',
    schedule: 'day',
    // 站在咖啡餐車窗口正前方、面向木棧道；與車體保持 1.6m 淨空。
    position: [-43.705, 17.623],
    rotation: Math.PI / 2,
    palette: { primary: '#f4d6bd', accent: '#b56f4c', hair: '#5a3a2a' },
    tagline: '海風咖啡廳的溫柔店長，總記得你喜歡的甜度。',
    lineKanji: 'いらっしゃいませ。今日はミルクティーラテ、いかがですか？',
    lineKana: 'いらっしゃいませ。きょうは ミルクティーラテ、いかがですか？',
    options: [
      { label: '「ハルさんのラテが好きです」', reply: 'ありがとう。じゃあ、今日はハートのラテアートにしちゃおうかな。', affection: 2 },
      { label: '「海風が気持ちいいですね」', reply: 'でしょ？この島の午後は、ずっとここにいたくなるんだ。', affection: 1 },
      { label: '「ちょっと苦手かも…」', reply: 'ふふ、大丈夫。次は甘めに作るね。', affection: 0 },
    ],
  },
  {
    id: 'momo',
    name: 'モモ',
    nameEn: 'Momo',
    kana: 'もも',
    role: '觀光案內所接待',
    zone: 'dock',
    schedule: 'day',
    position: [9, 41],
    rotation: -0.6,
    palette: { primary: '#ffd9e2', accent: '#e88aa4', hair: '#7b4a3a' },
    tagline: '心動廣場的元氣案內員，口袋裡永遠有地圖與糖果。',
    lineKanji: 'ようこそ、ときめき恋の島へ！まずは心動広場を散歩してみてね。',
    lineKana: 'ようこそ、ときめきこいのしまへ！まずは しんどうひろばを さんぽしてみてね。',
    options: [
      { label: '「案内してくれますか？」', reply: 'もちろん！まずは噴水池、それから海風のカフェへご案内します。', affection: 2 },
      { label: '「この島の名前の由来は？」', reply: '恋が実るようにって、島主さんが名付けたんだって。素敵でしょ？', affection: 1 },
      { label: '「一人で大丈夫です」', reply: 'そっか。でも迷ったら、いつでも声をかけてね。', affection: 0 },
    ],
  },
  {
    id: 'kotoha',
    name: 'コトハ',
    nameEn: 'Kotoha',
    kana: 'ことは',
    role: '結緣神社巫女',
    zone: 'shrine',
    schedule: 'day',
    // 拜殿前的石階參道上（紅色鳥居之間），面向登島參拜方向守望。
    position: [2.6, -31.5],
    rotation: -0.22,
    stationary: true,
    senseRadius: 4.0,
    palette: { primary: '#fbe8ee', accent: '#c8464f', hair: '#2f2630' },
    tagline: '結緣神社的巫女，說話輕柔，會替旅人寫下心願。',
    lineKanji: 'この桜の下で願いをかけると、縁が結ばれると言われています。',
    lineKana: 'このさくらのしたで ねがいをかけると、えんが むすばれると いわれています。',
    options: [
      { label: '「一緒に願ってもいいですか？」', reply: 'はい。では、二人で同じ絵馬に願いを書きましょう。', affection: 2 },
      { label: '「おみくじを引いてみたいです」', reply: 'どうぞ。大吉が出ますように…ふふ。', affection: 1 },
      { label: '「願いは秘密です」', reply: 'それでも大丈夫。神様はちゃんと聞いてくれますよ。', affection: 0 },
    ],
  },
  {
    id: 'ren',
    name: 'レン',
    nameEn: 'Ren',
    kana: 'れん',
    role: '風鈴工坊職人',
    zone: 'market',
    schedule: 'night',
    position: [47, 5],
    rotation: -1.2,
    palette: { primary: '#cfe4f5', accent: '#4f7fa8', hair: '#242b38' },
    tagline: '玻璃工坊的年輕職人，把夜海的風聲燒進風鈴裡。',
    lineKanji: '風鈴の音、聞こえた？夏の夜は特にきれいなんだ。',
    lineKana: 'ふうりんの おと、きこえた？なつのよるは とくに きれいなんだ。',
    options: [
      { label: '「一つ作ってみたいです」', reply: 'いいね。じゃあ、君の好きな色で吹いてみよう。', affection: 2 },
      { label: '「音がとても澄んでいますね」', reply: 'ありがとう。夜海の風は、ガラスをよく鳴らしてくれるんだ。', affection: 1 },
      { label: '「少し割れそうで怖いです」', reply: '大丈夫、ゆっくりでいい。僕が横で支えるから。', affection: 1 },
    ],
  },
  {
    id: 'shion',
    name: 'シオン',
    nameEn: 'Shion',
    kana: 'しおん',
    role: '櫻花茶席主人',
    zone: 'shrine',
    schedule: 'night',
    position: [14, -37],
    rotation: -1.15,
    palette: { primary: '#e9d8f0', accent: '#8a6aa8', hair: '#3a2f46' },
    tagline: '櫻花神木下的茶席主人，總在夜裡留一盞燈。',
    lineKanji: '桜茶をどうぞ。ゆっくりしていってくださいね。',
    lineKana: 'さくらちゃを どうぞ。ゆっくり していってくださいね。',
    options: [
      { label: '「とても落ち着きます」', reply: 'それはよかった。夜の桜は、昼より少しだけ優しいんです。', affection: 2 },
      { label: '「お茶の淹れ方を教えてください」', reply: 'いいですよ。まずは湯を少し冷ましてから、ゆっくり注ぎます。', affection: 1 },
      { label: '「そろそろ行きますね」', reply: 'はい。また灯を点けて待っていますね。', affection: 0 },
    ],
  },
  {
    id: 'reina',
    name: 'レイナ',
    nameEn: 'Reina',
    kana: 'れいな',
    role: '星光舞台歌姬',
    zone: 'stage',
    schedule: 'night',
    position: [38, -27],
    rotation: 0,
    palette: { primary: '#c9c2f5', accent: '#6d5bd0', hair: '#1f2436' },
    tagline: '夜海舞台的歌姬，把心動寫成一首首安可曲。',
    lineKanji: '今夜のステージ、あなたにも届けたいな。一緒に歌う？',
    lineKana: 'こんやの ステージ、あなたにも とどけたいな。いっしょに うたう？',
    options: [
      { label: '「ぜひ歌いたいです！」', reply: 'やった！じゃあ、サビは一緒に歌おうね。', affection: 2 },
      { label: '「歌声がすごく綺麗でした」', reply: 'ありがとう。あなたの言葉、いちばんのアンコールかも。', affection: 2 },
      { label: '「聞いているだけで幸せです」', reply: 'それなら、あなたのためにもう一曲歌っちゃおうかな。', affection: 1 },
    ],
  },
];

export const LOVE_NPC_BY_ID = new Map(LOVE_NPCS.map((npc) => [npc.id, npc]));

export function loveNpcsForSchedule(schedule: LoveNpcSchedule): LoveNpcSpec[] {
  return LOVE_NPCS.filter((npc) => npc.schedule === schedule);
}
