/**
 * 弁天山鐘樓「108 除夜鐘・百八煩惱淨化」的隨機題庫（純資料）。
 *
 * 收錄神社與寺廟的建築稱謂、參拜作法與禁忌、除夜鐘與百八煩惱日文詞彙，
 * 中英日三語對照。抽十題與打散選項的規則在
 * `features/culture/temple/engine/templeBellQuizSession.ts`；
 * 本檔不得引入 React、Three.js 或瀏覽器 API。
 */

export type TempleBellQuizCategory = 'culture' | 'manners' | 'bonnou';

export interface TempleBellQuizOption {
  id: string;
  ja: string;
  zh: string;
  en: string;
}

export interface TempleBellQuizQuestion {
  id: string;
  category: TempleBellQuizCategory;
  /** 住持的日文提問。 */
  promptJa: string;
  promptZh: string;
  promptEn: string;
  options: TempleBellQuizOption[];
  answerId: string;
  /** 答錯時的提示：只說原因，不直接給答案。 */
  hintZh: string;
  hintEn: string;
  /** 這一題淨化掉的煩惱詞（對應 `TEMPLE_BONNOU_WORDS` 的 `ja`）。 */
  bonnouJa: string;
}

interface TempleBellQuestionSeed {
  id: string;
  category: TempleBellQuizCategory;
  ja: string;
  zh: string;
  en: string;
  /** 四個選項，依序為日文、繁中、英文。 */
  options: ReadonlyArray<readonly [string, string, string]>;
  /** 正確答案在 `options` 的索引（0～3）。 */
  answer: number;
  hintZh: string;
  hintEn: string;
  bonnou: string;
}

const OPTION_IDS = ['a', 'b', 'c', 'd'] as const;

function defineTempleBellQuestion(seed: TempleBellQuestionSeed): TempleBellQuizQuestion {
  return {
    id: seed.id,
    category: seed.category,
    promptJa: seed.ja,
    promptZh: seed.zh,
    promptEn: seed.en,
    options: seed.options.map(([ja, zh, en], index) => ({ id: OPTION_IDS[index] ?? 'a', ja, zh, en })),
    answerId: OPTION_IDS[seed.answer] ?? 'a',
    hintZh: seed.hintZh,
    hintEn: seed.hintEn,
    bonnouJa: seed.bonnou,
  };
}

