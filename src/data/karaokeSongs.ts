/**
 * 演歌與 J-POP 歌姬・歌王島曲庫。
 * 全部歌詞皆為本平台原創練習段落，僅以年代風格（演歌／80s City Pop／現代 J-POP）致敬，
 * 不重製任何既有歌曲歌詞；「🔍 前往 YouTube」連結僅導向年代風格搜尋結果。
 */

export type KaraokeEra = '1980-1999' | '2000-2019' | '2020-2026';
export type KaraokeLevel = 'N5' | 'N4' | 'N3';
export type KaraokeStyle = 'enka' | 'citypop' | 'jpop' | 'disco';

export interface KaraokeWord {
  /** 顯示用漢字（或假名） */
  jp: string;
  /** 比對用平假名 */
  kana: string;
  meaningZh: string;
}

export interface KaraokeCapsule {
  term: string;
  reading: string;
  explanation: string;
}

export interface KaraokeLine {
  /** 以「漢字(ふりがな)」標記的歌詞 */
  jp: string;
  /** 整句平假名（語音辨識比對用） */
  kana: string;
  zh: string;
  /** 節奏模式每句拍數 */
  beats: number;
  words: KaraokeWord[];
  capsules: KaraokeCapsule[];
}

export interface KaraokeSong {
  id: string;
  title: string;
  titleKana: string;
  era: KaraokeEra;
  year: number;
  level: KaraokeLevel;
  style: KaraokeStyle;
  styleLabel: string;
  tempo: number;
  accent: string;
  description: string;
  youtubeQuery: string;
  lines: KaraokeLine[];
}

export const KARAOKE_ERAS: { value: KaraokeEra | 'all'; label: string }[] = [
  { value: 'all', label: '全部曲目' },
  { value: '1980-1999', label: '1980–1999 昭和平成經典' },
  { value: '2000-2019', label: '2000–2019 國民金曲' },
  { value: '2020-2026', label: '2020–2026 新世代流行' },
];

export const KARAOKE_LEVELS: { value: KaraokeLevel | 'all'; label: string }[] = [
  { value: 'all', label: '全部級別' },
  { value: 'N5', label: 'N5 入門' },
  { value: 'N4', label: 'N4 基礎' },
  { value: 'N3', label: 'N3 進階' },
];

