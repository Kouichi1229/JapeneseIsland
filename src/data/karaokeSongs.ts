/**
 * 演歌與 J-POP 歌姬・歌王島曲庫（MARUMARU 風 YouTube 同步播放器）。
 *
 * 每首歌只收錄副歌段落中「最短的教學切片」：一句 5～15 字的關鍵詞，
 * 搭配精準的 YouTube 秒數時間軸、漢字振假名、自然中文翻譯與文法膠囊。
 * 完整歌詞請點「▶ 官方 MV」回到 YouTube 原曲觀賞，本平台不重製整首歌詞。
 */

export type KaraokeEra = '1980s' | '1990s' | '2000s' | '2010s' | '2020s' | '2024-2026';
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
  level: KaraokeLevel;
  explanation: string;
}

export interface KaraokeLine {
  /** YouTube 影片中的起始秒數 */
  startTime: number;
  /** YouTube 影片中的結束秒數 */
  endTime: number;
  /** 以「漢字(ふりがな)」標記的教學切片 */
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
  artist: string;
  artistKana: string;
  era: KaraokeEra;
  year: number;
  level: KaraokeLevel;
  levelLabel: string;
  style: KaraokeStyle;
  styleLabel: string;
  tempo: number;
  accent: string;
  description: string;
  /** 真實官方 YouTube Video ID */
  videoId: string;
  videoTitle: string;
  channel: string;
  /** 教學片段所在的段落說明 */
  segmentLabel: string;
  lines: KaraokeLine[];
}

export const KARAOKE_ERAS: { value: KaraokeEra | 'all'; label: string }[] = [
  { value: 'all', label: '全部曲目' },
  { value: '1980s', label: '1980s 昭和經典' },
  { value: '1990s', label: '1990s 平成名曲' },
  { value: '2000s', label: '2000s 國民金曲' },
  { value: '2010s', label: '2010s 抒情神曲' },
  { value: '2020s', label: '2020s 令和流行' },
  { value: '2024-2026', label: '2024–2026 最新話題曲' },
];

export const KARAOKE_LEVELS: { value: KaraokeLevel | 'all'; label: string }[] = [
  { value: 'all', label: '全部級別' },
  { value: 'N5', label: 'N5 入門' },
  { value: 'N4', label: 'N4 基礎' },
  { value: 'N3', label: 'N3 進階' },
];

