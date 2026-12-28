/**
 * 首里赤瓦古民家民宿「美ら島の宿」住宿送餐劇情（純資料層）。
 *
 * 三幕對話：傍晚入住迎賓（玩家二選一回應）→ 夜晚送餐（ゴーヤーチャンプルー與
 * 海ぶどう＋學習卡）→ 清晨道別（恢復元氣與紀念書籤）。日文原文永久保留，
 * 中文與英文依 locale 二選一。紀念獎勵只存在於本次住宿劇情，不寫入任何存檔。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { CharacterAppearance } from '../../types';
import { SHURI_MINSHUKU, SHURI_MINSHUKU_FRONT_Z } from './shuriMinshuku';

export type OkinawaInnStayActId = 'welcome' | 'dinner' | 'farewell';
export type OkinawaInnStayReplyId = 'tatami' | 'tonight';

/** 一句三語台詞：`ja` 是原文，`zh`／`en` 是對應語系的自然翻譯。 */
export interface OkinawaInnStayLine {
  ja: string;
  zh: string;
  en: string;
}

export interface OkinawaInnStayReply {
  id: OkinawaInnStayReplyId;
  label: OkinawaInnStayLine;
  reply: OkinawaInnStayLine;
}

export interface OkinawaInnStayTerm {
  term: string;
  note: OkinawaInnStayLine;
}

export interface OkinawaInnStayLearningCard {
  title: OkinawaInnStayLine;
  body: OkinawaInnStayLine;
  terms: readonly OkinawaInnStayTerm[];
}

export interface OkinawaInnStayReward {
  nameJa: string;
  nameZh: string;
  nameEn: string;
  recovered: OkinawaInnStayLine;
  note: OkinawaInnStayLine;
}

export interface OkinawaInnStayAct {
  id: OkinawaInnStayActId;
  /** 第一幕／第二幕／第三幕。 */
  label: OkinawaInnStayLine;
  title: OkinawaInnStayLine;
  lines: readonly OkinawaInnStayLine[];
  replies?: readonly OkinawaInnStayReply[];
  learning?: OkinawaInnStayLearningCard;
  reward?: OkinawaInnStayReward;
}

export const OKINAWA_INN_ACT_ORDER: readonly OkinawaInnStayActId[] = ['welcome', 'dinner', 'farewell'];

export const OKINAWA_INN_HOSTESS = {
  nameJa: '女将・みどり',
  nameZh: '老闆娘・みどり',
  nameEn: 'Midori, the innkeeper',
  roleJa: '首里の赤瓦の宿の女将',
  roleZh: '首里赤瓦古民家民宿老闆娘',
  roleEn: 'Innkeeper of the Shuri red-tile guesthouse',
} as const;

export const OKINAWA_INN_HOSTESS_APPEARANCE: CharacterAppearance = {
  headwear: 'none',
  hairStyle: 'buns',
  hairColor: 'chestnut',
  skinTone: 'warm',
  eyeStyle: 1,
  eyebrowStyle: 1,
  mouthStyle: 1,
  eyeColor: 'deep-brown',
  outfit: 'hakone-yukata',
  shirtColor: '#7a3b46',
  pet: 'none',
  equippedKeepsake: null,
};

