/**
 * 沖繩旅行島路人／隨機觀光客的「靠近自動問候」台詞（純資料層）。
 *
 * 每位非主線路人配一句符合當地氛圍的短問候：日文原文＋繁中＋英文。
 * 中文模式顯示日文＋繁中，英文模式顯示日文＋英文。
 * 問候氣泡的感應半徑與淡出邏輯在 `features/okinawa/travelChats/passerbyGreeting`。
 */
import type { OkinawaCasualNpcId } from './travelCasualChats/types';

export interface OkinawaPasserbyGreeting {
  ja: string;
  zh: string;
  en: string;
}

/** 廣場街頭藝人的問候 ID（與 `SENAGA_PLAZA_BUSKER` 同一人）。 */
export const OKINAWA_PLAZA_BUSKER_GREETING_ID = 'senaga-plaza-busker';

/** 12 位自由對話路人：依所在觀光區給一句自然短問候。 */
export const OKINAWA_CASUAL_GREETINGS: Record<OkinawaCasualNpcId, OkinawaPasserbyGreeting> = {
  'airport-ground-staff': {
    ja: 'いらっしゃいませ！沖縄へようこそ〜',
    zh: '歡迎光臨！歡迎來到沖繩～',
    en: 'Welcome! Welcome to Okinawa~',
  },
  'arriving-tourist': {
    ja: 'こんにちは！わたしも観光に来たんですよ。',
    zh: '你好！我也是來觀光的喔。',
    en: 'Hi there! I am here sightseeing too.',
  },
  'soba-stall-owner': {
    ja: 'へいらっしゃい！そば、ゆっくり味わってね。',
    zh: '歡迎光臨！請慢慢品嚐沖繩麵。',
    en: 'Welcome! Take your time and enjoy the soba.',
  },
  'bingata-clerk': {
    ja: '紅型の色、とってもきれいでしょう？',
    zh: '紅型的顏色是不是很漂亮呢？',
    en: 'The bingata colours are lovely, aren\'t they?',
  },
  'konbini-clerk': {
    ja: 'いらっしゃいませ！今日もいい天気ですね。',
    zh: '歡迎光臨！今天天氣也很好呢。',
    en: 'Welcome in! Nice weather again today.',
  },
  'pokago-grandma': {
    ja: 'あら、こんにちは。ゆっくり歩いていきなさいね。',
    zh: '哎呀，你好呀。慢慢走、別急喔。',
    en: 'Oh, hello there. Take your time walking, dear.',
  },
  'tsuboya-potter': {
    ja: 'こんにちは！土のにおい、いいでしょう？',
    zh: '你好！泥土的香味很棒吧？',
    en: 'Hello! Nothing beats the smell of fresh clay, right?',
  },
  'shuri-grandma': {
    ja: 'こんにちは。首里の坂道は気をつけてね。',
    zh: '你好。首里的坡道要小心走喔。',
    en: 'Hello. Mind your step on the Shuri slopes.',
  },
  'minshuku-helper': {
    ja: 'いらっしゃい！お茶でもどうぞ〜',
    zh: '歡迎！要不要喝杯茶呢～',
    en: 'Welcome! Would you like some tea?',
  },
  'senaga-cafe-clerk': {
    ja: 'こんにちは！海の風が気持ちいいですね〜',
    zh: '你好！海風吹起來真舒服呢～',
    en: 'Hello! The ocean breeze feels wonderful~',
  },
  'sunset-photographer': {
    ja: 'こんにちは！夕日がきれいな時間ですよ。',
    zh: '你好！現在是夕陽最美的時刻喔。',
    en: 'Hello! This is the best time for the sunset.',
  },
  'taketomi-guide': {
    ja: 'はいさい！星の砂、探してみる？',
    zh: '嗨！要不要一起找找星砂呢？',
    en: 'Haisai! Want to look for star sand with me?',
  },
};

/** 瀬長島廣場的 3 位隨機觀光客＋1 位街頭藝人。 */
export const OKINAWA_PLAZA_GREETINGS: Record<string, OkinawaPasserbyGreeting> = {
  'senaga-stroller-a': {
    ja: 'こんにちは！いい散歩日和ですね〜',
    zh: '你好！真是適合散步的好天氣呢～',
    en: 'Hello! Perfect weather for a stroll~',
  },
  'senaga-stroller-b': {
    ja: 'やあ！写真、撮りましょうか？',
    zh: '嗨！要幫你拍張照嗎？',
    en: 'Hi! Shall I take a photo for you?',
  },
  'senaga-photographer': {
    ja: 'こんにちは。海と空の青がきれいですね。',
    zh: '你好，海和天空的藍都好美呢。',
    en: 'Hello. The blue of the sea and sky is beautiful.',
  },
  [OKINAWA_PLAZA_BUSKER_GREETING_ID]: {
    ja: 'こんにちは！三線の音、聞いていってね。',
    zh: '你好！留下來聽聽三線的聲音吧。',
    en: 'Hello! Stay a while and listen to my sanshin.',
  },
};