export const karaokeSongs: KaraokeSong[] = [
  {
    id: 'kawagiri-no-yado',
    title: '川霧の宿',
    titleKana: 'かわぎりのやど',
    era: '1980-1999',
    year: 1985,
    level: 'N4',
    style: 'enka',
    styleLabel: '昭和演歌風',
    tempo: 92,
    accent: '#d4738a',
    description: '返鄉途中，霧氣慢慢散開的昭和演歌練習段。慢速、長音多，適合第一次開口唱日文歌。',
    youtubeQuery: '1980年代 演歌 名曲 カラオケ',
    lines: [
      {
        jp: '川(かわ)の霧(きり)が ゆっくり晴(は)れて',
        kana: 'かわのきりがゆっくりはれて',
        zh: '河上的霧慢慢散去了',
        beats: 4,
        words: [
          { jp: '川', kana: 'かわ', meaningZh: '河川' },
          { jp: '霧', kana: 'きり', meaningZh: '霧' },
          { jp: '晴れて', kana: 'はれて', meaningZh: '放晴、散去' },
        ],
        capsules: [
          { term: '〜て', reading: 'て形', explanation: '「晴れて」是晴れる的て形，把「霧散開」接到後面的畫面，像歌詞中的長鏡頭。' },
        ],
      },
      {
        jp: 'ふるさとの町(まち)が 見(み)えてきた',
        kana: 'ふるさとのまちがみえてきた',
        zh: '故鄉的城鎮逐漸出現在眼前',
        beats: 4,
        words: [
          { jp: '町', kana: 'まち', meaningZh: '城鎮' },
          { jp: '見えてきた', kana: 'みえてきた', meaningZh: '逐漸看見' },
        ],
        capsules: [
          { term: '〜てくる', reading: 'てくる', explanation: '表示狀態從遠到近、逐漸出現。「見えてきた」＝慢慢看得見了。' },
        ],
      },
      {
        jp: '母(はは)の手紙(てがみ)を もう一度(いちど)読(よ)む',
        kana: 'ははのてがみをもういちどよむ',
        zh: '把母親的信再讀一次',
        beats: 4,
        words: [
          { jp: '母', kana: 'はは', meaningZh: '母親' },
          { jp: '手紙', kana: 'てがみ', meaningZh: '信件' },
          { jp: '読む', kana: 'よむ', meaningZh: '閱讀' },
        ],
        capsules: [
          { term: 'もう一度', reading: 'もういちど', explanation: '「再一次」。放在動詞前面，例如「もう一度読む」＝再讀一次。' },
          { term: '〜を', reading: 'を', explanation: '「手紙を読む」用を標示閱讀的對象，是 N5 最重要的助詞之一。' },
        ],
      },
      {
        jp: '明日(あした)はきっと いい日(ひ)になる',
        kana: 'あしたはきっといいひになる',
        zh: '明天一定會是美好的一天',
        beats: 4,
        words: [
          { jp: '明日', kana: 'あした', meaningZh: '明天' },
          { jp: 'いい日', kana: 'いいひ', meaningZh: '好日子' },
          { jp: 'になる', kana: 'になる', meaningZh: '成為' },
        ],
        capsules: [
          { term: '〜になる', reading: 'になる', explanation: '名詞＋になる表示變化結果：「いい日になる」＝變成美好的一天。' },
        ],
      },
    ],
  },
  {
    id: 'mayonaka-drive',
    title: '真夜中のドライブ',
    titleKana: 'まよなかのどらいぶ',
    era: '1980-1999',
    year: 1994,
    level: 'N3',
    style: 'citypop',
    styleLabel: '90s City Pop 風',
    tempo: 104,
    accent: '#5f9bd6',
    description: '霓虹映在車窗上的城市流行曲練習段，練習「〜ながら」「〜ように」等 N3 句型。',
    youtubeQuery: '1990年代 シティポップ 名曲',
    lines: [
      {
        jp: '真夜中(まよなか)の街(まち)を 車(くるま)で走(はし)る',
        kana: 'まよなかのまちをくるまではしる',
        zh: '在深夜的街道上開車奔馳',
        beats: 4,
        words: [
          { jp: '真夜中', kana: 'まよなか', meaningZh: '深夜' },
          { jp: '街', kana: 'まち', meaningZh: '街道' },
          { jp: '車', kana: 'くるま', meaningZh: '車子' },
          { jp: '走る', kana: 'はしる', meaningZh: '奔馳' },
        ],
        capsules: [
          { term: '〜で', reading: 'で', explanation: '「車で」表示手段、工具：「搭車、開車」。' },
        ],
      },
      {
        jp: 'ネオンの光(ひかり)が 窓(まど)に流(なが)れる',
        kana: 'ねおんのひかりがまどにながれる',
        zh: '霓虹燈光在車窗上流動',
        beats: 4,
        words: [
          { jp: '光', kana: 'ひかり', meaningZh: '光' },
          { jp: '窓', kana: 'まど', meaningZh: '窗' },
          { jp: '流れる', kana: 'ながれる', meaningZh: '流動' },
        ],
        capsules: [
          { term: '〜が流れる', reading: 'がながれる', explanation: '自動詞「流れる」用が標示流動的主體，畫面感比を更自然。' },
        ],
      },
      {
        jp: '君(きみ)の笑顔(えがお)を ずっと探(さが)してた',
        kana: 'きみのえがおをずっとさがしてた',
        zh: '我一直都在尋找你的笑容',
        beats: 4,
        words: [
          { jp: '君', kana: 'きみ', meaningZh: '你' },
          { jp: '笑顔', kana: 'えがお', meaningZh: '笑容' },
          { jp: '探してた', kana: 'さがしてた', meaningZh: '一直在找' },
        ],
        capsules: [
          { term: '〜ていた', reading: 'ていた', explanation: '表示過去持續的狀態：「探してた」＝當時一直尋找著。' },
        ],
      },
      {
        jp: 'この夜(よる)が 終(お)わらないように',
        kana: 'このよるがおわらないように',
        zh: '但願這個夜晚不會結束',
        beats: 4,
        words: [
          { jp: '夜', kana: 'よる', meaningZh: '夜晚' },
          { jp: '終わらない', kana: 'おわらない', meaningZh: '不會結束' },
          { jp: 'ように', kana: 'ように', meaningZh: '但願〜' },
        ],
        capsules: [
          { term: '〜ように', reading: 'ように', explanation: '放在句尾表示祈願：「終わらないように」＝希望不要結束。' },
        ],
      },
    ],
  },
  {
    id: 'hajimete-no-uta',
    title: 'はじめての歌',
    titleKana: 'はじめてのうた',
    era: '2000-2019',
    year: 2003,
    level: 'N5',
    style: 'jpop',
    styleLabel: '2000s 國民 J-POP 風',
    tempo: 96,
    accent: '#e0a94f',
    description: '全部假名與單字都在 N5 範圍，適合完全初學者的第一首日文歌。',
    youtubeQuery: '2000年代 J-POP 名曲 カラオケ',
    lines: [
      {
        jp: '今日(きょう)は みんなで 歌(うた)いましょう',
        kana: 'きょうはみんなでうたいましょう',
        zh: '今天大家一起唱歌吧',
        beats: 4,
        words: [
          { jp: '今日', kana: 'きょう', meaningZh: '今天' },
          { jp: 'みんな', kana: 'みんな', meaningZh: '大家' },
          { jp: '歌いましょう', kana: 'うたいましょう', meaningZh: '一起唱吧' },
        ],
        capsules: [
          { term: '〜ましょう', reading: 'ましょう', explanation: '動詞ます形＋ましょう，表示邀請：「一起〜吧」。' },
        ],
      },
      {
        jp: '手(て)を たたいて リズムを とりましょう',
        kana: 'てをたたいてりずむをとりましょう',
        zh: '拍拍手，一起打節奏吧',
        beats: 4,
        words: [
          { jp: '手', kana: 'て', meaningZh: '手' },
          { jp: 'たたいて', kana: 'たたいて', meaningZh: '拍打' },
          { jp: 'リズム', kana: 'りずむ', meaningZh: '節奏' },
        ],
        capsules: [
          { term: '〜て', reading: 'て形', explanation: '「たたいて」把「拍手」和「打節奏」兩個動作連接起來。' },
        ],
      },
      {
        jp: '空(そら)は とても 青(あお)いです',
        kana: 'そらはとてもあおいです',
        zh: '天空非常藍',
        beats: 4,
        words: [
          { jp: '空', kana: 'そら', meaningZh: '天空' },
          { jp: 'とても', kana: 'とても', meaningZh: '非常' },
          { jp: '青い', kana: 'あおい', meaningZh: '藍色的' },
        ],
        capsules: [
          { term: 'とても', reading: 'とても', explanation: '程度副詞「非常」，放在形容詞前面：とても青いです。' },
        ],
      },
      {
        jp: 'あなたの 声(こえ)が 聞(き)こえます',
        kana: 'あなたのこえがきこえます',
        zh: '聽得見你的聲音',
        beats: 4,
        words: [
          { jp: 'あなた', kana: 'あなた', meaningZh: '你' },
          { jp: '声', kana: 'こえ', meaningZh: '聲音' },
          { jp: '聞こえます', kana: 'きこえます', meaningZh: '聽得見' },
        ],
        capsules: [
          { term: '〜が聞こえる', reading: 'がきこえる', explanation: '聲音自然傳進耳朵用「聞こえる」，主體用が標示。' },
        ],
      },
    ],
  },
  {
    id: 'sakura-no-yakusoku',
    title: '桜の約束',
    titleKana: 'さくらのやくそく',
    era: '2000-2019',
    year: 2012,
    level: 'N4',
    style: 'jpop',
    styleLabel: '2010s 抒情 J-POP 風',
    tempo: 100,
    accent: '#e991ad',
    description: '櫻花樹下的約定，練習「〜ている」「〜けど」等 N4 核心句型。',
    youtubeQuery: '2010年代 J-POP 名曲 カラオケ',
    lines: [
      {
        jp: '桜(さくら)の花(はな)が 風(かぜ)に舞(ま)う',
        kana: 'さくらのはながかぜにまう',
        zh: '櫻花在風中飛舞',
        beats: 4,
        words: [
          { jp: '桜', kana: 'さくら', meaningZh: '櫻花' },
          { jp: '花', kana: 'はな', meaningZh: '花' },
          { jp: '風', kana: 'かぜ', meaningZh: '風' },
          { jp: '舞う', kana: 'まう', meaningZh: '飛舞' },
        ],
        capsules: [
          { term: '〜に', reading: 'に', explanation: '「風に舞う」表示動作的方向或作用對象：「在風中飛舞」。' },
        ],
      },
      {
        jp: 'あの日(ひ)の約束(やくそく)を 覚(おぼ)えている',
        kana: 'あのひのやくそくをおぼえている',
        zh: '我記得那天的約定',
        beats: 4,
        words: [
          { jp: '約束', kana: 'やくそく', meaningZh: '約定' },
          { jp: '覚えている', kana: 'おぼえている', meaningZh: '記得' },
        ],
        capsules: [
          { term: '〜ている', reading: 'ている', explanation: '表示狀態持續：「覚えている」＝現在仍記得。' },
        ],
      },
      {
        jp: '少(すこ)し遠(とお)い 道(みち)だけど',
        kana: 'すこしとおいみちだけど',
        zh: '雖然是一條稍微遙遠的路',
        beats: 4,
        words: [
          { jp: '少し', kana: 'すこし', meaningZh: '有點' },
          { jp: '遠い', kana: 'とおい', meaningZh: '遙遠' },
          { jp: '道', kana: 'みち', meaningZh: '道路' },
          { jp: 'だけど', kana: 'だけど', meaningZh: '雖然但是' },
        ],
        capsules: [
          { term: '〜けど', reading: 'けど', explanation: '口語轉折「雖然〜但是」，語氣比「しかし」柔和。' },
        ],
      },
      {
        jp: 'また春(はる)に 会(あ)いましょう',
        kana: 'またはるにあいましょう',
        zh: '明年春天再見吧',
        beats: 4,
        words: [
          { jp: 'また', kana: 'また', meaningZh: '再次' },
          { jp: '春', kana: 'はる', meaningZh: '春天' },
          { jp: '会いましょう', kana: 'あいましょう', meaningZh: '見面吧' },
        ],
        capsules: [
          { term: '〜に会う', reading: 'にあう', explanation: '見面對象用「に」：「春に会う」＝在春天相見。' },
        ],
      },
    ],
  },
  {
    id: 'yoru-wo-koete',
    title: '夜をこえて',
    titleKana: 'よるをこえて',
    era: '2020-2026',
    year: 2021,
    level: 'N3',
    style: 'jpop',
    styleLabel: '2020s 現代 J-POP 風',
    tempo: 112,
    accent: '#8f7bd8',
    description: '跨越失眠夜晚的令和流行曲練習段，練習「〜ながら」「〜ばいい」「〜はず」。',
    youtubeQuery: '2020年代 J-POP ヒット カラオケ',
    lines: [
      {
        jp: '眠(ねむ)れない夜(よる)を 何度(なんど)もこえた',
        kana: 'ねむれないよるをなんどもこえた',
        zh: '我跨越了好幾個睡不著的夜晚',
        beats: 4,
        words: [
          { jp: '眠れない', kana: 'ねむれない', meaningZh: '睡不著' },
          { jp: '夜', kana: 'よる', meaningZh: '夜晚' },
          { jp: '何度も', kana: 'なんども', meaningZh: '好幾次' },
          { jp: 'こえた', kana: 'こえた', meaningZh: '跨越了' },
        ],
        capsules: [
          { term: '何度も', reading: 'なんども', explanation: '「好幾次、多次」，比「何度」多了も，強調反覆。' },
        ],
      },
      {
        jp: '不安(ふあん)な気持(きも)ちを 抱(かか)えながら',
        kana: 'ふあんなきもちをかかえながら',
        zh: '一邊懷抱著不安的心情',
        beats: 4,
        words: [
          { jp: '不安', kana: 'ふあん', meaningZh: '不安' },
          { jp: '気持ち', kana: 'きもち', meaningZh: '心情' },
          { jp: '抱えながら', kana: 'かかえながら', meaningZh: '一邊懷抱' },
        ],
        capsules: [
          { term: '〜ながら', reading: 'ながら', explanation: '動詞ます形去ます＋ながら，表示同時進行兩個動作。' },
        ],
      },
      {
        jp: '自分(じぶん)のペースで 歩(ある)けばいい',
        kana: 'じぶんのぺーすであるけばいい',
        zh: '照自己的步調走就好了',
        beats: 4,
        words: [
          { jp: '自分', kana: 'じぶん', meaningZh: '自己' },
          { jp: '歩けばいい', kana: 'あるけばいい', meaningZh: '走下去就好' },
        ],
        capsules: [
          { term: '〜ばいい', reading: 'ばいい', explanation: '「〜ればいい」表示建議或結論：「走就好了」。' },
        ],
      },
      {
        jp: 'きっと光(ひかり)は 見(み)つかるはず',
        kana: 'きっとひかりはみつかるはず',
        zh: '光一定會被找到的',
        beats: 4,
        words: [
          { jp: '光', kana: 'ひかり', meaningZh: '光' },
          { jp: '見つかる', kana: 'みつかる', meaningZh: '被找到' },
          { jp: 'はず', kana: 'はず', meaningZh: '應該' },
        ],
        capsules: [
          { term: '〜はず', reading: 'はず', explanation: '依根據推測「應該〜」：「見つかるはず」＝應該找得到。' },
        ],
      },
    ],
  },
  {
    id: 'skip-summer',
    title: 'スキップ・サマー',
    titleKana: 'すきっぷさまー',
    era: '2020-2026',
    year: 2025,
    level: 'N5',
    style: 'disco',
    styleLabel: '2025–2026 夏日 Nu-Disco 風',
    tempo: 124,
    accent: '#48b8a8',
    description: '2025 年最流行的夏日舞池練習段，短句、快節奏，適合節奏拍詞模式。',
    youtubeQuery: '2025 J-POP ヒット カラオケ',
    lines: [
      {
        jp: '夏(なつ)の風(かぜ)が ふいてきた',
        kana: 'なつのかぜがふいてきた',
        zh: '夏天的風吹過來了',
        beats: 4,
        words: [
          { jp: '夏', kana: 'なつ', meaningZh: '夏天' },
          { jp: '風', kana: 'かぜ', meaningZh: '風' },
          { jp: 'ふいてきた', kana: 'ふいてきた', meaningZh: '吹了過來' },
        ],
        capsules: [
          { term: '〜てきた', reading: 'てきた', explanation: '表示動作朝說話者靠近：「吹いてきた」＝風吹過來了。' },
        ],
      },
      {
        jp: '空(そら)に 手(て)を のばそう',
        kana: 'そらにてをのばそう',
        zh: '把手伸向天空吧',
        beats: 4,
        words: [
          { jp: '空', kana: 'そら', meaningZh: '天空' },
          { jp: '手', kana: 'て', meaningZh: '手' },
          { jp: 'のばそう', kana: 'のばそう', meaningZh: '伸出去吧' },
        ],
        capsules: [
          { term: '〜そう', reading: 'そう', explanation: '動詞意志形「のばそう」表示「一起〜吧」，語氣比ましょう更口語。' },
        ],
      },
      {
        jp: 'みんなで わらって 踊(おど)ろう',
        kana: 'みんなでわらっておどろう',
        zh: '大家一起笑著跳舞吧',
        beats: 4,
        words: [
          { jp: 'みんな', kana: 'みんな', meaningZh: '大家' },
          { jp: 'わらって', kana: 'わらって', meaningZh: '笑著' },
          { jp: '踊ろう', kana: 'おどろう', meaningZh: '跳舞吧' },
        ],
        capsules: [
          { term: '〜て', reading: 'て形', explanation: '「わらって」連接「笑」與「跳舞」兩個動作，節奏歌詞常用。' },
        ],
      },
      {
        jp: 'この夏(なつ)は ずっと 忘(わす)れない',
        kana: 'このなつはずっとわすれない',
        zh: '這個夏天我永遠不會忘記',
        beats: 4,
        words: [
          { jp: '夏', kana: 'なつ', meaningZh: '夏天' },
          { jp: 'ずっと', kana: 'ずっと', meaningZh: '一直' },
          { jp: '忘れない', kana: 'わすれない', meaningZh: '不會忘記' },
        ],
        capsules: [
          { term: 'ずっと', reading: 'ずっと', explanation: '表示長時間持續「一直」，常與否定形搭配表達「永遠不〜」。' },
        ],
      },
    ],
  },
];