export const OKINAWA_INN_STAY_ACTS: readonly OkinawaInnStayAct[] = [
  {
    id: 'welcome',
    label: { ja: '第一幕', zh: '第一幕', en: 'Act 1' },
    title: {
      ja: '夕暮れのチェックイン',
      zh: '傍晚辦理入住',
      en: 'Check-in at dusk',
    },
    lines: [
      {
        ja: 'はいさい！首里の赤瓦の宿へ、めんそーれ（ようこそ）。長旅でお疲れでしょう？ゆっくりしていってくださいね。',
        zh: '嗨賽！歡迎來到首里的赤瓦古民家民宿。長途旅行累了吧？請在這裡好好放鬆休息喔。',
        en: 'Haisai! Welcome to our red-tile traditional inn in Shuri. You must be tired from your long journey—please make yourself at home.',
      },
      {
        ja: 'お部屋はこちら、畳の匂いが優しいでしょう。鍵はかけなくて大丈夫、ゆんたくしながら待っていますね。',
        zh: '房間在這裡，榻榻米的香氣很溫柔吧。不用鎖門，我會一邊和您聊天一邊等您喔。',
        en: 'Your room is right this way. The scent of tatami is gentle, isn\'t it? No need to lock the door—I will be chatting nearby while I wait.',
      },
    ],
    replies: [
      {
        id: 'tatami',
        label: {
          ja: '畳の香りがして、とても落ち着きます。',
          zh: '榻榻米香氣讓人感覺好平靜。',
          en: 'The scent of tatami is so calming.',
        },
        reply: {
          ja: 'でしょう？昔ながらのい草は、旅の疲れをすっとほどいてくれますよ。',
          zh: '對吧？傳統藺草的香氣，總能溫柔地化解旅途的疲憊。',
          en: 'Right? The rush grass has been soothing tired travellers for generations.',
        },
      },
      {
        id: 'tonight',
        label: {
          ja: '今夜はここに泊まらせてください！',
          zh: '今晚請讓我借住一晚！',
          en: 'Please let me stay here tonight!',
        },
        reply: {
          ja: 'もちろん！今日はうちの子になったつもりで、のんびりしてくださいね。',
          zh: '當然！今晚就把這裡當自己家，好好放鬆吧。',
          en: 'Of course! Tonight, consider yourself part of the family and relax.',
        },
      },
    ],
  },
  {
    id: 'dinner',
    label: { ja: '第二幕', zh: '第二幕', en: 'Act 2' },
    title: {
      ja: '夜食のチャンプルー',
      zh: '夜晚送餐・沖繩家常料理',
      en: 'Night meal · Okinawan home cooking',
    },
    lines: [
      {
        ja: 'お待たせしました！沖縄の家庭料理、ゴーヤーチャンプルーと海ぶどうですよ。たくさん食べて、元気をつけてくださいね。',
        zh: '久等囉！這是沖繩的家常料理「苦瓜炒什錦」和「海葡萄」喔。請多吃一點，好好補充體力吧！',
        en: 'Thank you for waiting! Here is some home-style Okinawan cooking—Goya Chanpuru and sea grapes. Eat up and recharge your energy!',
      },
      {
        ja: 'ゴーヤーのほろ苦さと、海ぶどうのぷちぷち。島の夜は、この二つで決まりさあ。',
        zh: '苦瓜的微苦，配上「啵滋啵滋」的海葡萄。島上的夜晚，就靠這兩味定案啦。',
        en: 'The gentle bitterness of goya and the pop of sea grapes—that is how an island night is meant to taste.',
      },
    ],
    learning: {
      title: { ja: '学習カード', zh: '學習卡・沖繩的招待之語', en: 'Learning card · Words of Okinawan hospitality' },
      body: {
        ja: '「めんそーれ」は沖縄方言の「ようこそ」、「チャンプルー」は食材を混ぜて炒める意味です。',
        zh: '「めんそーれ」是沖繩方言的「歡迎光臨」；「チャンプルー」代表把各種食材拌炒在一起，象徵沖繩包容多元的溫暖人情味。',
        en: '"Mensōre" means "welcome" in the Okinawan dialect, while "Chanpurū" means "mixed together"—a symbol of Okinawa\'s warm, inclusive spirit.',
      },
      terms: [
        {
          term: 'めんそーれ',
          note: {
            ja: '沖縄方言の「ようこそ」。玄関で交わす一番あたたかい挨拶です。',
            zh: '沖繩方言的「歡迎光臨」，在玄關最溫暖的一句問候。',
            en: '"Welcome" in the Okinawan dialect—the warmest greeting at any doorway.',
          },
        },
        {
          term: 'チャンプルー',
          note: {
            ja: '食材を混ぜて炒めること。多様さを受け入れる島の気質を表します。',
            zh: '把各種食材混在一起拌炒，象徵包容多元的沖繩人情味。',
            en: '"Mixed together": ingredients stir-fried as one, a symbol of Okinawa\'s inclusive warmth.',
          },
        },
        {
          term: '海ぶどう',
          note: {
            ja: 'ぷちぷちとした食感の海藻。沖縄の食卓の名脇役です。',
            zh: '口感「啵滋啵滋」的海藻，是沖繩餐桌上的招牌配角。',
            en: 'Sea grapes: briny little pearls of seaweed, a signature side dish of Okinawa.',
          },
        },
      ],
    },
  },
  {
    id: 'farewell',
    label: { ja: '第三幕', zh: '第三幕', en: 'Act 3' },
    title: {
      ja: '朝の見送り',
      zh: '清晨道別',
      en: 'Farewell at daybreak',
    },
    lines: [
      {
        ja: 'おはようございます！よく眠れましたか？いってらっしゃい、今日も素敵な沖縄の旅になりますように！',
        zh: '早安！昨晚睡得好嗎？一路順風，祝你今天也有一趟美好的沖繩之旅！',
        en: 'Good morning! Did you sleep well? Have a wonderful trip—may your Okinawan adventure today be filled with joy!',
      },
      {
        ja: 'はい、これは宿のしおり。三線の形をした小さな栞です。旅の思い出に持っていってね。',
        zh: '來，這個給您，是民宿的小書籤，做成三線的形狀。帶在身上，當作這趟旅行的紀念吧。',
        en: 'Here, take this—our inn bookmark, shaped like a sanshin. A little keepsake of your stay.',
      },
    ],
    reward: {
      nameJa: '美ら島の宿 宿泊記念・三線の栞（ちゅらしまのやど しゅくはくきねん・さんしんのしおり）',
      nameZh: '美ら島之宿 住宿紀念・三線書籤',
      nameEn: 'Churashima Inn Stay Keepsake · Sanshin Bookmark',
      recovered: {
        ja: '元気いっぱい！ゴーヤーと海ぶどうのおかげで、体も心もすっきりです。',
        zh: '元氣全滿！多虧了苦瓜與海葡萄，身體和心情都清爽了。',
        en: 'Energy fully restored! Thanks to the goya and sea grapes, body and mind feel refreshed.',
      },
      note: {
        ja: 'この宿泊記念は今回の物語だけの思い出。セーブデータには書き込みません。',
        zh: '這份住宿紀念只存在於本次住宿劇情，不會寫入存檔。',
        en: 'This keepsake lives only inside this stay story; nothing is written to your save data.',
      },
    },
  },
];