export const karaokeSongs: KaraokeSong[] = [
  {
    id: 'toki-no-nagare-ni-mi-wo-makase',
    title: '時の流れに身をまかせ',
    titleKana: 'ときのながれにみをまかせ',
    artist: 'テレサ・テン',
    artistKana: 'てれさてん',
    era: '1980s',
    year: 1986,
    level: 'N4',
    levelLabel: 'N5–N4',
    style: 'enka',
    styleLabel: '昭和演歌・經典情歌',
    tempo: 76,
    accent: '#d4738a',
    description: '鄧麗君傳唱全亞洲的昭和代表作。長音多、語速慢，是第一次跟著原唱開口的最佳暖身曲。',
    videoId: 'dK2_FkT_qIs',
    videoTitle: '時の流れに身をまかせ / テレサ・テン',
    channel: 'Nori Chan',
    segmentLabel: '副歌段（約 1:30 起）',
    lines: [
      {
        startTime: 90,
        endTime: 97,
        jp: '時(とき)の流(なが)れに身(み)をまかせ',
        kana: 'ときのながれにみをまかせ',
        zh: '任身軀隨著時間洪流而去',
        beats: 4,
        words: [
          { jp: '時', kana: 'とき', meaningZh: '時間' },
          { jp: '流れ', kana: 'ながれ', meaningZh: '流逝、潮流' },
          { jp: '身', kana: 'み', meaningZh: '身體、自身' },
        ],
        capsules: [
          { term: '〜に身をまかせる', reading: 'にみをまかせる', level: 'N3', explanation: '「把身體交給〜」＝任憑、委身於某個事物。「時の流れに身をまかせ」就是任由時光帶走自己。' },
          { term: '〜に', reading: 'に', level: 'N5', explanation: '表示動作的方向或對象，「流れにまかせる」＝交給潮流。' },
        ],
      },
      {
        startTime: 97,
        endTime: 104,
        jp: 'あなたの色(いろ)に染(そ)められ',
        kana: 'あなたのいろにそめられ',
        zh: '被染上你的顏色',
        beats: 4,
        words: [
          { jp: '色', kana: 'いろ', meaningZh: '顏色' },
          { jp: '染められ', kana: 'そめられ', meaningZh: '被染上' },
        ],
        capsules: [
          { term: '〜に染められる', reading: 'にそめられる', level: 'N4', explanation: '「染める」的被動形「染められる」＝被染成〜。歌詞裡是「被你的一切染色」的浪漫說法。' },
        ],
      },
      {
        startTime: 104,
        endTime: 111,
        jp: '一度(いちど)の人生(じんせい)それさえ',
        kana: 'いちどのじんせいそれさえ',
        zh: '僅有一次的人生，就連那一切',
        beats: 4,
        words: [
          { jp: '一度', kana: 'いちど', meaningZh: '一次' },
          { jp: '人生', kana: 'じんせい', meaningZh: '人生' },
          { jp: 'さえ', kana: 'さえ', meaningZh: '就連〜都' },
        ],
        capsules: [
          { term: '〜さえ', reading: 'さえ', level: 'N4', explanation: '「連〜都」，舉出極端例子加強語氣：「それさえ」＝就連那樣（都）。' },
        ],
      },
      {
        startTime: 111,
        endTime: 118,
        jp: '捨(す)てることもかまわない',
        kana: 'すてることもかまわない',
        zh: '就算捨棄也無所謂',
        beats: 4,
        words: [
          { jp: '捨てる', kana: 'すてる', meaningZh: '捨棄' },
          { jp: 'かまわない', kana: 'かまわない', meaningZh: '無所謂、沒關係' },
        ],
        capsules: [
          { term: '〜てもかまわない', reading: 'てもかまわない', level: 'N4', explanation: '「即使〜也沒關係」，常用來說「這樣做也無妨」。「捨てることもかまわない」＝就算丟掉也不在乎。' },
          { term: '〜こと', reading: 'こと', level: 'N5', explanation: '把動詞名詞化：「捨てること」＝丟棄這件事。' },
        ],
      },
      {
        startTime: 118,
        endTime: 125,
        jp: 'だから お願(ねが)い そばに置(お)いてね',
        kana: 'だからおねがいそばにおいてね',
        zh: '所以拜託，把我留在你身邊',
        beats: 4,
        words: [
          { jp: 'お願い', kana: 'おねがい', meaningZh: '拜託、請求' },
          { jp: 'そば', kana: 'そば', meaningZh: '身邊' },
          { jp: '置いて', kana: 'おいて', meaningZh: '放置、留下' },
        ],
        capsules: [
          { term: '〜てね', reading: 'てね', level: 'N4', explanation: 'て形＋ね，把請求說得柔軟又親密：「置いてね」＝要留著我喔。' },
        ],
      },
      {
        startTime: 125,
        endTime: 132,
        jp: '今(いま)はあなたしか愛(あい)せない',
        kana: 'いまはあなたしかあいせない',
        zh: '現在的我只能愛你',
        beats: 4,
        words: [
          { jp: '今', kana: 'いま', meaningZh: '現在' },
          { jp: '愛せない', kana: 'あいせない', meaningZh: '無法愛' },
        ],
        capsules: [
          { term: '〜しか〜ない', reading: 'しかない', level: 'N4', explanation: '「只有〜」：しか必須搭配否定。「あなたしか愛せない」＝除了你誰都愛不了。' },
        ],
      },
    ],
  },
  {
    id: 'first-love',
    title: 'First Love',
    titleKana: 'ふぁーすとらぶ',
    artist: '宇多田ヒカル',
    artistKana: 'うただひかる',
    era: '1990s',
    year: 1999,
    level: 'N4',
    levelLabel: 'N4',
    style: 'jpop',
    styleLabel: '90s 抒情 R&B',
    tempo: 88,
    accent: '#5f9bd6',
    description: '日本史上最暢銷專輯同名曲。旋律慢、單字生活化，副歌前的第一段最好跟唱。',
    videoId: 'o1sUaVJUeB0',
    videoTitle: '宇多田ヒカル - First Love',
    channel: 'HikaruUtadaVEVO',
    segmentLabel: '第一段主歌（約 0:26 起）',
    lines: [
      {
        startTime: 26,
        endTime: 33,
        jp: '最後(さいご)のキスは',
        kana: 'さいごのきすは',
        zh: '最後的那個吻',
        beats: 4,
        words: [
          { jp: '最後', kana: 'さいご', meaningZh: '最後' },
          { jp: 'キス', kana: 'きす', meaningZh: '吻' },
        ],
        capsules: [
          { term: '〜の', reading: 'の', level: 'N5', explanation: '名詞與名詞相連：「最後のキス」＝最後的吻。' },
        ],
      },
      {
        startTime: 33,
        endTime: 40,
        jp: 'タバコのflavor(フレーバー)がした',
        kana: 'たばこのふれーばーがした',
        zh: '帶著香菸的味道',
        beats: 4,
        words: [
          { jp: 'タバコ', kana: 'たばこ', meaningZh: '香菸' },
          { jp: 'がした', kana: 'がした', meaningZh: '有〜的味道' },
        ],
        capsules: [
          { term: '〜がする', reading: 'がする', level: 'N4', explanation: '味道、聲音、感覺用「がする」：「タバコの味がした」＝有菸味。' },
        ],
      },
      {
        startTime: 40,
        endTime: 47,
        jp: '苦(にが)くてせつない香(かお)り',
        kana: 'にがくてせつないかおり',
        zh: '苦澀又讓人心痛的香氣',
        beats: 4,
        words: [
          { jp: '苦くて', kana: 'にがくて', meaningZh: '苦（て形）' },
          { jp: 'せつない', kana: 'せつない', meaningZh: '心酸、難受' },
          { jp: '香り', kana: 'かおり', meaningZh: '香氣' },
        ],
        capsules: [
          { term: '〜くて', reading: 'くて', level: 'N5', explanation: 'い形容詞去い＋くて，把兩個感覺並列：「苦くてせつない」＝又苦又心酸。' },
        ],
      },
      {
        startTime: 48,
        endTime: 55,
        jp: '明日(あした)の今頃(いまごろ)には',
        kana: 'あしたのいまごろには',
        zh: '到了明天的這個時刻',
        beats: 4,
        words: [
          { jp: '明日', kana: 'あした', meaningZh: '明天' },
          { jp: '今頃', kana: 'いまごろ', meaningZh: '這個時間、這時候' },
        ],
        capsules: [
          { term: '〜頃', reading: 'ごろ', level: 'N4', explanation: '接在時間後面表示「大約〜的時候」：「今頃」＝現在這個時候。' },
        ],
      },
      {
        startTime: 55,
        endTime: 63,
        jp: 'あなたはどこにいるんだろう',
        kana: 'あなたはどこにいるんだろう',
        zh: '你現在會在什麼地方呢',
        beats: 4,
        words: [
          { jp: 'どこ', kana: 'どこ', meaningZh: '哪裡' },
          { jp: 'いるんだろう', kana: 'いるんだろう', meaningZh: '大概在〜吧' },
        ],
        capsules: [
          { term: '〜んだろう', reading: 'んだろう', level: 'N4', explanation: '「のだろう」的口語形，自己心裡推測：「いるんだろう」＝應該在吧。' },
        ],
      },
      {
        startTime: 63,
        endTime: 71,
        jp: '誰(だれ)を想(おも)ってるんだろう',
        kana: 'だれをおもってるんだろう',
        zh: '心裡正想著誰呢',
        beats: 4,
        words: [
          { jp: '誰', kana: 'だれ', meaningZh: '誰' },
          { jp: '想ってる', kana: 'おもってる', meaningZh: '想著（口語）' },
        ],
        capsules: [
          { term: '〜を思う', reading: 'をおもう', level: 'N4', explanation: '「想う」是「思う」的抒情寫法，對象用を標示：「誰を想う」＝思念誰。' },
        ],
      },
    ],
  },
  {
    id: 'nada-sousou',
    title: '涙そうそう',
    titleKana: 'なだそうそう',
    artist: '夏川りみ',
    artistKana: 'なつかわりみ',
    era: '2000s',
    year: 2001,
    level: 'N4',
    levelLabel: 'N4–N3',
    style: 'enka',
    styleLabel: '沖繩民謠・抒情',
    tempo: 72,
    accent: '#e0a94f',
    description: '沖繩方言「涙そうそう」意指眼淚簌簌落下。三線旋律悠長，適合練習て形與授受表現。',
    videoId: '5TR1wJCimyk',
    videoTitle: '夏川りみ「涙そうそう」Music Video',
    channel: '夏川りみ',
    segmentLabel: '第一段主歌（約 0:24 起）',
    lines: [
      {
        startTime: 24,
        endTime: 30,
        jp: '古(ふる)いアルバムめくり',
        kana: 'ふるいあるばむめくり',
        zh: '翻著舊相簿',
        beats: 4,
        words: [
          { jp: '古い', kana: 'ふるい', meaningZh: '舊的' },
          { jp: 'めくる', kana: 'めくる', meaningZh: '翻（頁）' },
        ],
        capsules: [
          { term: '〜い', reading: 'い', level: 'N5', explanation: 'い形容詞修飾名詞：「古いアルバム」＝舊相簿。' },
        ],
      },
      {
        startTime: 30,
        endTime: 36,
        jp: 'ありがとうってつぶやいた',
        kana: 'ありがとうってつぶやいた',
        zh: '喃喃地說了聲謝謝',
        beats: 4,
        words: [
          { jp: 'つぶやいた', kana: 'つぶやいた', meaningZh: '喃喃自語' },
        ],
        capsules: [
          { term: '〜って', reading: 'って', level: 'N4', explanation: '口語的引用助詞，等於「と」：「ありがとうって言った」＝說了「謝謝」。' },
        ],
      },
      {
        startTime: 37,
        endTime: 43,
        jp: 'いつもいつも胸(むね)の中(なか)',
        kana: 'いつもいつもむねのなか',
        zh: '總是在我的心裡',
        beats: 4,
        words: [
          { jp: '胸', kana: 'むね', meaningZh: '胸口、心中' },
          { jp: '中', kana: 'なか', meaningZh: '裡面' },
        ],
        capsules: [
          { term: '〜の中', reading: 'のなか', level: 'N5', explanation: '「胸の中」＝心中。中文說「心裡」，日文常用「胸の中」。' },
        ],
      },
      {
        startTime: 43,
        endTime: 50,
        jp: '励(はげ)ましてくれる人(ひと)よ',
        kana: 'はげましてくれるひとよ',
        zh: '總是鼓勵著我的人啊',
        beats: 4,
        words: [
          { jp: '励まして', kana: 'はげまして', meaningZh: '鼓勵（て形）' },
          { jp: 'くれる', kana: 'くれる', meaningZh: '為我〜' },
        ],
        capsules: [
          { term: '〜てくれる', reading: 'てくれる', level: 'N4', explanation: '別人為我做某事的恩惠表現：「励ましてくれる」＝（他）鼓勵我。' },
        ],
      },
      {
        startTime: 50,
        endTime: 56,
        jp: '晴(は)れた日(ひ)は',
        kana: 'はれたひは',
        zh: '晴朗的日子裡',
        beats: 4,
        words: [
          { jp: '晴れた', kana: 'はれた', meaningZh: '放晴了' },
          { jp: '日', kana: 'ひ', meaningZh: '日子' },
        ],
        capsules: [
          { term: '〜た日', reading: 'たひ', level: 'N5', explanation: '動詞た形修飾名詞：「晴れた日」＝放晴的日子。' },
        ],
      },
      {
        startTime: 56,
        endTime: 62,
        jp: '空(そら)を見上(みあ)げて',
        kana: 'そらをみあげて',
        zh: '抬頭仰望天空',
        beats: 4,
        words: [
          { jp: '空', kana: 'そら', meaningZh: '天空' },
          { jp: '見上げて', kana: 'みあげて', meaningZh: '仰望（て形）' },
        ],
        capsules: [
          { term: '〜を', reading: 'を', level: 'N5', explanation: '他動詞的對象用を：「空を見上げる」＝仰望天空。' },
        ],
      },
      {
        startTime: 62,
        endTime: 70,
        jp: '思(おも)い出(だ)す あなたの笑顔(えがお)',
        kana: 'おもいだすあなたのえがお',
        zh: '就想起你的笑容',
        beats: 4,
        words: [
          { jp: '思い出す', kana: 'おもいだす', meaningZh: '想起' },
          { jp: '笑顔', kana: 'えがお', meaningZh: '笑容' },
        ],
        capsules: [
          { term: '思い出す', reading: 'おもいだす', level: 'N4', explanation: '「思う」＋「出す」的複合動詞，表示把記憶「拿出來」＝想起。' },
        ],
      },
    ],
  },
  {
    id: 'lemon',
    title: 'Lemon',
    titleKana: 'れもん',
    artist: '米津玄師',
    artistKana: 'よねづけんし',
    era: '2010s',
    year: 2018,
    level: 'N3',
    levelLabel: 'N3',
    style: 'jpop',
    styleLabel: '2010s 抒情神曲',
    tempo: 87,
    accent: '#ffd166',
    description: '日劇《法醫女王》主題曲，日本串流時代的代表作。副歌句子短、重複高，適合練「〜まで」「〜たび」。',
    videoId: 'SX_ViT4Ra7k',
    videoTitle: '米津玄師 Kenshi Yonezu - Lemon',
    channel: 'Kenshi Yonezu 米津玄師',
    segmentLabel: '副歌段（約 1:20 起）',
    lines: [
      {
        startTime: 80,
        endTime: 88,
        jp: '苦(にが)いレモンの匂(にお)い',
        kana: 'にがいれもんのにおい',
        zh: '苦澀的檸檬氣味',
        beats: 4,
        words: [
          { jp: '苦い', kana: 'にがい', meaningZh: '苦的' },
          { jp: '匂い', kana: 'におい', meaningZh: '氣味' },
        ],
        capsules: [
          { term: '〜の匂い', reading: 'のにおい', level: 'N5', explanation: '「名詞＋の＋匂い」表示某物的氣味：「レモンの匂い」＝檸檬的味道。' },
        ],
      },
      {
        startTime: 88,
        endTime: 96,
        jp: '雨(あめ)が降(ふ)り止(や)むまでは帰(かえ)れない',
        kana: 'あめがふりやむまではかえれない',
        zh: '在雨停之前我回不去',
        beats: 4,
        words: [
          { jp: '雨', kana: 'あめ', meaningZh: '雨' },
          { jp: '降り止む', kana: 'ふりやむ', meaningZh: '停雨' },
          { jp: '帰れない', kana: 'かえれない', meaningZh: '回不去' },
        ],
        capsules: [
          { term: '〜までは', reading: 'までは', level: 'N5', explanation: '「到〜為止」：時間界線＋は，強調「在那之前」。' },
          { term: '〜れない', reading: 'れない', level: 'N4', explanation: '可能形的否定：「帰れる→帰れない」＝無法回去。' },
        ],
      },
      {
        startTime: 96,
        endTime: 104,
        jp: '今(いま)でもあなたはわたしの光(ひかり)',
        kana: 'いまでもあなたはわたしのひかり',
        zh: '直到現在，你仍是我的光',
        beats: 4,
        words: [
          { jp: '今でも', kana: 'いまでも', meaningZh: '直到現在也' },
          { jp: '光', kana: 'ひかり', meaningZh: '光' },
        ],
        capsules: [
          { term: '今でも', reading: 'いまでも', level: 'N4', explanation: '「今＋でも」＝即使現在也〜，常用來表達持續不變的感情。' },
        ],
      },
      {
        startTime: 104,
        endTime: 112,
        jp: '暗闇(くらやみ)であなたの背(せ)をなぞった',
        kana: 'くらやみであなたのせをなぞった',
        zh: '在黑暗中描摹著你的背影',
        beats: 4,
        words: [
          { jp: '暗闇', kana: 'くらやみ', meaningZh: '黑暗' },
          { jp: '背', kana: 'せ', meaningZh: '背、背影' },
          { jp: 'なぞった', kana: 'なぞった', meaningZh: '描摹、沿著描' },
        ],
        capsules: [
          { term: '〜で', reading: 'で', level: 'N5', explanation: '表示動作進行的場所：「暗闇で」＝在黑暗中。' },
        ],
      },
      {
        startTime: 112,
        endTime: 120,
        jp: 'その輪郭(りんかく)を鮮明(せんめい)に覚(おぼ)えている',
        kana: 'そのりんかくをせんめいにおぼえている',
        zh: '那個輪廓，我記得清清楚楚',
        beats: 4,
        words: [
          { jp: '輪郭', kana: 'りんかく', meaningZh: '輪廓' },
          { jp: '鮮明', kana: 'せんめい', meaningZh: '鮮明、清晰' },
          { jp: '覚えている', kana: 'おぼえている', meaningZh: '記得' },
        ],
        capsules: [
          { term: '〜ている', reading: 'ている', level: 'N4', explanation: '表示狀態持續：「覚えている」＝（一直）記著。' },
        ],
      },
      {
        startTime: 120,
        endTime: 128,
        jp: '受(う)け止(と)めきれないものと出会(であ)うたび',
        kana: 'うけとめきれないものとであうたび',
        zh: '每當遇見無法完全承受的事物',
        beats: 4,
        words: [
          { jp: '受け止める', kana: 'うけとめる', meaningZh: '接住、承受' },
          { jp: '出会う', kana: 'であう', meaningZh: '遇見' },
          { jp: 'たび', kana: 'たび', meaningZh: '每當〜' },
        ],
        capsules: [
          { term: '〜たび', reading: 'たび', level: 'N3', explanation: '「動詞辞書形＋たび（に）」＝每當〜就〜，帶有反覆累積的語感。' },
          { term: '〜きれない', reading: 'きれない', level: 'N3', explanation: '複合動詞「〜切れる」的否定：無法完全做完，「受け止めきれない」＝承受不完。' },
        ],
      },
    ],
  },
  {
    id: 'marigold',
    title: 'マリーゴールド',
    titleKana: 'まりーごーるど',
    artist: 'あいみょん',
    artistKana: 'あいみょん',
    era: '2020s',
    year: 2018,
    level: 'N3',
    levelLabel: 'N3',
    style: 'jpop',
    styleLabel: '2018 夏日抒情（2020s 長紅）',
    tempo: 100,
    accent: '#ff9f43',
    description: '婚禮與夏日播放清單的定番曲。副歌旋律好記，時間軸取自官方 MV，點歌詞就能反覆重聽。',
    videoId: '0xSiBpUdW4E',
    videoTitle: 'あいみょん - マリーゴールド【OFFICIAL MUSIC VIDEO】',
    channel: 'あいみょん',
    segmentLabel: '副歌段（約 1:07 起）',
    lines: [
      {
        startTime: 67.6,
        endTime: 71.5,
        jp: '麦(むぎ)わら帽子(ぼうし)の君(きみ)が',
        kana: 'むぎわらぼうしのきみが',
        zh: '戴著麥稈帽的你',
        beats: 4,
        words: [
          { jp: '麦わら帽子', kana: 'むぎわらぼうし', meaningZh: '麥稈帽' },
          { jp: '君', kana: 'きみ', meaningZh: '你' },
        ],
        capsules: [
          { term: '〜の', reading: 'の', level: 'N5', explanation: '「麦わら帽子の君」＝戴著麥稈帽的你，用の把特徵連起來。' },
        ],
      },
      {
        startTime: 71.5,
        endTime: 75.1,
        jp: 'マリーゴールドに似(に)てる',
        kana: 'まりーごーるどににてる',
        zh: '像搖曳的萬壽菊',
        beats: 4,
        words: [
          { jp: '似てる', kana: 'にてる', meaningZh: '相似' },
        ],
        capsules: [
          { term: '〜に似ている', reading: 'ににている', level: 'N4', explanation: '「像〜」：対象用に，「似ている」是持續狀態，口語常省略い。' },
        ],
      },
      {
        startTime: 75.2,
        endTime: 78,
        jp: '空(そら)がまだ青(あお)い夏(なつ)のこと',
        kana: 'そらがまだあおいなつのこと',
        zh: '天空仍藍的那個夏天',
        beats: 4,
        words: [
          { jp: '空', kana: 'そら', meaningZh: '天空' },
          { jp: '青い', kana: 'あおい', meaningZh: '藍的' },
          { jp: '夏', kana: 'なつ', meaningZh: '夏天' },
        ],
        capsules: [
          { term: '〜のこと', reading: 'のこと', level: 'N4', explanation: '把「夏天」變成「關於夏天的事」，讓回憶的語氣更柔軟。' },
        ],
      },
      {
        startTime: 78,
        endTime: 81,
        jp: '懐(なつ)かしいと笑(わら)えた',
        kana: 'なつかしいとわらえた',
        zh: '能笑著說「好懷念」',
        beats: 4,
        words: [
          { jp: '懐かしい', kana: 'なつかしい', meaningZh: '懷念' },
          { jp: '笑えた', kana: 'わらえた', meaningZh: '能笑出來' },
        ],
        capsules: [
          { term: '〜と', reading: 'と', level: 'N5', explanation: '引用說的內容：「懐かしいと笑う」＝笑著說好懷念。' },
        ],
      },
      {
        startTime: 85.7,
        endTime: 90,
        jp: '離(はな)れないでと',
        kana: 'はなれないでと',
        zh: '說著「不要離開我」',
        beats: 4,
        words: [
          { jp: '離れない', kana: 'はなれない', meaningZh: '不分開' },
        ],
        capsules: [
          { term: '〜ないで', reading: 'ないで', level: 'N4', explanation: '否定＋で表示請求：「離れないで」＝不要走。' },
        ],
      },
      {
        startTime: 90,
        endTime: 93.2,
        jp: '泣(な)きそうな目(め)で見(み)つめる君(きみ)を',
        kana: 'なきそうなめでみつめるきみを',
        zh: '用快哭出來的眼睛凝視著的你',
        beats: 4,
        words: [
          { jp: '泣きそう', kana: 'なきそう', meaningZh: '快哭了' },
          { jp: '見つめる', kana: 'みつめる', meaningZh: '凝視' },
        ],
        capsules: [
          { term: '〜そう', reading: 'そう', level: 'N4', explanation: '動詞ます形去ます＋そう＝看起來快要〜：「泣きそう」＝快要哭。' },
        ],
      },
      {
        startTime: 93.2,
        endTime: 97.8,
        jp: '雲(くも)のような優(やさ)しさで',
        kana: 'くものようなやさしさで',
        zh: '以雲朵般的溫柔',
        beats: 4,
        words: [
          { jp: '雲', kana: 'くも', meaningZh: '雲' },
          { jp: '優しさ', kana: 'やさしさ', meaningZh: '溫柔' },
        ],
        capsules: [
          { term: '〜のような', reading: 'のような', level: 'N4', explanation: '比喻「像〜一樣的」：「雲のような優しさ」＝雲一般的溫柔。' },
        ],
      },
      {
        startTime: 97.8,
        endTime: 107.5,
        jp: 'そっとぎゅっと抱(だ)きしめて',
        kana: 'そっとぎゅっとだきしめて',
        zh: '輕輕地、緊緊地抱住我',
        beats: 4,
        words: [
          { jp: 'そっと', kana: 'そっと', meaningZh: '輕輕地' },
          { jp: '抱きしめて', kana: 'だきしめて', meaningZh: '緊緊抱住' },
        ],
        capsules: [
          { term: '〜て', reading: 'て', level: 'N5', explanation: 'て形放在句尾是柔軟的請求：「抱きしめて」＝抱住我。' },
        ],
      },
    ],
  },
  {
    id: 'bansanka',
    title: '晩餐歌',
    titleKana: 'ばんさんか',
    artist: 'tuki.',
    artistKana: 'つき',
    era: '2024-2026',
    year: 2024,
    level: 'N3',
    levelLabel: 'N3',
    style: 'disco',
    styleLabel: '2024 令和話題曲',
    tempo: 92,
    accent: '#8f7bd8',
    description: '18 歲創作歌手 tuki. 的爆紅曲。副歌語速偏快，先用節奏模式抓拍點，再切麥克風模式唸歌詞。',
    videoId: 'oZpYEEcvu5I',
    videoTitle: 'tuki.『晩餐歌』Official Music Video',
    channel: 'tuki.',
    segmentLabel: '副歌段（約 0:37 起）',
    lines: [
      {
        startTime: 37.7,
        endTime: 39.6,
        jp: '大体(だいたい)曖昧(あいまい)なんだよね',
        kana: 'だいたいあいまいなんだよね',
        zh: '說到底就是模稜兩可呢',
        beats: 2,
        words: [
          { jp: '大体', kana: 'だいたい', meaningZh: '大致上、說到底' },
          { jp: '曖昧', kana: 'あいまい', meaningZh: '曖昧、模糊' },
        ],
        capsules: [
          { term: '〜なんだよね', reading: 'なんだよね', level: 'N4', explanation: '「のだ」的口語形，帶說明＋共感語氣：「就是這樣嘛」。' },
        ],
      },
      {
        startTime: 39.6,
        endTime: 42.2,
        jp: '愛(あい)の存在証明(そんざいしょうめい)なんて',
        kana: 'あいのそんざいしょうめいなんて',
        zh: '什麼愛的存在證明',
        beats: 2,
        words: [
          { jp: '存在証明', kana: 'そんざいしょうめい', meaningZh: '存在的證明' },
          { jp: 'なんて', kana: 'なんて', meaningZh: '之類的（輕視）' },
        ],
        capsules: [
          { term: '〜なんて', reading: 'なんて', level: 'N3', explanation: '把前面的內容當成「這種東西」，帶輕視或感嘆：「なんて要らない」＝那種東西不需要。' },
        ],
      },
      {
        startTime: 42.3,
        endTime: 46.4,
        jp: '君(きみ)が教(おし)えてくれないか',
        kana: 'きみがおしえてくれないか',
        zh: '你能不能告訴我呢',
        beats: 3,
        words: [
          { jp: '教えて', kana: 'おしえて', meaningZh: '教、告訴' },
          { jp: 'くれないか', kana: 'くれないか', meaningZh: '能不能為我〜' },
        ],
        capsules: [
          { term: '〜てくれないか', reading: 'てくれないか', level: 'N4', explanation: '請對方為自己做某事的柔軟問法，比「〜てください」更客氣、更像請求。' },
        ],
      },
      {
        startTime: 46.4,
        endTime: 51.5,
        jp: '何十回(なんじゅっかい)の夜(よる)を過(す)ごしたって',
        kana: 'なんじゅっかいのよるをすごしたって',
        zh: '就算一起度過幾十個夜晚',
        beats: 4,
        words: [
          { jp: '何十回', kana: 'なんじゅっかい', meaningZh: '幾十次' },
          { jp: '過ごす', kana: 'すごす', meaningZh: '度過' },
        ],
        capsules: [
          { term: '〜たって', reading: 'たって', level: 'N3', explanation: '口語的「〜ても」：即使〜也〜。「過ごしたって」＝就算度過了。' },
        ],
      },
      {
        startTime: 51.5,
        endTime: 55.6,
        jp: '得(え)られぬような',
        kana: 'えられぬような',
        zh: '彷彿怎麼也得不到的',
        beats: 3,
        words: [
          { jp: '得られぬ', kana: 'えられぬ', meaningZh: '得不到（書面否定）' },
        ],
        capsules: [
          { term: '〜ぬ', reading: 'ぬ', level: 'N3', explanation: '「ない」的書面／歌詞形：「得られぬ」＝得不到，語氣更文藝。' },
        ],
      },
      {
        startTime: 55.6,
        endTime: 60.6,
        jp: '愛(あい)してるを並(なら)べてみて',
        kana: 'あいしてるをならべてみて',
        zh: '把「我愛你」一句句排出來看看',
        beats: 4,
        words: [
          { jp: '並べて', kana: 'ならべて', meaningZh: '排列' },
          { jp: 'みて', kana: 'みて', meaningZh: '試試看' },
        ],
        capsules: [
          { term: '〜てみる', reading: 'てみる', level: 'N4', explanation: '嘗試做某事：「並べてみて」＝排排看。' },
        ],
      },
      {
        startTime: 60.6,
        endTime: 65.6,
        jp: '最高(さいこう)のフルコースを頂戴(ちょうだい)',
        kana: 'さいこうのふるこーすをちょうだい',
        zh: '請給我最棒的全套饗宴',
        beats: 4,
        words: [
          { jp: '最高', kana: 'さいこう', meaningZh: '最棒' },
          { jp: '頂戴', kana: 'ちょうだい', meaningZh: '請給我（撒嬌）' },
        ],
        capsules: [
          { term: '〜を頂戴', reading: 'をちょうだい', level: 'N3', explanation: '「頂戴」原是謙讓語，口語中變成可愛的「給我嘛」，常用於撒嬌請求。' },
        ],
      },
    ],
  },
];