export function findKaraokeSong(id: string) {
  return karaokeSongs.find((song) => song.id === id) ?? null;
}

export type FuriganaSegment = { text: string; ruby?: string };

/**
 * 將「漢字(ふりがな)」字串解析為 <ruby> 片段。
 * 逐段比對「漢字(讀音)」、非漢字片段與無讀音漢字，避免把後面的漢字連同讀音一起吞掉；
 * 若資料誤把讀音重複寫在括號後方（例如 風(かぜ)かぜ），也會自動去除重複的平假名。
 */
export function parseFurigana(source: string): FuriganaSegment[] {
  const segments: FuriganaSegment[] = [];
  const pattern = /([\u4e00-\u9fff々]+)\(([ぁ-んァ-ヶー]+)\)|([^()\u4e00-\u9fff々]+)|([\u4e00-\u9fff々]+)/g;
  let match: RegExpExecArray | null;
  let lastReading: string | null = null;
  while ((match = pattern.exec(source)) !== null) {
    if (match[1] && match[2]) {
      segments.push({ text: match[1], ruby: match[2] });
      lastReading = match[2];
      continue;
    }
    let text = match[3] ?? match[4] ?? '';
    if (!text) continue;
    if (lastReading) {
      const leading = text.match(/^\s*/)?.[0] ?? '';
      const rest = text.slice(leading.length);
      if (rest.startsWith(lastReading)) text = leading + rest.slice(lastReading.length);
      lastReading = null;
    }
    if (text) segments.push({ text });
  }
  return segments;
}

/** 片假名轉平假名，供語音辨識比對 */
export function toHiragana(source: string): string {
  return source
    .replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/[。、！？!?,.・\s「」『』]/g, '');
}