export const OKINAWA_INN_ACT_BY_ID = new Map(OKINAWA_INN_STAY_ACTS.map((act) => [act.id, act]));

export function okinawaInnAct(actId: OkinawaInnStayActId): OkinawaInnStayAct {
  return OKINAWA_INN_ACT_BY_ID.get(actId) ?? OKINAWA_INN_STAY_ACTS[0];
}

/** 正面入口所在的格柵拉門（建築中央偏東的敞開門扇）。 */
const ENTRANCE_BAY_X = 1.3;

/**
 * 古民家入口與玩家走出民宿後的站立點（世界座標）。
 * 座標直接從 `SHURI_MINSHUKU` 推算，3D 拉門、點擊判定與傳送落點共用同一份數字。
 */
export const OKINAWA_INN_ENTRANCE = {
  doorX: SHURI_MINSHUKU.x + ENTRANCE_BAY_X,
  doorZ: SHURI_MINSHUKU_FRONT_Z - 0.06,
  standX: SHURI_MINSHUKU.x + ENTRANCE_BAY_X,
  standZ: SHURI_MINSHUKU_FRONT_Z + 0.78,
  /** 走回島上時面向民宿大門。 */
  standYaw: Math.PI,
  /** 靠近拉門多近才顯示「入住」提示氣泡（公尺）。 */
  promptRadius: 2.6,
} as const;

/**
 * 整面拉門牆的點擊熱區：只要點在這片門牆上都能入住，不必精準點兩片門扇。
 * 緣側兩側長椅的坐下熱區都在這個範圍之外，兩種互動不會互相搶點擊。
 */
export const OKINAWA_INN_DOOR_HOTZONE = {
  minX: OKINAWA_INN_ENTRANCE.doorX - 1.25,
  maxX: OKINAWA_INN_ENTRANCE.doorX + 1.25,
  minZ: OKINAWA_INN_ENTRANCE.doorZ - 0.24,
  maxZ: OKINAWA_INN_ENTRANCE.doorZ + 0.12,
} as const;