export function findKaraokeSong(id: string) {
  return karaokeSongs.find((song) => song.id === id) ?? null;
}

export type FuriganaSegment = { text: string; ruby?: string };

/** 將「漢字(ふりがな)」字串解析為 <ruby> 片段 */
export function parseFurigana(source: string): FuriganaSegment[] {
  const segments: FuriganaSegment[] = [];
  const pattern = /([\u4e00-\u9fff々]+)\(([ぁ-んァ-ヶー]+)\)|([^()]+)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source)) !== null) {
    if (match[1] && match[2]) {
      segments.push({ text: match[1], ruby: match[2] });
    } else if (match[3]) {
      segments.push({ text: match[3] });
    }
  }
  return segments;
}

/** 片假名轉平假名，供語音辨識比對 */
export function toHiragana(source: string): string {
  return source
    .replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/[。、！？!?,.・\s「」『』]/g, '');
}

/** 從任意 YouTube 網址（watch / youtu.be / embed / shorts）或 11 碼 ID 取出 Video ID */
export function parseYouTubeVideoId(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value;
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /\/embed\/([A-Za-z0-9_-]{11})/,
    /\/shorts\/([A-Za-z0-9_-]{11})/,
    /\/live\/([A-Za-z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match) return match[1];
  }
  return null;
}