const TEMPLE_BELL_QUESTION_SEEDS: ReadonlyArray<TempleBellQuestionSeed> = [
  // ── 神社 vs 寺廟：建築與稱謂 ───────────────────────────────────────────
  {
    id: 'torii-or-sanmon', category: 'culture',
    ja: '神社の入り口にある門はどれ？', zh: '神社的入口建築是哪一個？', en: 'Which gate stands at the entrance of a shrine?',
    options: [['鳥居', '鳥居', 'torii gate'], ['山門', '山門', 'sanmon gate'], ['仁王門', '仁王門', 'niomon gate'], ['楼門', '樓門', 'romon gate']],
    answer: 0,
    hintZh: '朱紅色的木構、沒有門扉的才是神社入口。', hintEn: 'The vermilion timber frame with no door leaves belongs to a shrine.', bonnou: '迷い',
  },
  {
    id: 'shrine-priest', category: 'culture',
    ja: '神社で神様に仕える人の呼び方は？', zh: '在神社侍奉神明的人怎麼稱呼？', en: 'What do you call the person who serves the kami at a shrine?',
    options: [['神主', '神主（神職）', 'kannushi (Shinto priest)'], ['住職', '住職', 'jushoku (head monk)'], ['お坊さん', '和尚', 'obosan (Buddhist monk)'], ['僧侶', '僧侶', 'soryo (monk)']],
    answer: 0,
    hintZh: '神社是神道的場所，寺廟才由住職與お坊さん負責。', hintEn: 'Shrines belong to Shinto; temples are run by a jushoku and monks.', bonnou: '焦り',
  },
  {
    id: 'miko', category: 'culture',
    ja: '神社で巫女さんがする仕事は？', zh: '神社裡的「巫女」負責什麼？', en: 'What does a miko do at a shrine?',
    options: [['神楽の奉納や御守りの授与', '奉納神樂、授予御守', 'Dancing kagura and handing out charms'], ['読経と法話', '誦經與說法', 'Chanting sutras and giving sermons'], ['坐禅の指導', '指導坐禪', 'Leading zazen meditation'], ['戒名をつける', '授予戒名', 'Granting posthumous names']],
    answer: 0,
    hintZh: '誦經、坐禪、戒名都是寺廟僧侶的工作。', hintEn: 'Sutras, zazen and posthumous names all belong to temple monks.', bonnou: '嫉妬',
  },
  {
    id: 'shamusho-nokyosho', category: 'culture',
    ja: 'お寺で御朱印をいただく場所は？', zh: '在寺廟領取御朱印的地方叫什麼？', en: 'What is the office called where you receive a goshuin at a temple?',
    options: [['納経所', '納經所', 'nokyosho (seal office)'], ['社務所', '社務所', 'shamusho (shrine office)'], ['拝殿', '拜殿', 'haiden (worship hall)'], ['本堂', '本堂', 'hondo (main hall)']],
    answer: 0,
    hintZh: '「社務所」是神社的辦公室，寺廟寫的是納経所或寺務所。', hintEn: 'Shamusho is the shrine office; temples use nokyosho or jimu-sho.', bonnou: '執着',
  },
  {
    id: 'haiden-hondo', category: 'culture',
    ja: '神社で参拝する建物はどれ？', zh: '在神社參拜時面向的建築是哪一個？', en: 'Which building do you face when worshipping at a shrine?',
    options: [['拝殿', '拜殿', 'haiden (worship hall)'], ['本堂', '本堂', 'hondo (main hall)'], ['庫裏', '庫裏（寺院廚房）', 'kuri (temple kitchen)'], ['鐘楼', '鐘樓', 'shoro (bell tower)']],
    answer: 0,
    hintZh: '拜殿是神社；本堂、庫裏、鐘樓都是寺廟建築。', hintEn: 'Haiden is the shrine hall; hondo, kuri and shoro are temple buildings.', bonnou: '怠け心',
  },
  {
    id: 'komainu-nio', category: 'culture',
    ja: '神社の参道にいる番人は？', zh: '守在神社參道兩側的守護獸是什麼？', en: 'Which guardian statues stand along a shrine approach?',
    options: [['狛犬', '狛犬', 'komainu (lion-dogs)'], ['仁王像', '仁王像', 'nio statues'], ['大仏', '大佛', 'great Buddha'], ['地蔵', '地藏', 'jizo statue']],
    answer: 0,
    hintZh: '仁王像守的是寺廟的山門。', hintEn: 'Nio statues guard the temple gate, not the shrine.', bonnou: '慢心',
  },
  {
    id: 'temizuya', category: 'culture',
    ja: '参拝の前に手と口を清める場所は？', zh: '參拜前清洗手與口的地方是？', en: 'Where do you purify your hands and mouth before worshipping?',
    options: [['手水舎', '手水舍', 'temizuya (purification fountain)'], ['常香炉', '常香爐', 'jokosen (incense burner)'], ['納経所', '納經所', 'nokyosho (seal office)'], ['絵馬掛け', '繪馬架', 'ema-kake (votive board rack)']],
    answer: 0,
    hintZh: '手水舍用一瓢水依序洗左手、右手與口。', hintEn: 'At the temizuya one ladle rinses the left hand, right hand and mouth.', bonnou: '不安',
  },
  {
    id: 'shimenawa', category: 'culture',
    ja: '神社で神域と俗世の境目を示すものは？', zh: '神社裡用來標示神域與世俗界線的是？', en: 'What marks the boundary of the sacred ground at a shrine?',
    options: [['注連縄', '注連繩', 'shimenawa (sacred rope)'], ['数珠', '念珠', 'juzu (prayer beads)'], ['梵鐘', '梵鐘', 'bonsho (temple bell)'], ['位牌', '牌位', 'ihai (memorial tablet)']],
    answer: 0,
    hintZh: '注連繩掛在鳥居與拜殿上，代表「這裡開始是神域」。', hintEn: 'The shimenawa hangs on torii and halls: sacred ground starts here.', bonnou: '疑い',
  },
  {
    id: 'bonsho-shoro', category: 'culture',
    ja: 'お寺の梵鐘がつるされている建物は？', zh: '寺廟裡吊掛梵鐘的建築叫什麼？', en: 'What is the building that holds a temple bell called?',
    options: [['鐘楼', '鐘樓', 'shoro (bell tower)'], ['拝殿', '拜殿', 'haiden (worship hall)'], ['社務所', '社務所', 'shamusho (shrine office)'], ['鳥居', '鳥居', 'torii gate']],
    answer: 0,
    hintZh: '鐘樓（しょうろう）就是吊梵鐘的地方，除夜鐘也在這裡敲。', hintEn: 'The shoro is the bell tower; the New Year bells are rung there too.', bonnou: '恐れ',
  },
  {
    id: 'goshintai-honzon', category: 'culture',
    ja: 'お寺で拝む対象を何という？', zh: '在寺廟裡參拜的對象叫什麼？', en: 'What is the object of worship enshrined in a temple called?',
    options: [['ご本尊', '御本尊', 'go-honzon (main deity)'], ['ご神体', '御神體', 'go-shintai (sacred body)'], ['ご神木', '御神木', 'go-shinboku (sacred tree)'], ['ご朱印', '御朱印', 'goshuin (seal stamp)']],
    answer: 0,
    hintZh: '御神體與御神木屬於神社；寺廟供奉的是御本尊。', hintEn: 'Go-shintai and go-shinboku are Shinto; a temple enshrines the go-honzon.', bonnou: '我執',
  },
  {
    id: 'kuri-temple', category: 'culture',
    ja: 'お寺の台所や住職の住まいを何という？', zh: '寺廟的廚房兼住職居所叫什麼？', en: 'What is the temple kitchen and living quarters called?',
    options: [['庫裏', '庫裏', 'kuri'], ['社務所', '社務所', 'shamusho'], ['手水舎', '手水舍', 'temizuya'], ['絵馬堂', '繪馬堂', 'ema-do']],
    answer: 0,
    hintZh: '庫裏（くり）是寺廟的廚房與住居，神社的辦公室才是社務所。', hintEn: 'Kuri is the temple kitchen and residence; shamusho is the shrine office.', bonnou: '物憂さ',
  },
  {
    id: 'omikuji-place', category: 'culture',
    ja: 'おみくじを引くのはどこ？', zh: '抽籤（おみくじ）通常在什麼地方？', en: 'Where do you usually draw a fortune slip?',
    options: [['社務所や授与所', '社務所或授與所', 'The shrine or temple office'], ['本堂の賽銭箱の中', '本堂的香油錢箱裡', 'Inside the offering box'], ['鐘楼の下', '鐘樓下方', 'Under the bell tower'], ['手水舎の水の中', '手水舍的水裡', 'In the purification water']],
    answer: 0,
    hintZh: '社務所・授与所是抽籤與買御守的地方。', hintEn: 'The office counter is where you draw fortunes and buy charms.', bonnou: '欲張り',
  },

  // ── 參拜作法與禁忌 ─────────────────────────────────────────────────
  {
    id: 'sanmon-etiquette', category: 'manners',
    ja: 'お寺の山門をくぐるとき、してはいけないことは？', zh: '跨過寺廟山門時，哪件事不可以做？', en: 'What should you avoid when passing through a temple gate?',
    options: [['敷居を踏む', '踩在門檻上', 'Stepping on the threshold'], ['軽く一礼する', '輕輕一禮', 'Bowing slightly'], ['参道の端を歩く', '靠參道兩側走', 'Walking along the edge of the path'], ['帽子を取る', '脫下帽子', 'Taking off your hat']],
    answer: 0,
    hintZh: '門檻（敷居）被視為神聖的界線，要跨過去。', hintEn: 'The wooden threshold marks a sacred boundary, so you step over it.', bonnou: '焦り',
  },
  {
    id: 'sando-center', category: 'manners',
    ja: '参道を歩くとき、避けるべき場所は？', zh: '走在參道上時，應該避開哪裡？', en: 'Where should you avoid walking on a shrine approach?',
    options: [['参道の真ん中', '參道正中央', 'The centre of the path'], ['参道の両端', '參道兩側', 'The edges of the path'], ['鳥居の手前', '鳥居前方', 'In front of the torii'], ['石段の下', '石階下方', 'Below the stone steps']],
    answer: 0,
    hintZh: '正中央是神明的通道，一般人靠兩側走。', hintEn: 'The middle is the kami path, so visitors keep to the sides.', bonnou: '慢心',
  },
  {
    id: 'temizu-order', category: 'manners',
    ja: '手水舎での正しい順番は？', zh: '在手水舍清洗的正確順序是？', en: 'What is the correct order at the purification fountain?',
    options: [['左手→右手→口→柄をすすぐ', '左手→右手→口→勺柄', 'Left hand, right hand, mouth, then the handle'], ['口→左手→右手→柄', '口→左手→右手→勺柄', 'Mouth, left hand, right hand, then the handle'], ['右手→口→左手→柄', '右手→口→左手→勺柄', 'Right hand, mouth, left hand, then the handle'], ['柄→口→左手→右手', '勺柄→口→左手→右手', 'Handle, mouth, left hand, right hand']],
    answer: 0,
    hintZh: '一瓢水洗兩手，倒一點在掌心漱口，最後讓勺柄流過水。', hintEn: 'One ladle for both hands, a sip poured into the palm, then rinse the handle.', bonnou: '怠け心',
  },
  {
    id: 'jokousen', category: 'manners',
    ja: '常香炉の煙はどうする？', zh: '常香爐的煙該怎麼做？', en: 'What do you do with the incense smoke at the burner?',
    options: [['体にかけて健康を願う', '把煙撥向身上祈求健康', 'Fan it over your body for good health'], ['煙を払いのける', '把煙揮開', 'Wave the smoke away'], ['煙を吸わないように息を止める', '憋氣不吸煙', 'Hold your breath'], ['煙に触れずに通り過ぎる', '不碰煙快速通過', 'Walk past without touching it']],
    answer: 0,
    hintZh: '「頭が良くなりますように」邊把煙撥向身體是常見的祈福做法。', hintEn: 'Fans say a wish while drawing the smoke over themselves.', bonnou: '悲しみ',
  },
  {
    id: 'shrine-bow-clap', category: 'manners',
    ja: '神社での参拝の作法は？', zh: '在神社參拜的作法是什麼？', en: 'What is the correct worship manner at a shrine?',
    options: [['二拝二拍手一拝', '二拜二拍手一拜', 'Two bows, two claps, one bow'], ['合掌して静かに一礼', '合掌後靜靜一禮', 'Palms together in one silent bow'], ['四拝四拍手', '四拜四拍手', 'Four bows, four claps'], ['一拝だけ', '只拜一次', 'A single bow']],
    answer: 0,
    hintZh: '拍手（柏手）是神社的作法；寺廟才只合掌不拍手。', hintEn: 'Clapping belongs to shrine worship; temples keep the palms still.', bonnou: '照れ',
  },
  {
    id: 'temple-worship', category: 'manners',
    ja: 'お寺での参拝の作法は？', zh: '在寺廟參拜的作法是什麼？', en: 'What is the correct way to worship at a temple?',
    options: [['合掌して静かに一礼', '合掌後靜靜一禮', 'Palms together in one silent bow'], ['二拝二拍手一拝', '二拜二拍手一拜', 'Two bows, two claps, one bow'], ['四拍手', '拍手四次', 'Four claps'], ['柏手を三回', '拍手三次', 'Three claps']],
    answer: 0,
    hintZh: '拍手（柏手）是神社的作法，寺廟不拍手。', hintEn: 'Clapping belongs to shrine worship, so temples keep the palms still.', bonnou: '執着',
  },
  {
    id: 'kashiwade', category: 'manners',
    ja: '神社で打つ手のことを何という？', zh: '在神社拍的掌叫什麼？', en: 'What is the clap called at a shrine?',
    options: [['柏手', '柏手', 'kashiwade'], ['合掌', '合掌', 'gassho'], ['数珠', '念珠', 'juzu'], ['読経', '誦經', 'dokyo']],
    answer: 0,
    hintZh: '「かしわで」是神社參拜的拍手名稱。', hintEn: 'Kashiwade is the Japanese name for the shrine clap.', bonnou: '嫉妬',
  },
  {
    id: 'saisen-quiet', category: 'manners',
    ja: '賽銭の正しい入れ方は？', zh: '香油錢該怎麼放才正確？', en: 'How should you place an offering at the shrine?',
    options: [['静かに入れて一礼する', '安靜放入後一禮', 'Place it quietly and bow'], ['遠くから投げ入れる', '從遠處投進去', 'Throw it in from a distance'], ['音を立てて落とす', '讓它發出大聲響', 'Drop it loudly'], ['賽銭箱の上に置く', '放在香油錢箱上', 'Leave it on top of the box']],
    answer: 0,
    hintZh: '投擲或硬丟硬幣被視為失禮，安靜放入才是禮貌。', hintEn: 'Tossing coins is rude; placing them quietly shows respect.', bonnou: '貪欲',
  },
  {
    id: 'ema-front', category: 'manners',
    ja: '絵馬に願い事を書くのはどこ？', zh: '繪馬的願望要寫在哪一面？', en: 'On which side of an ema do you write your wish?',
    options: [['文字が書いてある表', '有圖文的那一面（正面）', 'The decorated front side'], ['裏面', '背面', 'The back side'], ['縁の部分', '邊緣處', 'Along the edge'], ['ひもを結ぶ所', '綁繩子的地方', 'Where the cord is tied']],
    answer: 0,
    hintZh: '願望寫在正面，背面留白是規矩。', hintEn: 'Wishes go on the front; the back stays blank.', bonnou: '見栄',
  },
  {
    id: 'torii-bow', category: 'manners',
    ja: '鳥居をくぐる前にすることは？', zh: '通過鳥居之前該做什麼？', en: 'What do you do before passing through a torii?',
    options: [['一礼してからくぐる', '先一禮再通過', 'Bow once, then walk through'], ['走り抜ける', '快步跑過去', 'Run through it'], ['真ん中を早歩きで通る', '快步走正中央', 'Hurry along the middle'], ['スマホで写真を撮る', '先拍照', 'Take a photo first']],
    answer: 0,
    hintZh: '鳥居是神域的入口，通過前輕輕一禮是基本禮儀。', hintEn: 'A light bow at the torii marks entering sacred ground.', bonnou: '怒り',
  },
  {
    id: 'juzu-temple', category: 'manners',
    ja: '数珠を使うのはどちら？', zh: '念珠主要是哪一邊的參拜道具？', en: 'Prayer beads mainly belong to which tradition?',
    options: [['お寺', '寺廟', 'Temples'], ['神社', '神社', 'Shrines'], ['両方で必ず使う', '兩邊都一定要用', 'Both, always'], ['どちらでも使わない', '兩邊都不用', 'Neither']],
    answer: 0,
    hintZh: '數珠是佛教的法具，神社參拜不需要。', hintEn: 'Juzu are Buddhist implements; shrine visits do not use them.', bonnou: '虚栄',
  },
  {
    id: 'hondo-shoes', category: 'manners',
    ja: '本堂に上がるときはどうする？', zh: '要登上本堂時該怎麼做？', en: 'What must you do before stepping up into the main hall?',
    options: [['靴を脱ぐ', '脫鞋', 'Take off your shoes'], ['靴のまま上がる', '穿著鞋上去', 'Keep your shoes on'], ['土足で座る', '直接坐下', 'Sit down with shoes on'], ['走って上がる', '跑上去', 'Run up the steps']],
    answer: 0,
    hintZh: '本堂內是禮拜空間，一律脫鞋並安靜行走。', hintEn: 'The hall is a place of worship, so shoes come off and voices drop.', bonnou: '後悔',
  },

  // ── 除夜鐘與百八煩惱日文詞彙 ────────────────────────────────────────
  {
    id: 'joya-no-kane', category: 'culture',
    ja: '除夜の鐘は全部で何回つく？', zh: '除夜之鐘總共要敲幾下？', en: 'How many strokes are rung for the New Year bell?',
    options: [['108 回', '108 下', '108 strokes'], ['48 回', '48 下', '48 strokes'], ['88 回', '88 下', '88 strokes'], ['365 回', '365 下', '365 strokes']],
    answer: 0,
    hintZh: '一百零八煩惱的數目，也是除夜鐘的次數。', hintEn: 'It matches the number of worldly worries: one hundred and eight.', bonnou: '虚無',
  },
  {
    id: 'joya-timing', category: 'culture',
    ja: '除夜の鐘をつくのはいつ？', zh: '除夜之鐘是在什麼時候敲的？', en: 'When are the New Year bells rung?',
    options: [['大晦日の夜', '除夕夜', 'On New Year’s Eve'], ['元日の朝', '元旦早上', 'On New Year’s morning'], ['節分の夜', '節分之夜', 'On Setsubun night'], ['お盆の夜', '盂蘭盆節晚上', 'During Obon']],
    answer: 0,
    hintZh: '大晦日（十二月三十一日）的深夜開始敲，跨年前後共 108 下。', hintEn: 'The ringing starts late on 31 December and crosses midnight.', bonnou: '焦り',
  },
  {
    id: 'bonnou-meaning', category: 'bonnou',
    ja: '「煩悩」の意味は？', zh: '「煩悩」是什麼意思？', en: 'What does 「煩悩」 mean?',
    options: [['心を惑わす迷いの情念', '擾亂內心的迷惘情緒', 'Worldly desires that cloud the mind'], ['体の疲れ', '身體的疲勞', 'Physical tiredness'], ['季節の移り変わり', '季節變化', 'The change of seasons'], ['神様への感謝', '對神明的感謝', 'Gratitude to the kami']],
    answer: 0,
    hintZh: '佛教用語，指讓人苦惱的欲望與迷惘，共說有一百零八種。', hintEn: 'A Buddhist term for the desires that trouble us, counted as 108.', bonnou: '迷い',
  },
  {
    id: 'bonnou-mayoi', category: 'bonnou',
    ja: '「迷い」の意味は？', zh: '「迷い」是什麼意思？', en: 'What does 「迷い」 mean?',
    options: [['進む道が決められないこと', '迷惘、猶豫', 'being lost or undecided'], ['大喜び', '非常開心', 'great joy'], ['満腹', '吃得很飽', 'being full'], ['早起き', '早起', 'rising early']],
    answer: 0,
    hintZh: '動詞「迷う」的名詞形，指心裡拿不定主意。', hintEn: 'The noun form of mayou — not knowing which way to go.', bonnou: '迷い',
  },
  {
    id: 'bonnou-aseri', category: 'bonnou',
    ja: '「焦り」の意味は？', zh: '「焦り」是什麼意思？', en: 'What does 「焦り」 mean?',
    options: [['早く終わらせたくて気持ちがせくこと', '焦躁、著急', 'impatience and hurry'], ['熟睡', '熟睡', 'deep sleep'], ['感謝', '感謝', 'gratitude'], ['静寂', '寂靜', 'stillness']],
    answer: 0,
    hintZh: '動詞「焦る」的名詞形，心裡急著想快點完成。', hintEn: 'The noun form of aseru — rushing because you cannot wait.', bonnou: '焦り',
  },
  {
    id: 'bonnou-shuuchaku', category: 'bonnou',
    ja: '「執着」の意味は？', zh: '「執着」是什麼意思？', en: 'What does 「執着」 mean?',
    options: [['一つのことにこだわって離れられないこと', '執著、放不下', 'clinging attachment'], ['手放すこと', '放下', 'letting go'], ['散歩', '散步', 'taking a walk'], ['料理', '做菜', 'cooking']],
    answer: 0,
    hintZh: '佛教用語之一，指對某件事緊抓不放。', hintEn: 'A Buddhist term for holding on and refusing to release.', bonnou: '執着',
  },
  {
    id: 'bonnou-shitto', category: 'bonnou',
    ja: '「嫉妬」の意味は？', zh: '「嫉妬」是什麼意思？', en: 'What does 「嫉妬」 mean?',
    options: [['他人がうらやましくてねたむこと', '嫉妒', 'jealousy'], ['尊敬', '尊敬', 'respect'], ['空腹', '肚子餓', 'hunger'], ['睡魔', '睡意', 'sleepiness']],
    answer: 0,
    hintZh: '看到別人比自己好時，心裡酸澀的那種情緒。', hintEn: 'The sour feeling when someone else seems better off.', bonnou: '嫉妬',
  },
  {
    id: 'bonnou-namake', category: 'bonnou',
    ja: '「怠け心」の意味は？', zh: '「怠け心」是什麼意思？', en: 'What does 「怠け心」 mean?',
    options: [['やるべきことを怠ける気持ち', '惰性、懶散的心', 'a lazy, sluggish heart'], ['向上心', '上進心', 'the will to improve'], ['好奇心', '好奇心', 'curiosity'], ['正義感', '正義感', 'a sense of justice']],
    answer: 0,
    hintZh: '「怠ける（偷懶）」加上「心」，就是不想動的那顆心。', hintEn: 'Namakeru means to slack off; add kokoro and it names that heart.', bonnou: '怠け心',
  },
  {
    id: 'bonnou-mie', category: 'bonnou',
    ja: '「見栄」の意味は？', zh: '「見栄」是什麼意思？', en: 'What does 「見栄」 mean?',
    options: [['人によく見せたいという気持ち', '愛面子、虛榮', 'showing off for appearances'], ['視力が良いこと', '視力很好', 'having good eyesight'], ['景色が美しいこと', '景色優美', 'a beautiful view'], ['面倒見が良いこと', '很會照顧人', 'being caring']],
    answer: 0,
    hintZh: '「見栄を張る」就是為了好看而勉強撐場面。', hintEn: 'Mie o haru means keeping up appearances for others to see.', bonnou: '見栄',
  },
  {
    id: 'bonnou-manjin', category: 'bonnou',
    ja: '「慢心」の意味は？', zh: '「慢心」是什麼意思？', en: 'What does 「慢心」 mean?',
    options: [['自分はえらいと思い込んで油断すること', '自滿、驕傲', 'complacency and pride'], ['慎重', '慎重', 'caution'], ['遠慮', '客氣', 'modesty'], ['努力', '努力', 'effort']],
    answer: 0,
    hintZh: '覺得自己很了不起而鬆懈，就是慢心。', hintEn: 'Manshin is the slackening that comes from thinking too well of yourself.', bonnou: '慢心',
  },
  {
    id: 'bonnou-ikari', category: 'bonnou',
    ja: '「怒り」の意味は？', zh: '「怒り」是什麼意思？', en: 'What does 「怒り」 mean?',
    options: [['心の中で腹が立つこと', '憤怒', 'anger'], ['喜び', '喜悅', 'joy'], ['驚き', '驚訝', 'surprise'], ['眠気', '睡意', 'drowsiness']],
    answer: 0,
    hintZh: '動詞「怒る」的名詞形，心頭火起的那種情緒。', hintEn: 'The noun form of okoru — the feeling of fire rising in you.', bonnou: '怒り',
  },
  {
    id: 'bonnou-koukai', category: 'bonnou',
    ja: '「後悔」の意味は？', zh: '「後悔」是什麼意思？', en: 'What does 「後悔」 mean?',
    options: [['あとから悔やんで残念に思うこと', '後悔', 'regret'], ['期待', '期待', 'expectation'], ['満足', '滿足', 'satisfaction'], ['決心', '決心', 'resolve']],
    answer: 0,
    hintZh: '「ああすればよかった」と後から悔やむ気持ち。', hintEn: 'The wish afterwards that you had done things differently.', bonnou: '後悔',
  },
  {
    id: 'bonnou-kodoku', category: 'bonnou',
    ja: '「孤独」の意味は？', zh: '「孤独」是什麼意思？', en: 'What does 「孤独」 mean?',
    options: [['ひとりぼっちでさびしいこと', '孤獨、寂寞', 'loneliness'], ['大勢で賑わうこと', '熱鬧擁擠', 'being crowded'], ['仲間が多いこと', '朋友很多', 'having many friends'], ['静かな睡魔', '靜靜的睡意', 'quiet drowsiness']],
    answer: 0,
    hintZh: '「ひとりぼっち」と感じる心の状態。', hintEn: 'The state of feeling utterly on your own.', bonnou: '孤独',
  },
  {
    id: 'bonnou-ton-yoku', category: 'bonnou',
    ja: '「貪欲」の意味は？', zh: '「貪欲」是什麼意思？', en: 'What does 「貪欲」 mean?',
    options: [['いくらでも欲しがって満たされないこと', '貪心、欲求不滿', 'greed that is never satisfied'], ['節約', '節儉', 'thrift'], ['親切', '親切', 'kindness'], ['沈黙', '沉默', 'silence']],
    answer: 0,
    hintZh: '佛教三毒之一，想要更多、永不滿足的心。', hintEn: 'One of the three poisons: wanting more and never being full.', bonnou: '貪欲',
  },
];

/** 題庫本體：每次挑戰由引擎從這裡隨機抽十題。 */
export const TEMPLE_BELL_QUESTION_POOL: ReadonlyArray<TempleBellQuizQuestion> = TEMPLE_BELL_QUESTION_SEEDS.map(
  defineTempleBellQuestion,
);

/** 依 id 取題目（測試與除錯用）。 */
export function templeBellPoolQuestion(id: string): TempleBellQuizQuestion | null {
  return TEMPLE_BELL_QUESTION_POOL.find((question) => question.id === id) ?? null;
}
