/**
 * 演歌與 J-POP 歌姬・歌王島曲庫（MARUMARU 風 YouTube 同步播放器）。
 *
 * 每首歌只收錄副歌／主歌段落中「最短的教學切片」：一句 5～15 字的關鍵詞，
 * 搭配精準的 YouTube 秒數時間軸、漢字振假名、自然中文翻譯與文法膠囊。
 * 完整歌詞請點「▶ 原曲 MV」回到 YouTube 原曲觀賞，本平台不重製整首歌詞。
 *
 * 時間軸來源：以 LRCLIB 同步歌詞（同一母帶版本）逐句核對，並依內建影片實際人聲校正。
 * 《Lemon》以實測影片 5Sg7_xDxUv8 的音訊量測：開頭有 5.616 秒完全靜音，第一個聲音在 5.616 秒
 * 才出現，因此這支影片比專輯母帶整體晚約 5.62 秒。LRCLIB 專輯版副歌 58.66 秒起，
 * 換算到這支影片為 58.66 + 5.62 ≈ 64.28 秒；五句時間軸即 LRCLIB 逐句時間標記各 +5.62 秒，
 * 末句尾音收在約 96.1 秒；
 * 《マリーゴールド》採官方 MV（0xSiBpUdW4E，片長 322 秒）字幕時間碼；
 * 《晩餐歌》與官方 MV（oZpYEEcvu5I，片長 220 秒）同版本。《涙そうそう》補齊主歌最後兩句，
 * 每首教學片段皆從頭到尾連續、不跳句。換成其他版本時可用「歌詞時間軸微調」校正。
 *
 * 2026-12 新增五首（小さな恋のうた、水平線、瞬き、夢灯籠、Butterfly）：句首秒數取自各影片的
 * YouTube 日文自動字幕實測，歌詞文字再與正版歌詞逐字對照修正字幕錯字。字幕把兩句併在同一行、
 * 需要人工切分的句子（小さな恋のうた 75.0／83.5、水平線 74.0／88.0、瞬き 255.0、Butterfly 76.0）
 * 依句長與段落尾估算，已在各句 endTime 反映；其餘句尾一律為下一句 startTime − 0.15 秒。
 *
 * 2026-12 第二批新增五首（失恋ソング沢山聴いて 泣いてばかりの私はもう。、赤いスイートピー、糸、
 * ドライフラワー、ありがとう）：句首秒數同樣取自各影片的 YouTube 日文自動字幕實測，
 * 歌詞文字再與正版歌詞（歌ネット等）逐字對照修正字幕錯字——例如「記者」→「汽車」、
 * 「反動しすぎても」→「半年過ぎても」、「会うべき人に出会える」→「逢うべき糸に出逢える」、
 * 「幸せ」→「仕合わせ」、「諦めないでついて」→「あきらめないで傷付いても」、
 * 「強くなりたいよ」→「素直になってよ」、「もしかしてさ」→「気付けば喧嘩ばっかりしてさ」。
 * 末句句尾依段落結束估算，
 * 其餘句尾一律為下一句 startTime − 0.15 秒。
 *
 * 換氣斷點校準（v1.9）：每句 endTime 收緊至下一句 startTime 前 0.4 秒，只收緊、不延後下一句起點；
 * 句內語速（秒／假名）高於該曲中位數的「拖長句」優先收緊。原本即為快語速連唱的句子
 * （如《晩餐歌》16 分音符段落）保留 0.1～0.3 秒的自然間隔，播放引擎另有 0.15 秒煞車餘裕。
 * 《Lemon》副歌五句以 LRCLIB 同步歌詞（同一母帶版本）的換氣點重新對齊，並整體加上開頭靜音 5.62 秒：
 * 64.28–69.62、69.77–75.27、75.42–81.20、81.35–86.71、86.86–96.12；「あなたとともに」尾音不再被下一句切走。
 *
 * 歌詞寫法：漢字(ふりがな) — 主文字只保留漢字，讀音只放在括號內，嚴禁漢字與假名重複並排。
 *
 * 譜面契約（下落式單字音 Game）：每句 words 只放 1～2 個重音核心詞——
 * 持續 < 4.5 秒的短句放 1 個，長句最多 2 個，且兩詞在該句假名讀音中的位置
 * 換算成時間後必須相隔 ≥ 1.8 秒，避免卡片連環轟炸。文法說明放 capsules。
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
  /**
   * 人工校準：歌手唱出該字第一個音節的影片絕對秒數（不含下落遊戲的 HIT_LEAD 提前量）。
   * 缺值時 buildChart 會退回「整句等速」的 ratio 推估，供新歌草稿使用。
   */
  hitTime?: number;
}

export interface KaraokeCapsule {
  term: string;
  reading: string;
  level: KaraokeLevel;
  explanation: string;
  /** 對映到 src/data/grammars 的既存文法 id；無對映時省略，不點亮文法。 */
  grammarId?: string;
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
  /** 真實可嵌入的 YouTube Video ID（時間軸即以此影片為準） */
  videoId: string;
  videoTitle: string;
  channel: string;
  /** 教學片段所在的段落說明 */
  segmentLabel: string;
  /** 進場緩衝：從第一句歌詞往前幾秒開始播放（預設 2 秒） */
  leadInSeconds?: number;
  /** 英文版歌詞翻譯狀態；資料沒有經人工校對的英文譯文時為 pending。 */
  translationStatus?: 'available' | 'pending';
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
    videoId: 'HVKDoXYB8ew',
    videoTitle: '時の流れに身をまかせ（歌詞付き）',
    channel: 'Asahi’s Diary',
    segmentLabel: '副歌段（約 0:53 起）',
    lines: [
      {
        startTime: 53,
        endTime: 60.2,
        jp: '時(とき)の流(なが)れに身(み)をまかせ',
        kana: 'ときのながれにみをまかせ',
        zh: '任身軀隨著時間洪流而去',
        beats: 4,
        words: [
          { jp: '流れ', kana: 'ながれ', meaningZh: '流逝、潮流', hitTime: 54.399 },
          { jp: '身', kana: 'み', meaningZh: '身體、自身', hitTime: 55.68 },
        ],
        capsules: [
          { term: '〜に身をまかせる', reading: 'にみをまかせる', level: 'N3', explanation: '「把身體交給〜」＝任憑、委身於某個事物。「時の流れに身をまかせ」就是任由時光帶走自己。' },
          { term: '〜に', reading: 'に', level: 'N5', explanation: '表示動作的方向或對象，「流れにまかせる」＝交給潮流。', grammarId: 'particle-3' },
        ],
      },
      {
        startTime: 60.6,
        endTime: 66.7,
        jp: 'あなたの色(いろ)に染(そ)められ',
        kana: 'あなたのいろにそめられ',
        zh: '被染上你的顏色',
        beats: 4,
        words: [
          { jp: '色', kana: 'いろ', meaningZh: '顏色', hitTime: 61.719 },
          { jp: '染められ', kana: 'そめられ', meaningZh: '被染上', hitTime: 62.96 },
        ],
        capsules: [
          { term: '〜に染められる', reading: 'にそめられる', level: 'N4', explanation: '「染める」的被動形「染められる」＝被染成〜。歌詞裡是「被你的一切染色」的浪漫說法。', grammarId: 'voice-4' },
        ],
      },
      {
        startTime: 67.1,
        endTime: 72.4,
        jp: '一度(いちど)の人生(じんせい)それさえ',
        kana: 'いちどのじんせいそれさえ',
        zh: '僅有一次的人生，就連那一切',
        beats: 3,
        words: [
          { jp: '人生', kana: 'じんせい', meaningZh: '人生', hitTime: 70.32 },
          { jp: 'さえ', kana: 'さえ', meaningZh: '就連〜都', hitTime: 72.759 },
        ],
        capsules: [
          { term: '〜さえ', reading: 'さえ', level: 'N4', explanation: '「連〜都」，舉出極端例子加強語氣：「それさえ」＝就連那樣（都）。' },
        ],
      },
      {
        startTime: 72.6,
        endTime: 80.2,
        jp: '捨(す)てることもかまわない',
        kana: 'すてることもかまわない',
        zh: '就算捨棄也無所謂',
        beats: 4,
        words: [
          { jp: '捨てる', kana: 'すてる', meaningZh: '捨棄', hitTime: 73.84 },
          { jp: 'かまわない', kana: 'かまわない', meaningZh: '無所謂、沒關係', hitTime: 79.079 },
        ],
        capsules: [
          { term: '〜てもかまわない', reading: 'てもかまわない', level: 'N4', explanation: '「即使〜也沒關係」，常用來說「這樣做也無妨」。「捨てることもかまわない」＝就算丟掉也不在乎。', grammarId: 'contrast-3' },
          { term: '〜こと', reading: 'こと', level: 'N5', explanation: '把動詞名詞化：「捨てること」＝丟棄這件事。' },
        ],
      },
      {
        startTime: 80.6,
        endTime: 87.9,
        jp: 'だから お願(ねが)い そばに置(お)いてね',
        kana: 'だからおねがいそばにおいてね',
        zh: '所以拜託，把我留在你身邊',
        beats: 4,
        words: [
          { jp: 'お願い', kana: 'おねがい', meaningZh: '拜託、請求', hitTime: 82.92 },
          { jp: '置いて', kana: 'おいて', meaningZh: '放置、留下', hitTime: 85.079 },
        ],
        capsules: [
          { term: '〜てね', reading: 'てね', level: 'N4', explanation: 'て形＋ね，把請求說得柔軟又親密：「置いてね」＝要留著我喔。', grammarId: 'verb-4' },
        ],
      },
      {
        startTime: 88.5,
        endTime: 95.8,
        jp: '今(いま)はあなたしか愛(あい)せない',
        kana: 'いまはあなたしかあいせない',
        zh: '現在的我只能愛你',
        beats: 4,
        words: [
          { jp: '今', kana: 'いま', meaningZh: '現在', hitTime: 88.24 },
          { jp: '愛せない', kana: 'あいせない', meaningZh: '無法愛', hitTime: 91.119 },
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
    segmentLabel: '第一段主歌（約 0:22 起）',
    lines: [
      {
        startTime: 21.6,
        endTime: 26.6,
        jp: '最後(さいご)のキスは',
        kana: 'さいごのきすは',
        zh: '最後的那個吻',
        beats: 3,
        words: [
          { jp: '最後', kana: 'さいご', meaningZh: '最後' },
          { jp: 'キス', kana: 'きす', meaningZh: '吻' },
        ],
        capsules: [
          { term: '〜の', reading: 'の', level: 'N5', explanation: '名詞與名詞相連：「最後のキス」＝最後的吻。' },
        ],
      },
      {
        startTime: 27,
        endTime: 31.6,
        jp: 'タバコのフレーバーがした',
        kana: 'たばこのふれーばーがした',
        zh: '帶著香菸的味道',
        beats: 3,
        words: [
          { jp: 'タバコ', kana: 'たばこ', meaningZh: '香菸' },
          { jp: 'フレーバー', kana: 'ふれーばー', meaningZh: '氣味、風味' },
        ],
        capsules: [
          { term: '〜がする', reading: 'がする', level: 'N4', explanation: '味道、聲音、感覺用「がする」：「タバコの味がした」＝有菸味。', grammarId: 'particle-2' },
        ],
      },
      {
        startTime: 31.9,
        endTime: 38.8,
        jp: '苦(にが)くてせつない香(かお)り',
        kana: 'にがくてせつないかおり',
        zh: '苦澀又讓人心痛的香氣',
        beats: 4,
        words: [
          { jp: 'せつない', kana: 'せつない', meaningZh: '心酸、難受' },
          { jp: '香り', kana: 'かおり', meaningZh: '香氣' },
        ],
        capsules: [
          { term: '〜くて', reading: 'くて', level: 'N5', explanation: 'い形容詞去い＋くて，把兩個感覺並列：「苦くてせつない」＝又苦又心酸。' },
        ],
      },
      {
        startTime: 43.1,
        endTime: 48,
        jp: '明日(あした)の今頃(いまごろ)には',
        kana: 'あしたのいまごろには',
        zh: '到了明天的這個時刻',
        beats: 3,
        words: [
          { jp: '明日', kana: 'あした', meaningZh: '明天' },
          { jp: '今頃', kana: 'いまごろ', meaningZh: '這個時間、這時候' },
        ],
        capsules: [
          { term: '〜頃', reading: 'ごろ', level: 'N4', explanation: '接在時間後面表示「大約〜的時候」：「今頃」＝現在這個時候。' },
        ],
      },
      {
        startTime: 48.4,
        endTime: 53.3,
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
        startTime: 53.6,
        endTime: 60,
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
    segmentLabel: '第一段主歌（約 0:29 起）',
    lines: [
      {
        startTime: 28.8,
        endTime: 34.8,
        jp: '古(ふる)いアルバムめくり',
        kana: 'ふるいあるばむめくり',
        zh: '翻著舊相簿',
        beats: 3,
        words: [
          { jp: '古い', kana: 'ふるい', meaningZh: '舊的' },
          { jp: 'めくる', kana: 'めくる', meaningZh: '翻（頁）' },
        ],
        capsules: [
          { term: '〜い', reading: 'い', level: 'N5', explanation: 'い形容詞修飾名詞：「古いアルバム」＝舊相簿。', grammarId: 'adjective-1' },
        ],
      },
      {
        startTime: 35.1,
        endTime: 41.1,
        jp: 'ありがとうってつぶやいた',
        kana: 'ありがとうってつぶやいた',
        zh: '喃喃地說了聲謝謝',
        beats: 3,
        words: [
          { jp: 'ありがとう', kana: 'ありがとう', meaningZh: '謝謝' },
          { jp: 'つぶやいた', kana: 'つぶやいた', meaningZh: '喃喃自語' },
        ],
        capsules: [
          { term: '〜って', reading: 'って', level: 'N4', explanation: '口語的引用助詞，等於「と」：「ありがとうって言った」＝說了「謝謝」。' },
        ],
      },
      {
        startTime: 41.4,
        endTime: 47.4,
        jp: 'いつもいつも胸(むね)の中(なか)',
        kana: 'いつもいつもむねのなか',
        zh: '總是在我的心裡',
        beats: 3,
        words: [
          { jp: '胸の中', kana: 'むねのなか', meaningZh: '心中、內心' },
        ],
        capsules: [
          { term: '〜の中', reading: 'のなか', level: 'N5', explanation: '「胸の中」＝心中。中文說「心裡」，日文常用「胸の中」。' },
        ],
      },
      {
        startTime: 47.7,
        endTime: 54.1,
        jp: '励(はげ)ましてくれる人(ひと)よ',
        kana: 'はげましてくれるひとよ',
        zh: '總是鼓勵著我的人啊',
        beats: 3,
        words: [
          { jp: '励まして', kana: 'はげまして', meaningZh: '鼓勵（て形）' },
          { jp: 'くれる', kana: 'くれる', meaningZh: '為我〜' },
        ],
        capsules: [
          { term: '〜てくれる', reading: 'てくれる', level: 'N4', explanation: '別人為我做某事的恩惠表現：「励ましてくれる」＝（他）鼓勵我。', grammarId: 'voice-1' },
        ],
      },
      {
        startTime: 54.4,
        endTime: 61.8,
        jp: '晴(は)れ渡(わた)る日(ひ)も 雨(あめ)の日(ひ)も',
        kana: 'はれわたるひもあめのひも',
        zh: '無論晴空萬里的日子，還是下雨天',
        beats: 4,
        words: [
          { jp: '晴れ渡る', kana: 'はれわたる', meaningZh: '晴空萬里' },
          { jp: '雨', kana: 'あめ', meaningZh: '雨' },
        ],
        capsules: [
          { term: '〜も〜も', reading: 'もも', level: 'N4', explanation: '「AもBも」＝A 也好 B 也好，全部並列舉出：「晴れ渡る日も雨の日も」＝晴天雨天都…。', grammarId: 'extent-1' },
        ],
      },
      {
        startTime: 62.2,
        endTime: 67,
        jp: '浮(う)かぶあの笑顔(えがお)',
        kana: 'うかぶあのえがお',
        zh: '腦海浮現的那個笑容',
        beats: 3,
        words: [
          { jp: '浮かぶ', kana: 'うかぶ', meaningZh: '浮現' },
          { jp: '笑顔', kana: 'えがお', meaningZh: '笑容' },
        ],
        capsules: [
          { term: '浮かぶ', reading: 'うかぶ', level: 'N3', explanation: '自動詞「浮かぶ」＝浮起、浮現。回憶、點子自然出現在腦海時常用。' },
        ],
      },
      {
        startTime: 67.1,
        endTime: 74.1,
        jp: '想(おも)い出(で)遠(とお)くあせても',
        kana: 'おもいでとおくあせても',
        zh: '即使回憶遠去、漸漸褪色',
        beats: 4,
        words: [
          { jp: '思い出', kana: 'おもいで', meaningZh: '回憶' },
          { jp: 'あせても', kana: 'あせても', meaningZh: '即使褪色' },
        ],
        capsules: [
          { term: '〜ても', reading: 'ても', level: 'N4', explanation: '讓歩「即使〜也〜」：「あせても」＝即使褪色也…。', grammarId: 'contrast-3' },
        ],
      },
      {
        startTime: 74.5,
        endTime: 80.5,
        jp: 'おもかげ探(さが)して',
        kana: 'おもかげさがして',
        zh: '追尋著你的面容',
        beats: 3,
        words: [
          { jp: 'おもかげ', kana: 'おもかげ', meaningZh: '面容、身影' },
          { jp: '探して', kana: 'さがして', meaningZh: '尋找（て形）' },
        ],
        capsules: [
          { term: '〜て', reading: 'て', level: 'N5', explanation: 'て形把前後動作串起來：「おもかげ探して」＝追尋著面容（然後…）。', grammarId: 'verb-4' },
        ],
      },
      {
        startTime: 80.9,
        endTime: 88.2,
        jp: 'よみがえる日(ひ)は涙(なみだ)そうそう',
        kana: 'よみがえるひはなみだそうそう',
        zh: '記憶甦醒的日子總是淚流不止',
        beats: 4,
        words: [
          { jp: 'よみがえる', kana: 'よみがえる', meaningZh: '甦醒、重現' },
          { jp: '涙', kana: 'なみだ', meaningZh: '眼淚' },
        ],
        capsules: [
          { term: '涙そうそう', reading: 'なみだそうそう', level: 'N3', explanation: '沖繩方言，「眼淚簌簌落下」的樣子；「そうそう」在這裡不是「そうです」的推測用法。' },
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
    description: '日劇《法醫女王》主題曲，日本串流時代的代表作。副歌句子短、重複高，適合練「〜さえ」「〜までは」。',
    videoId: '5Sg7_xDxUv8',
    videoTitle: '【歌詞付き】Lemon - 米津玄師',
    channel: 'music【歌詞付き】',
    segmentLabel: '副歌段（約 1:04 起）',
    leadInSeconds: 1.5,
    lines: [
      {
        startTime: 64.28,
        endTime: 69.62,
        jp: 'あの日(ひ)の悲(かな)しみさえ あの日(ひ)の苦(くる)しみさえ',
        kana: 'あのひのかなしみさえあのひのくるしみさえ',
        zh: '甚至那一天的悲傷，甚至那一天的痛苦',
        beats: 4,
        words: [
          { jp: '悲しみ', kana: 'かなしみ', meaningZh: '悲傷' },
          { jp: '苦しみ', kana: 'くるしみ', meaningZh: '痛苦' },
        ],
        capsules: [
          { term: '〜さえ', reading: 'さえ', level: 'N4', explanation: '舉出極端例子「連〜都」：「悲しみさえ」＝連悲傷都（愛著）。' },
          { term: 'あの〜', reading: 'あの', level: 'N5', explanation: '「あの＋名詞」指說話者與聽者都知道的過去事物：「あの日」＝那一天。' },
        ],
      },
      {
        startTime: 69.77,
        endTime: 75.27,
        jp: 'そのすべてを愛(あい)してた あなたとともに',
        kana: 'そのすべてをあいしてたあなたとともに',
        zh: '那一切我都愛著，與你一起',
        beats: 3,
        words: [
          { jp: 'すべて', kana: 'すべて', meaningZh: '全部' },
          { jp: 'あなたとともに', kana: 'あなたとともに', meaningZh: '與你一起' },
        ],
        capsules: [
          { term: '〜ていた', reading: 'ていた', level: 'N4', explanation: '過去持續的狀態：「愛してた」＝當時一直愛著。' },
          { term: '〜とともに', reading: 'とともに', level: 'N3', explanation: '「與〜一起」的書面說法，比「と一緒に」更抒情。' },
        ],
      },
      {
        startTime: 75.42,
        endTime: 81.2,
        jp: '胸(むね)に残(のこ)り離(はな)れない 苦(にが)いレモンの匂(にお)い',
        kana: 'むねにのこりはなれないにがいれもんのにおい',
        zh: '留在心裡、怎麼也散不去的，那苦澀的檸檬氣味',
        beats: 3,
        words: [
          { jp: '離れない', kana: 'はなれない', meaningZh: '不分離' },
          { jp: '匂い', kana: 'におい', meaningZh: '氣味' },
        ],
        capsules: [
          { term: '残る', reading: 'のこる', level: 'N3', explanation: '自動詞「残る」＝留下、殘留；他動詞是「残す」。這裡用自動詞，表示味道自己留在心裡。' },
          { term: '〜の匂い', reading: 'のにおい', level: 'N5', explanation: '「名詞＋の＋匂い」表示某物的氣味：「レモンの匂い」＝檸檬的味道。' },
        ],
      },
      {
        startTime: 81.35,
        endTime: 86.71,
        jp: '雨(あめ)が降(ふ)り止(や)むまでは帰(かえ)れない',
        kana: 'あめがふりやむまではかえれない',
        zh: '在雨停之前我回不去',
        beats: 4,
        words: [
          { jp: '降り止む', kana: 'ふりやむ', meaningZh: '停雨' },
          { jp: '帰れない', kana: 'かえれない', meaningZh: '回不去' },
        ],
        capsules: [
          { term: '〜までは', reading: 'までは', level: 'N5', explanation: '「到〜為止」：時間界線＋は，強調「在那之前」。' },
          { term: '〜れない', reading: 'れない', level: 'N4', explanation: '可能形的否定：「帰れる→帰れない」＝無法回去。', grammarId: 'verb-6' },
        ],
      },
      {
        startTime: 86.86,
        endTime: 96.12,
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
    ],
  },
  {
    id: 'marigold',
    title: 'マリーゴールド',
    titleKana: 'まりーごーるど',
    artist: 'あいみょん',
    artistKana: 'あいみょん',
    era: '2010s',
    year: 2018,
    level: 'N3',
    levelLabel: 'N3',
    style: 'jpop',
    styleLabel: '2018 夏日抒情（2020s 長紅）',
    tempo: 100,
    accent: '#ff9f43',
    description: '婚禮與夏日播放清單的定番曲。時間軸取自官方 MV 的日文字幕，點歌詞就能反覆重聽。',
    videoId: '0xSiBpUdW4E',
    videoTitle: 'あいみょん - マリーゴールド【OFFICIAL MUSIC VIDEO】',
    channel: 'あいみょん',
    segmentLabel: '副歌段（約 1:03 起）',
    lines: [
      {
        startTime: 63.6,
        endTime: 68.9,
        jp: '麦(むぎ)わらの帽子(ぼうし)の君(きみ)が',
        kana: 'むぎわらのぼうしのきみが',
        zh: '戴著麥稈帽的你',
        beats: 4,
        words: [
          { jp: '麦わら帽子', kana: 'むぎわらぼうし', meaningZh: '麥稈帽' },
          { jp: '君', kana: 'きみ', meaningZh: '你' },
        ],
        capsules: [
          { term: '〜の', reading: 'の', level: 'N5', explanation: '「麦わらの帽子の君」＝戴著麥稈帽的你，用の把特徵連起來。' },
        ],
      },
      {
        startTime: 69.3,
        endTime: 74,
        jp: '揺(ゆ)れたマリーゴールドに似(に)てる',
        kana: 'ゆれたまりーごーるどににてる',
        zh: '像搖曳的萬壽菊',
        beats: 4,
        words: [
          { jp: '揺れた', kana: 'ゆれた', meaningZh: '搖曳' },
          { jp: '似てる', kana: 'にてる', meaningZh: '相似' },
        ],
        capsules: [
          { term: '〜に似ている', reading: 'ににている', level: 'N4', explanation: '「像〜」：対象用に，「似ている」是持續狀態，口語常省略い。' },
        ],
      },
      {
        startTime: 74.4,
        endTime: 78.1,
        jp: 'あれは空(そら)がまだ青(あお)い夏(なつ)のこと',
        kana: 'あれはそらがまだあおいなつのこと',
        zh: '那是天空仍藍的那個夏天',
        beats: 4,
        words: [
          { jp: '夏', kana: 'なつ', meaningZh: '夏天' },
        ],
        capsules: [
          { term: '〜のこと', reading: 'のこと', level: 'N4', explanation: '把「夏天」變成「關於夏天的事」，讓回憶的語氣更柔軟。' },
        ],
      },
      {
        startTime: 78.4,
        endTime: 82.7,
        jp: '懐(なつ)かしいと笑(わら)えたあの日(ひ)の恋(こい)',
        kana: 'なつかしいとわらえたあのひのこい',
        zh: '能笑著說「好懷念」的那段夏日戀情',
        beats: 4,
        words: [
          { jp: '恋', kana: 'こい', meaningZh: '戀情' },
        ],
        capsules: [
          { term: '〜と', reading: 'と', level: 'N5', explanation: '引用說的內容：「懐かしいと笑う」＝笑著說好懷念。' },
        ],
      },
      {
        startTime: 83,
        endTime: 87.1,
        jp: '「もう離(はな)れないで」と',
        kana: 'もうはなれないでと',
        zh: '說著「不要再離開我」',
        beats: 3,
        words: [
          { jp: '離れない', kana: 'はなれない', meaningZh: '不分開' },
        ],
        capsules: [
          { term: '〜ないで', reading: 'ないで', level: 'N4', explanation: '否定＋で表示請求：「離れないで」＝不要走。', grammarId: 'verb-5' },
        ],
      },
      {
        startTime: 87.5,
        endTime: 91.6,
        jp: '泣(な)きそうな目(め)で見(み)つめる君(きみ)を',
        kana: 'なきそうなめでみつめるきみを',
        zh: '用快哭出來的眼睛凝視著的你',
        beats: 3,
        words: [
          { jp: '見つめる', kana: 'みつめる', meaningZh: '凝視' },
        ],
        capsules: [
          { term: '〜そう', reading: 'そう', level: 'N4', explanation: '動詞ます形去ます＋そう＝看起來快要〜：「泣きそう」＝快要哭。', grammarId: 'conjecture-1' },
        ],
      },
      {
        startTime: 91.9,
        endTime: 96.3,
        jp: '雲(くも)のような優(やさ)しさでそっとぎゅっと',
        kana: 'くものようなやさしさでそっとぎゅっと',
        zh: '以雲朵般的溫柔，輕輕地、緊緊地',
        beats: 4,
        words: [
          { jp: '優しさ', kana: 'やさしさ', meaningZh: '溫柔' },
        ],
        capsules: [
          { term: '〜のような', reading: 'のような', level: 'N4', explanation: '比喻「像〜一樣的」：「雲のような優しさ」＝雲一般的溫柔。' },
        ],
      },
      {
        startTime: 96.6,
        endTime: 103,
        jp: '抱(だ)きしめて 抱(だ)きしめて 離(はな)さない',
        kana: 'だきしめてだきしめてはなさない',
        zh: '抱住我、抱住我，不放開',
        beats: 4,
        words: [
          { jp: '抱きしめて', kana: 'だきしめて', meaningZh: '緊緊抱住' },
          { jp: '離さない', kana: 'はなさない', meaningZh: '不放開' },
        ],
        capsules: [
          { term: '〜て', reading: 'て', level: 'N5', explanation: 'て形放在句尾是柔軟的請求：「抱きしめて」＝抱住我。', grammarId: 'verb-4' },
          { term: '〜ない', reading: 'ない', level: 'N5', explanation: '否定形：「離さない」＝不放開。', grammarId: 'verb-5' },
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
        startTime: 37.1,
        endTime: 39.4,
        jp: '大体(だいたい)曖昧(あいまい)なんだよね',
        kana: 'だいたいあいまいなんだよね',
        zh: '說到底就是模稜兩可呢',
        beats: 2,
        words: [
          { jp: '曖昧', kana: 'あいまい', meaningZh: '曖昧、模糊' },
        ],
        capsules: [
          { term: '〜なんだよね', reading: 'なんだよね', level: 'N4', explanation: '「のだ」的口語形，帶說明＋共感語氣：「就是這樣嘛」。' },
        ],
      },
      {
        startTime: 39.6,
        endTime: 42,
        jp: '愛(あい)の存在証明(そんざいしょうめい)なんて',
        kana: 'あいのそんざいしょうめいなんて',
        zh: '什麼愛的存在證明',
        beats: 2,
        words: [
          { jp: '存在証明', kana: 'そんざいしょうめい', meaningZh: '存在的證明' },
        ],
        capsules: [
          { term: '〜なんて', reading: 'なんて', level: 'N3', explanation: '把前面的內容當成「這種東西」，帶輕視或感嘆：「なんて要らない」＝那種東西不需要。' },
        ],
      },
      {
        startTime: 42.1,
        endTime: 46,
        jp: '君(きみ)が教(おし)えてくれないか',
        kana: 'きみがおしえてくれないか',
        zh: '你能不能告訴我呢',
        beats: 3,
        words: [
          { jp: '教えて', kana: 'おしえて', meaningZh: '教、告訴' },
        ],
        capsules: [
          { term: '〜てくれないか', reading: 'てくれないか', level: 'N4', explanation: '請對方為自己做某事的柔軟問法，比「〜てください」更客氣、更像請求。' },
        ],
      },
      {
        startTime: 46.4,
        endTime: 51.4,
        jp: '何十回(なんじゅっかい)の夜(よる)を過(す)ごしたって得(え)られぬような',
        kana: 'なんじゅっかいのよるをすごしたってえられぬような',
        zh: '就算一起度過幾十個夜晚，也像怎麼都得不到的',
        beats: 4,
        words: [
          { jp: '何十回', kana: 'なんじゅっかい', meaningZh: '幾十次' },
          { jp: '過ごしたって', kana: 'すごしたって', meaningZh: '就算度過了' },
        ],
        capsules: [
          { term: '〜たって', reading: 'たって', level: 'N3', explanation: '口語的「〜ても」：即使〜也〜。「過ごしたって」＝就算度過了。', grammarId: 'contrast-3' },
          { term: '〜ぬ', reading: 'ぬ', level: 'N3', explanation: '「ない」的書面／歌詞形：「得られぬ」＝得不到，語氣更文藝。', grammarId: 'verb-5' },
        ],
      },
      {
        startTime: 51.6,
        endTime: 55.3,
        jp: '愛(あい)してるを並(なら)べてみて',
        kana: 'あいしてるをならべてみて',
        zh: '把「我愛你」一句句排出來看看',
        beats: 3,
        words: [
          { jp: '並べて', kana: 'ならべて', meaningZh: '排列' },
        ],
        capsules: [
          { term: '〜てみる', reading: 'てみる', level: 'N4', explanation: '嘗試做某事：「並べてみて」＝排排看。' },
        ],
      },
      {
        startTime: 55.7,
        endTime: 60.4,
        jp: '何十回(なんじゅっかい)の夜(よる)を過(す)ごしたって得(え)られぬような',
        kana: 'なんじゅっかいのよるをすごしたってえられぬような',
        zh: '就算一起度過幾十個夜晚，也像怎麼都得不到的',
        beats: 4,
        words: [
          { jp: '何十回', kana: 'なんじゅっかい', meaningZh: '幾十次' },
          { jp: '過ごしたって', kana: 'すごしたって', meaningZh: '就算度過了' },
        ],
        capsules: [
          { term: '〜たって', reading: 'たって', level: 'N3', explanation: '口語的「〜ても」：即使〜也〜。「過ごしたって」＝就算度過了。', grammarId: 'contrast-3' },
        ],
      },
      {
        startTime: 60.6,
        endTime: 66,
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
  {
    id: 'roleplaying-life',
    title: 'ロールプレイングライフ',
    titleKana: 'ろーるぷれいんぐらいふ',
    artist: 'Luov',
    artistKana: 'Luov',
    era: '2024-2026',
    year: 2026,
    level: 'N4',
    levelLabel: 'N4',
    style: 'jpop',
    styleLabel: '2024–2026 令和流行',
    tempo: 128,
    accent: '#6f8fd8',
    description: 'Luov 的抒情搖滾。副歌把「角色扮演」與「被需要」寫成一句句告白，語速中等，適合用模式 B 練拍點與 N4 並列句。',
    videoId: 'ze8zMuysnJA',
    videoTitle: 'Luov「ロールプレイングライフ」Music Video',
    channel: 'Luov',
    segmentLabel: '副歌段（約 0:47 起）',
    lines: [
      {
        startTime: 47.7,
        endTime: 52.3,
        jp: 'ロールプレイングはやめるの',
        kana: 'ろーるぷれいんぐはやめるの',
        zh: '我要停止角色扮演了',
        beats: 4,
        words: [
          { jp: 'ロールプレイング', kana: 'ろーるぷれいんぐ', meaningZh: '角色扮演', hitTime: 47.72 },
          { jp: 'やめる', kana: 'やめる', meaningZh: '停止', hitTime: 49.96 },
        ],
        capsules: [
          { term: '〜は', reading: 'は', level: 'N5', explanation: '提示主題：ロールプレイングは＝至於角色扮演這件事。', grammarId: 'particle-1' },
        ],
      },
      {
        startTime: 52.3,
        endTime: 57.8,
        jp: '役割(やくわり)も力(ちから)も何(なに)もなくなった',
        kana: 'やくわりもちからもなにもなくなった',
        zh: '角色、力量，一切都消失了',
        beats: 4,
        words: [
          { jp: '役割', kana: 'やくわり', meaningZh: '角色', hitTime: 52.36 },
          { jp: '力', kana: 'ちから', meaningZh: '力量', hitTime: 54.04 },
        ],
        capsules: [
          { term: '〜も〜も', reading: 'もも', level: 'N4', explanation: 'AもBも＝A也好B也好，全部並列：役割も力も＝角色也好力量也好。', grammarId: 'extent-1' },
        ],
      },
      {
        startTime: 59.7,
        endTime: 63.2,
        jp: 'どうしようもない私(わたし)を',
        kana: 'どうしようもないわたしを',
        zh: '無可救藥的我',
        beats: 4,
        words: [
          { jp: 'どうしようもない', kana: 'どうしようもない', meaningZh: '無可救藥', hitTime: 59.72 },
          { jp: '私', kana: 'わたし', meaningZh: '我', hitTime: 61.24 },
        ],
        capsules: [
          { term: '〜ない', reading: 'ない', level: 'N5', explanation: '否定形：どうしようもない＝毫無辦法。', grammarId: 'verb-5' },
        ],
      },
      {
        startTime: 63.2,
        endTime: 68.7,
        jp: 'あなたは必要(ひつよう)としてくれた',
        kana: 'あなたはひつようとしてくれた',
        zh: '你卻說你需要我',
        beats: 4,
        words: [
          { jp: 'あなた', kana: 'あなた', meaningZh: '你', hitTime: 63.24 },
          { jp: '必要', kana: 'ひつよう', meaningZh: '需要', hitTime: 64.52 },
        ],
        capsules: [
          { term: '〜てくれる', reading: 'てくれる', level: 'N4', explanation: '別人為我做某事：必要としてくれた＝把我當成需要的人。', grammarId: 'voice-1' },
        ],
      },
      {
        startTime: 68.7,
        endTime: 73.3,
        jp: '正直(しょうじき)明日(あした)は怖(こわ)いけど',
        kana: 'しょうじきあしたはこわいけど',
        zh: '老實說，我害怕明天',
        beats: 4,
        words: [
          { jp: '正直', kana: 'しょうじき', meaningZh: '老實說', hitTime: 68.76 },
          { jp: '明日', kana: 'あした', meaningZh: '明天', hitTime: 70.04 },
        ],
        capsules: [
          { term: '〜けど', reading: 'けど', level: 'N4', explanation: '雖然〜但是：怖いけど＝雖然害怕，但是…。', grammarId: 'contrast-1' },
        ],
      },
      {
        startTime: 73.3,
        endTime: 78.5,
        jp: '目(め)の前(まえ)のあなただけは守(まも)りたい',
        kana: 'めのまえのあなただけはまもりたい',
        zh: '只想守護眼前的你',
        beats: 4,
        words: [
          { jp: '目の前', kana: 'めのまえ', meaningZh: '眼前', hitTime: 73.4 },
          { jp: '守りたい', kana: 'まもりたい', meaningZh: '想守護', hitTime: 77 },
        ],
        capsules: [
          { term: '〜だけ', reading: 'だけ', level: 'N4', explanation: '只有：あなただけは＝唯獨你。', grammarId: 'particle-4' },
        ],
      },
    ],
  },
  {
    id: 'chiisana-koi-no-uta',
    title: '小さな恋のうた',
    titleKana: 'ちいさなこいのうた',
    artist: 'MONGOL800',
    artistKana: 'もんごるはっぴゃく',
    era: '2000s',
    year: 2001,
    level: 'N4',
    levelLabel: 'N4',
    style: 'jpop',
    styleLabel: '2000s 國民金曲',
    tempo: 140,
    accent: '#e08a4f',
    description: 'MONGOL800 的代表作，天月翻唱版本咬字清楚。副歌語速輕快，適合用節奏模式練拍點。',
    videoId: 'Woorod1gJ_w',
    videoTitle: '小さな恋のうた（天月 cover）',
    channel: '天月',
    segmentLabel: '副歌段（約 1:11 起）',
    lines: [
      {
        startTime: 71.4,
        endTime: 76.55,
        jp: 'ほら あなたにとって大事(だいじ)な人(ひと)ほど',
        kana: 'ほらあなたにとってだいじなひとほど',
        zh: '看吧，愈是重要的人',
        beats: 4,
        words: [
          { jp: '大事', kana: 'だいじ', meaningZh: '重要' },
        ],
        capsules: [
          { term: '〜にとって', reading: 'にとって', level: 'N3', explanation: '「對〜而言」，站在某人的立場來看：あなたにとって＝對你來說。', grammarId: 'particle-extra1' },
          { term: '〜ほど', reading: 'ほど', level: 'N4', explanation: '「愈〜愈〜」，程度隨前項升高：大事な人ほど＝愈是重要的人。', grammarId: 'particle-4' },
        ],
      },
      {
        startTime: 76.7,
        endTime: 80.05,
        jp: 'すぐそばにいるの',
        kana: 'すぐそばにいるの',
        zh: '其實就在你身邊',
        beats: 3,
        words: [
          { jp: 'そば', kana: 'そば', meaningZh: '身邊、身旁' },
        ],
        capsules: [
          { term: '〜に', reading: 'に', level: 'N5', explanation: '標記存在的位置：「そばにいる」＝在身邊。', grammarId: 'particle-3' },
        ],
      },
      {
        startTime: 80.2,
        endTime: 85.75,
        jp: 'ただ あなたにだけ 届(とど)いてほしい',
        kana: 'ただあなたにだけとどいてほしい',
        zh: '只希望它能傳達到你身邊',
        beats: 4,
        words: [
          { jp: 'あなた', kana: 'あなた', meaningZh: '你' },
          { jp: '届いて', kana: 'とどいて', meaningZh: '傳達到' },
        ],
        capsules: [
          { term: '〜にだけ', reading: 'にだけ', level: 'N4', explanation: 'に標記對象、だけ限定範圍：「只對你」。', grammarId: 'particle-4' },
          { term: '〜てほしい', reading: 'てほしい', level: 'N4', explanation: 'て形＋ほしい＝希望對方〜：「届いてほしい」＝希望傳達到。', grammarId: 'verb-4' },
        ],
      },
      {
        startTime: 85.9,
        endTime: 90,
        jp: '響(ひび)け 恋(こい)の歌(うた)',
        kana: 'ひびけこいのうた',
        zh: '響徹吧，這首戀之歌',
        beats: 3,
        words: [
          { jp: '響け', kana: 'ひびけ', meaningZh: '響徹' },
          { jp: '恋', kana: 'こい', meaningZh: '戀情' },
        ],
        capsules: [
          { term: '響け', reading: 'ひびけ', level: 'N4', explanation: '「響く」的命令形，歌詞裡像向世界喊話：響徹吧。', grammarId: 'verb-7' },
        ],
      },
    ],
  },
  {
    id: 'suiheisen',
    title: '水平線',
    titleKana: 'すいへいせん',
    artist: 'back number',
    artistKana: 'ばっくなんばー',
    era: '2020s',
    year: 2021,
    level: 'N3',
    levelLabel: 'N3',
    style: 'jpop',
    styleLabel: '2020s 令和抒情',
    tempo: 76,
    accent: '#4f86c6',
    description: 'back number 的抒情名曲，粉ミルク翻唱版本。副歌長句多，先跟著字幕斷句再開口。',
    videoId: 'Pu-omdmfT5Y',
    videoTitle: '水平線（粉ミルク cover）',
    channel: '粉ミルク',
    segmentLabel: '副歌段（約 1:07 起）',
    lines: [
      {
        startTime: 67.2,
        endTime: 75.65,
        jp: '出会(であ)うけれど 水平線(すいへいせん)が光(ひか)る朝(あさ)に あなたの希望(きぼう)が崩(くず)れ落(お)ちて',
        kana: 'であうけれどすいへいせんがひかるあさにあなたのきぼうがくずれおちて',
        zh: '在相遇之際，水平線閃耀的早晨，你的希望崩塌墜落',
        beats: 4,
        words: [
          { jp: '希望', kana: 'きぼう', meaningZh: '希望' },
          { jp: '崩れ落ちて', kana: 'くずれおちて', meaningZh: '崩塌墜落' },
        ],
        capsules: [
          { term: '〜ほど', reading: 'ほど', level: 'N4', explanation: '「〜到這種程度」：透き通るほど＝透明到近乎〜的程度。', grammarId: 'particle-4' },
          { term: '〜に', reading: 'に', level: 'N5', explanation: '標記狀態所在的時間或範圍：「淡い夜に」＝在淡薄的夜裡。', grammarId: 'particle-3' },
        ],
      },
      {
        startTime: 75.8,
        endTime: 82.15,
        jp: '風(かぜ)に飛(と)ばされかけた 欠片(かけら)たちが綺麗(きれい)と呟(つぶや)いてる',
        kana: 'かぜにとばされかけたかけらたちがきれいとつぶやいてる',
        zh: '幾乎被風吹散的那些碎片，喃喃說著「好美」',
        beats: 4,
        words: [
          { jp: '欠片', kana: 'かけら', meaningZh: '碎片' },
          { jp: '呟いてる', kana: 'つぶやいてる', meaningZh: '喃喃自語' },
        ],
        capsules: [
          { term: '〜かけた', reading: 'かけた', level: 'N3', explanation: '動詞ます形去ます＋かける＝做到一半、快要〜：「飛ばされかけた」＝差點被吹走。' },
        ],
      },
      {
        startTime: 82.3,
        endTime: 88.85,
        jp: '悲(かな)しい声(こえ)で歌(うた)いながら いつしか海(うみ)に流(なが)れ着(つ)いて',
        kana: 'かなしいこえでうたいながらいつしかうみにながれついて',
        zh: '用悲傷的聲音唱著，不知不覺漂流到海邊',
        beats: 4,
        words: [
          { jp: '悲しい', kana: 'かなしい', meaningZh: '悲傷' },
          { jp: '流れ着いて', kana: 'ながれついて', meaningZh: '漂流到' },
        ],
        capsules: [
          { term: '〜ながら', reading: 'ながら', level: 'N4', explanation: '「一邊〜一邊〜」：歌いながら＝一邊唱著。' },
          { term: '〜に', reading: 'に', level: 'N5', explanation: '標記到達點：「海に流れ着く」＝漂流到海邊。', grammarId: 'particle-3' },
        ],
      },
      {
        startTime: 89,
        endTime: 96,
        jp: '光(ひか)って あなたはそれを見(み)るでしょう',
        kana: 'ひかってあなたはそれをみるでしょう',
        zh: '閃閃發光，而你會看見它吧',
        beats: 4,
        words: [
          { jp: '光って', kana: 'ひかって', meaningZh: '發光' },
          { jp: '見る', kana: 'みる', meaningZh: '看見' },
        ],
        capsules: [
          { term: '〜て', reading: 'て', level: 'N5', explanation: 'て形先說動作，再帶出後句：「光って」＝閃著光，然後〜。', grammarId: 'verb-4' },
        ],
      },
    ],
  },
  {
    id: 'mabataki',
    title: '瞬き',
    titleKana: 'まばたき',
    artist: 'back number',
    artistKana: 'ばっくなんばー',
    era: '2010s',
    year: 2017,
    level: 'N3',
    levelLabel: 'N3',
    style: 'jpop',
    styleLabel: '2010s 抒情神曲',
    tempo: 72,
    accent: '#7c6fb0',
    description: 'back number 的婚禮經典，粉ミルク翻唱版本。副歌語速慢，適合練「とは」「ながら」等 N3 句型。',
    videoId: 'qqWWnhOIJNg',
    videoTitle: '瞬き（粉ミルク cover）',
    channel: '粉ミルク',
    segmentLabel: '副歌段（約 4:02 起）',
    lines: [
      {
        startTime: 242.7,
        endTime: 251.55,
        jp: '幸(しあわ)せとは 星(ほし)が降(ふ)る夜(よる)と眩(まぶ)しい朝(あさ)が',
        kana: 'しあわせとはほしがふるよるとまぶしいあさが',
        zh: '所謂幸福，是繁星落下的夜與耀眼的晨',
        beats: 4,
        words: [
          { jp: '幸せ', kana: 'しあわせ', meaningZh: '幸福' },
        ],
        capsules: [
          { term: '〜とは', reading: 'とは', level: 'N3', explanation: '「所謂〜」，提出主題並帶定義語氣：幸せとは＝所謂幸福。', grammarId: 'particle-1' },
        ],
      },
      {
        startTime: 251.7,
        endTime: 257.55,
        jp: '繰(く)り返(かえ)すようなものじゃなく',
        kana: 'くりかえすようなものじゃなく',
        zh: '並不是那樣反覆循環的東西',
        beats: 3,
        words: [
          { jp: '繰り返す', kana: 'くりかえす', meaningZh: '重複' },
        ],
        capsules: [
          { term: '〜ような', reading: 'ような', level: 'N4', explanation: '「像〜一樣的」，這裡把前面整段當成比喻的內容。' },
        ],
      },
      {
        startTime: 257.7,
        endTime: 263.55,
        jp: '大切(たいせつ)な人(ひと)に降(ふ)りかかった',
        kana: 'たいせつなひとにふりかかった',
        zh: '落在重要的人身上的',
        beats: 4,
        words: [
          { jp: '大切', kana: 'たいせつ', meaningZh: '重要' },
          { jp: '降りかかった', kana: 'ふりかかった', meaningZh: '落到身上' },
        ],
        capsules: [
          { term: '〜に', reading: 'に', level: 'N5', explanation: '標記動作對象：「人に降りかかる」＝落到人身上。', grammarId: 'particle-3' },
        ],
      },
      {
        startTime: 263.7,
        endTime: 270,
        jp: '雨(あめ)に傘(かさ)をさせることだ',
        kana: 'あめにかさをさせることだ',
        zh: '能為他撐起傘這件事',
        beats: 4,
        words: [
          { jp: '雨', kana: 'あめ', meaningZh: '雨' },
          { jp: 'させる', kana: 'させる', meaningZh: '讓他做（使役）' },
        ],
        capsules: [
          { term: '〜させる', reading: 'させる', level: 'N4', explanation: '使役形「讓〜做」：傘をさせる＝讓他撐傘。', grammarId: 'voice-3' },
          { term: '〜ことだ', reading: 'ことだ', level: 'N3', explanation: '把前面的動作名詞化並下結論：「〜這件事」。' },
        ],
      },
    ],
  },
  {
    id: 'yume-tourou',
    title: '夢灯籠',
    titleKana: 'ゆめどうろう',
    artist: 'RADWIMPS',
    artistKana: 'らっどうぃんぷす',
    era: '2010s',
    year: 2016,
    level: 'N3',
    levelLabel: 'N3',
    style: 'jpop',
    styleLabel: '2010s 動畫主題曲',
    tempo: 76,
    accent: '#5aa8a0',
    description: '《你的名字。》主題曲，粉ミルク翻唱版本。開頭四句短、換氣明顯，第一次跟唱就能上手。',
    videoId: 'poTaU18AdoU',
    videoTitle: '夢灯籠（粉ミルク cover）',
    channel: '粉ミルク',
    segmentLabel: '開頭段（約 0:01 起）',
    lines: [
      {
        startTime: 0.8,
        endTime: 5.15,
        jp: 'ああ このまま僕(ぼく)たちの声(こえ)が',
        kana: 'ああこのままぼくたちのこえが',
        zh: '啊，就這麼讓我們的聲音',
        beats: 4,
        words: [
          { jp: '声', kana: 'こえ', meaningZh: '聲音' },
        ],
        capsules: [
          { term: '〜まま', reading: 'まま', level: 'N4', explanation: '「保持原樣、就這樣」：このまま＝就這樣繼續。' },
        ],
      },
      {
        startTime: 5.3,
        endTime: 11.85,
        jp: '世界(せかい)の端(はし)まで消(き)えることなく',
        kana: 'せかいのはしまできえることなく',
        zh: '直到世界的盡頭都不會消失',
        beats: 4,
        words: [
          { jp: '世界', kana: 'せかい', meaningZh: '世界' },
          { jp: '消える', kana: 'きえる', meaningZh: '消失' },
        ],
        capsules: [
          { term: '〜まで', reading: 'まで', level: 'N5', explanation: '「直到〜為止」：世界の端まで＝直到世界的盡頭。' },
          { term: '〜ことなく', reading: 'ことなく', level: 'N3', explanation: '「不〜地」：消えることなく＝不消失地。', grammarId: 'verb-5' },
        ],
      },
      {
        startTime: 12,
        endTime: 15.75,
        jp: '届(とど)いたりしたらいいのにな',
        kana: 'とどいたりしたらいいのにな',
        zh: '要是能傳達到就好了呢',
        beats: 4,
        words: [
          { jp: '届いたり', kana: 'とどいたり', meaningZh: '傳達到' },
        ],
        capsules: [
          { term: '〜たらいいのに', reading: 'たらいいのに', level: 'N3', explanation: '「要是〜就好了（可惜沒能）」，たら表假定、のに帶惋惜。', grammarId: 'condition-1' },
        ],
      },
      {
        startTime: 15.9,
        endTime: 22,
        jp: 'そしたらね 二人(ふたり)でどんな言葉(ことば)を放(はな)とう',
        kana: 'そしたらねふたりでどんなことばをはなとう',
        zh: '那樣的話，我們兩人要說出怎樣的話呢',
        beats: 4,
        words: [
          { jp: '二人', kana: 'ふたり', meaningZh: '兩個人' },
          { jp: '言葉', kana: 'ことば', meaningZh: '話語' },
        ],
        capsules: [
          { term: '放とう', reading: 'はなとう', level: 'N3', explanation: '「放つ」的意向形，表「一起〜吧」的意志。', grammarId: 'verb-7' },
        ],
      },
    ],
  },
  {
    id: 'shitsuren-song-takusan-kiite',
    title: '失恋ソング沢山聴いて 泣いてばかりの私はもう。',
    titleKana: 'しつれんそんぐたくさんきいてないてばかりのわたしはもう',
    artist: 'りりあ。',
    artistKana: 'りりあ。',
    era: '2020s',
    year: 2022,
    level: 'N3',
    levelLabel: 'N3',
    style: 'jpop',
    styleLabel: '2024–2026 令和流行',
    tempo: 88,
    accent: '#c96f8e',
    description: 'りりあ。的代表作，動畫《夏日時光》片尾曲。副歌把失戀心情寫成一首首情歌，語速中等，適合 N3 練習「〜ないで」與「〜ても」。',
    videoId: 'K56GTQ9PxN4',
    videoTitle: '失恋ソング沢山聴いて 泣いてばかりの私はもう。（歌詞付き）',
    channel: 'りりあ。',
    segmentLabel: '副歌段（約 0:54 起）',
    lines: [
      {
        startTime: 54.7,
        endTime: 67.05,
        jp: '失恋(しつれん)ソング沢山(たくさん)聴(き)いて 泣(な)いてばかりの私(わたし)は',
        kana: 'しつれんそんぐたくさんきいてないてばかりのわたしは',
        zh: '聽了一堆失戀情歌，只會哭的我已經…',
        beats: 4,
        words: [
          { jp: '失恋ソング', kana: 'しつれんそんぐ', meaningZh: '失戀情歌' },
          { jp: '泣いてばかり', kana: 'ないてばかり', meaningZh: '老是哭' },
        ],
        capsules: [
          { term: '〜て', reading: 'て', level: 'N4', explanation: '動詞て形：聴いて＝聽、泣いて＝哭，把兩個動作並列起來。', grammarId: 'verb-4' },
          { term: '〜ばかり', reading: 'ばかり', level: 'N4', explanation: '「淨是〜、老是〜」：泣いてばかり＝老是哭。' },
        ],
      },
      {
        startTime: 67.2,
        endTime: 76.85,
        jp: 'もう捨(す)てたいから 強(つよ)がらないで素直(すなお)に',
        kana: 'もうすてたいからつよがらないですなおに',
        zh: '因為想丟掉（這段感情），別再逞強了',
        beats: 4,
        words: [
          { jp: '捨てたい', kana: 'すてたい', meaningZh: '想丟掉' },
          { jp: '強がらないで', kana: 'つよがらないで', meaningZh: '別逞強' },
        ],
        capsules: [
          { term: '〜たい', reading: 'たい', level: 'N4', explanation: '動詞ます形去ます＋たい＝想做〜：捨てたい＝想丟掉。' },
          { term: '〜ないで', reading: 'ないで', level: 'N4', explanation: '「不要〜」：強がらないで＝別逞強。', grammarId: 'verb-5' },
        ],
      },
      {
        startTime: 77,
        endTime: 86.65,
        jp: 'なってよ お願(ねが)い あの日(ひ)の私(わたし)',
        kana: 'なってよおねがいあのひのわたし',
        zh: '坦率一點吧，拜託了，那一天的我',
        beats: 4,
        words: [
          { jp: 'なってよ', kana: 'なってよ', meaningZh: '變得坦率吧' },
          { jp: 'お願い', kana: 'おねがい', meaningZh: '拜託、請求' },
        ],
        capsules: [
          { term: '〜になって', reading: 'になって', level: 'N4', explanation: '「變成〜」：素直になって＝變得坦率。' },
          { term: 'お願い', reading: 'おねがい', level: 'N5', explanation: '「拜託、求你了」，歌詞裡是向過去的自己喊話。' },
          { term: '〜の', reading: 'の', level: 'N5', explanation: '名詞連接：あの日の私＝那一天的「我」。' },
        ],
      },
      {
        startTime: 86.8,
        endTime: 99,
        jp: '諦(あきら)めないで 傷付(きずつ)いても どうかその手(て)を離(はな)さないで',
        kana: 'あきらめないできずついてもどうかそのてをはなさないで',
        zh: '不要放棄，即使受了傷，也求你別放開那隻手',
        beats: 4,
        words: [
          { jp: '諦めないで', kana: 'あきらめないで', meaningZh: '不要放棄' },
          { jp: '離さないで', kana: 'はなさないで', meaningZh: '不要放開' },
        ],
        capsules: [
          { term: '〜ないで', reading: 'ないで', level: 'N4', explanation: '「不要〜」：諦めないで＝別放棄、離さないで＝別放開。', grammarId: 'verb-5' },
          { term: '〜ても', reading: 'ても', level: 'N4', explanation: '「即使〜也」：傷付いても＝就算受傷也…。', grammarId: 'contrast-3' },
        ],
      },
    ],
  },
  {
    id: 'akai-sweet-pea',
    title: '赤いスイートピー',
    titleKana: 'あかいすいーとぴー',
    artist: '松田聖子',
    artistKana: 'まつだせいこ',
    era: '1980s',
    year: 1982,
    level: 'N4',
    levelLabel: 'N4',
    style: 'citypop',
    styleLabel: '1980s 昭和經典',
    tempo: 76,
    accent: '#e06a6a',
    description: '松田聖子的昭和經典，松本隆筆下的春日少女心情。旋律緩慢、長音多，適合 N4 練習「〜に乗って」「〜ても」。',
    videoId: 'QSoR24Z7nhI',
    videoTitle: '赤いスイートピー／松田聖子（歌詞入り）',
    channel: '松田聖子',
    segmentLabel: '主歌段（約 0:23 起）',
    lines: [
      {
        startTime: 23.6,
        endTime: 33.75,
        jp: '春色(はるいろ)の汽車(きしゃ)に乗(の)って 海(うみ)に連(つ)れて行(い)ってよ',
        kana: 'はるいろのきしゃにのってうみにつれていってよ',
        zh: '搭上春色的火車，帶我去看海吧',
        beats: 4,
        words: [
          { jp: '春色', kana: 'はるいろ', meaningZh: '春天的顏色' },
          { jp: '海', kana: 'うみ', meaningZh: '大海' },
        ],
        capsules: [
          { term: '〜に乗って', reading: 'にのって', level: 'N5', explanation: '「に」標記搭乘的交通工具：汽車に乗って＝搭上火車。', grammarId: 'particle-3' },
          { term: '〜てよ', reading: 'てよ', level: 'N4', explanation: 'て形＋よ，帶點請求的語氣：連れて行ってよ＝帶我去嘛。', grammarId: 'verb-4' },
        ],
      },
      {
        startTime: 33.9,
        endTime: 43.75,
        jp: '煙草(たばこ)の匂(にお)いのシャツに そっと寄(よ)りそうから',
        kana: 'たばこのにおいのしゃつにそっとよりそうから',
        zh: '我會輕輕靠向那件帶著菸味的襯衫',
        beats: 4,
        words: [
          { jp: '煙草', kana: 'たばこ', meaningZh: '香菸' },
          { jp: '寄りそう', kana: 'よりそう', meaningZh: '靠過去' },
        ],
        capsules: [
          { term: '〜から', reading: 'から', level: 'N5', explanation: '表原因：「寄りそうから」＝因為要靠近你。', grammarId: 'reason-1' },
          { term: 'そっと', reading: 'そっと', level: 'N4', explanation: '「輕輕地、悄悄地」，形容動作放輕。' },
        ],
      },
      {
        startTime: 43.9,
        endTime: 52.15,
        jp: '何故(なぜ) 知(し)り合(あ)った日(ひ)から 半年(はんとし)過(す)ぎても',
        kana: 'なぜしりあったひからはんとしすぎても',
        zh: '為什麼從相識那天起，即使過了半年',
        beats: 4,
        words: [
          { jp: '知り合った', kana: 'しりあった', meaningZh: '相識了' },
          { jp: '半年', kana: 'はんとし', meaningZh: '半年' },
        ],
        capsules: [
          { term: '〜ても', reading: 'ても', level: 'N4', explanation: '「即使〜也」：半年過ぎても＝就算過了半年也…。', grammarId: 'contrast-3' },
          { term: '〜から', reading: 'から', level: 'N5', explanation: '表示起點：知り合った日から＝從相識那天起。' },
        ],
      },
      {
        startTime: 52.3,
        endTime: 58.05,
        jp: 'あなたって手(て)も握(にぎ)らない',
        kana: 'あなたっててもにぎらない',
        zh: '你卻連手也不牽',
        beats: 4,
        words: [
          { jp: 'あなた', kana: 'あなた', meaningZh: '你' },
          { jp: '握らない', kana: 'にぎらない', meaningZh: '不握' },
        ],
        capsules: [
          { term: '〜って', reading: 'って', level: 'N4', explanation: '口語的主題提示，等同「は」：あなたって＝你啊…。', grammarId: 'particle-1' },
        ],
      },
      {
        startTime: 58.2,
        endTime: 65.15,
        jp: 'あなたについて行(ゆ)きたい',
        kana: 'あなたについてゆきたい',
        zh: '我想跟著你走',
        beats: 4,
        words: [
          { jp: 'ついて', kana: 'ついて', meaningZh: '跟隨' },
          { jp: '行きたい', kana: 'ゆきたい', meaningZh: '想去' },
        ],
        capsules: [
          { term: '〜たい', reading: 'たい', level: 'N5', explanation: '表示想做某事：行きたい（ゆきたい）＝想去。', grammarId: 'verb-4' },
        ],
      },
      {
        startTime: 65.3,
        endTime: 73.85,
        jp: 'ほろ苦(にが)いけど素敵(すてき)な人(ひと)だから',
        kana: 'ほろにがいけどすてきなひとだから',
        zh: '雖然有點苦澀，但你是個很棒的人',
        beats: 4,
        words: [
          { jp: '素敵', kana: 'すてき', meaningZh: '很棒、美好' },
          { jp: 'だから', kana: 'だから', meaningZh: '所以、因為' },
        ],
        capsules: [
          { term: '〜から', reading: 'から', level: 'N5', explanation: '表示理由：素敵な人だから＝因為你是個很棒的人。', grammarId: 'reason-1' },
        ],
      },
      {
        startTime: 74,
        endTime: 82,
        jp: '心(こころ)の岸(きし)に咲(さ)いた赤(あか)いスイートピー',
        kana: 'こころのきしにさいたあかいすいーとぴー',
        zh: '開在心岸邊的紅色香豌豆花',
        beats: 4,
        words: [
          { jp: '心', kana: 'こころ', meaningZh: '心' },
          { jp: '咲いた', kana: 'さいた', meaningZh: '開花了' },
        ],
        capsules: [
          { term: '〜に咲いた', reading: 'にさいた', level: 'N5', explanation: '表示開花的位置：岸に咲いた＝開在岸邊。', grammarId: 'particle-3' },
        ],
      },
    ],
  },
  {
    id: 'ito',
    title: '糸',
    titleKana: 'いと',
    artist: '中島みゆき',
    artistKana: 'なかじまみゆき',
    era: '1990s',
    year: 1992,
    level: 'N3',
    levelLabel: 'N3',
    style: 'jpop',
    styleLabel: '1990s 平成名曲',
    tempo: 72,
    accent: '#b08a5a',
    description: '中島みゆき的經典抒情曲，優里 acoustic cover 版本。副歌把人與人的緣分寫成縱線與橫線，適合 N3 練習長句斷句。',
    videoId: 'dsAtiFN8FSE',
    videoTitle: '『糸』acoustic cover. 優里',
    channel: '優里',
    segmentLabel: '副歌段（約 2:46 起）',
    lines: [
      {
        startTime: 166.4,
        endTime: 177.95,
        jp: '縦(たて)の糸(いと)はあなた 横(よこ)の糸(いと)は私(わたし)',
        kana: 'たてのいとはあなたよこのいとはわたし',
        zh: '縱線是你，橫線是我',
        beats: 4,
        words: [
          { jp: '縦', kana: 'たて', meaningZh: '縱向' },
          { jp: '横', kana: 'よこ', meaningZh: '橫向' },
        ],
        capsules: [
          { term: '〜は', reading: 'は', level: 'N5', explanation: '提示主題：縦の糸はあなた＝縱線是你。', grammarId: 'particle-1' },
          { term: '〜の', reading: 'の', level: 'N5', explanation: '名詞連接：縦の糸＝縱向的線。' },
        ],
      },
      {
        startTime: 178.1,
        endTime: 187.65,
        jp: '会(あ)うべき人(ひと)に 出会(であ)えることを',
        kana: 'あうべきひとにであえることを',
        zh: '能遇見註定該遇見的那個人',
        beats: 4,
        words: [
          { jp: '会うべき', kana: 'あうべき', meaningZh: '註定該遇見的' },
          { jp: '出会える', kana: 'であえる', meaningZh: '能遇見' },
        ],
        capsules: [
          { term: '〜べき', reading: 'べき', level: 'N3', explanation: '「應該〜、註定〜」：会うべき人＝註定該遇見的人。' },
          { term: '〜に', reading: 'に', level: 'N5', explanation: '標記相遇的對象：人に出会う＝遇見那個人。', grammarId: 'particle-3' },
        ],
      },
      {
        startTime: 187.8,
        endTime: 195,
        jp: '人(ひと)は幸(しあわ)せと呼(よ)びます',
        kana: 'ひとはしあわせとよびます',
        zh: '人們稱之為幸福',
        beats: 4,
        words: [
          { jp: '幸せ', kana: 'しあわせ', meaningZh: '幸福' },
          { jp: '呼びます', kana: 'よびます', meaningZh: '稱呼' },
        ],
        capsules: [
          { term: '〜と呼びます', reading: 'とよびます', level: 'N4', explanation: '「稱之為〜」：幸せと呼びます＝稱作幸福。' },
          { term: '〜ます', reading: 'ます', level: 'N5', explanation: '丁寧形：呼びます＝稱呼。' },
        ],
      },
    ],
  },
  {
    id: 'dry-flower',
    title: 'ドライフラワー',
    titleKana: 'どらいふらわー',
    artist: '優里',
    artistKana: 'ゆうり',
    era: '2020s',
    year: 2020,
    level: 'N3',
    levelLabel: 'N3',
    style: 'jpop',
    styleLabel: '2020s 令和抒情',
    tempo: 74,
    accent: '#a98bb5',
    description: '優里的失戀抒情曲，acoustic 合唱版本。主歌用日常對話寫出分手後的心情，適合 N3 練習「〜ば」「〜ばかり」。',
    videoId: 'EQPvnhIfy8I',
    videoTitle: '『ドライフラワー』acoustic ver. 優里 × Leina',
    channel: '優里',
    segmentLabel: '主歌段（約 0:15 起）',
    lines: [
      {
        startTime: 15.3,
        endTime: 22.15,
        jp: 'たぶん私(わたし)じゃなくていいね 余裕(よゆう)のない二人(ふたり)だった',
        kana: 'たぶんわたしじゃなくていいねよゆうのないふたりだった',
        zh: '大概不是我也好，我們是沒有餘裕的兩個人',
        beats: 4,
        words: [
          { jp: 'たぶん', kana: 'たぶん', meaningZh: '大概' },
          { jp: '余裕', kana: 'よゆう', meaningZh: '餘裕' },
        ],
        capsules: [
          { term: '〜ば', reading: 'ば', level: 'N4', explanation: '「気付けば」＝回過神來就…，ば表條件。', grammarId: 'condition-2' },
          { term: '〜ばっかり', reading: 'ばっかり', level: 'N4', explanation: '「ばかり」的口語強調形，表示「淨是〜」：喧嘩ばっかり＝老是吵架。' },
        ],
      },
      {
        startTime: 22.3,
        endTime: 32.25,
        jp: '気付(きづ)けば喧嘩(けんか)ばっかりしてさ ごめんね ずっと話(はな)そうと思(おも)ってた',
        kana: 'きづけばけんかばっかりしてさごめんねずっとはなそうとおもってた',
        zh: '回過神來，我們淨是吵架，對不起，我一直想找時間好好談談',
        beats: 4,
        words: [
          { jp: '喧嘩', kana: 'けんか', meaningZh: '吵架' },
          { jp: 'ごめんね', kana: 'ごめんね', meaningZh: '對不起' },
        ],
        capsules: [
          { term: '〜しか〜ない', reading: 'しかない', level: 'N4', explanation: '「只有〜」：二人きりしかいない＝只有我們兩個人。' },
          { term: '〜で', reading: 'で', level: 'N5', explanation: '表示動作進行的場所：部屋で＝在房間裡。', grammarId: 'particle-3' },
        ],
      },
      {
        startTime: 32.4,
        endTime: 42.85,
        jp: 'きっと私(わたし)たち合(あ)わないね 二人(ふたり)きりしかいない部屋(へや)でさ あなたばかり話(はな)していたよね',
        kana: 'きっとわたしたちあわないねふたりきりしかいないへやでさあなたばかりはなしていたよね',
        zh: '我們一定不合適呢，在這只有兩個人的房間裡，你一直只顧著自己說話',
        beats: 4,
        words: [
          { jp: 'あなた', kana: 'あなた', meaningZh: '你' },
          { jp: '話していた', kana: 'はなしていた', meaningZh: '當時一直說著' },
        ],
        capsules: [
          { term: '〜ばかり', reading: 'ばかり', level: 'N4', explanation: '「淨是〜、只顧著〜」：あなたばかり＝只有你在…。' },
          { term: '〜ていた', reading: 'ていた', level: 'N4', explanation: '過去持續的狀態：話していた＝當時一直說著。', grammarId: 'verb-4' },
        ],
      },
      {
        startTime: 43,
        endTime: 56.55,
        jp: 'もしもいつか何処(どこ)かで会(あ)えたら 今日(きょう)の事(こと)を笑(わら)ってくれるかな',
        kana: 'もしもいつかどこかであえたらきょうのことをわらってくれるかな',
        zh: '如果有一天能在某處相遇，你會笑著原諒今天的事嗎',
        beats: 4,
        words: [
          { jp: 'もしも', kana: 'もしも', meaningZh: '如果' },
          { jp: '笑って', kana: 'わらって', meaningZh: '笑著' },
        ],
        capsules: [
          { term: '〜たら', reading: 'たら', level: 'N4', explanation: '假設條件：会えたら＝如果能相遇的話。', grammarId: 'condition-1' },
          { term: '〜けれど', reading: 'けれど', level: 'N4', explanation: '轉折「雖然〜」：話せないけれど＝雖然說不清楚。', grammarId: 'contrast-1' },
        ],
      },
      {
        startTime: 56.7,
        endTime: 64.35,
        jp: '理由(りゆう)もちゃんと話(はな)せないけれど',
        kana: 'りゆうもちゃんとはなせないけれど',
        zh: '雖然我連理由都說不清楚',
        beats: 4,
        words: [
          { jp: '理由', kana: 'りゆう', meaningZh: '理由' },
          { jp: '話せない', kana: 'はなせない', meaningZh: '說不出口' },
        ],
        capsules: [
          { term: '〜けれど', reading: 'けれど', level: 'N4', explanation: '轉折「雖然〜」：話せないけれど＝雖然說不清楚。', grammarId: 'contrast-1' },
        ],
      },
      {
        startTime: 64.5,
        endTime: 71.55,
        jp: 'あなたが眠(ねむ)った後(あと)に泣(な)くのは嫌(いや)',
        kana: 'あなたがねむったあとになくのはいや',
        zh: '我不喜歡在你睡著後才哭',
        beats: 4,
        words: [
          { jp: '眠った', kana: 'ねむった', meaningZh: '睡著了' },
          { jp: '泣く', kana: 'なく', meaningZh: '哭' },
        ],
        capsules: [
          { term: '〜た後に', reading: 'たあとに', level: 'N4', explanation: '「在〜之後」：眠った後に＝睡著之後。' },
          { term: '〜のは', reading: 'のは', level: 'N4', explanation: '把前面的動作名詞化並提示主題：泣くのは嫌＝哭這件事很討厭。', grammarId: 'particle-1' },
        ],
      },
      {
        startTime: 71.7,
        endTime: 82,
        jp: '声(こえ)も顔(かお)も不器用(ぶきよう)なとこも',
        kana: 'こえもかおもぶきようなとこも',
        zh: '你的聲音、臉龐，還有笨拙的地方',
        beats: 4,
        words: [
          { jp: '声', kana: 'こえ', meaningZh: '聲音' },
          { jp: '不器用', kana: 'ぶきよう', meaningZh: '笨拙' },
        ],
        capsules: [
          { term: '〜も〜も', reading: 'もも', level: 'N4', explanation: 'AもBも＝A也好B也好，全部並列。', grammarId: 'extent-1' },
        ],
      },
    ],
  },
  {
    id: 'arigatou',
    title: 'ありがとう',
    titleKana: 'ありがとう',
    artist: 'いきものがかり',
    artistKana: 'いきものがかり',
    era: '2010s',
    year: 2010,
    level: 'N4',
    levelLabel: 'N4',
    style: 'jpop',
    styleLabel: '2010s 抒情神曲',
    tempo: 72,
    accent: '#e3a857',
    description: 'いきものがかり 的國民抒情曲，北谷琉喜 翻唱版本。開頭四句旋律平穩、咬字清楚，適合 N4 練習「〜て」「〜けど」與授受表現。',
    videoId: 'ybJDXzlPC0Y',
    videoTitle: '『ありがとう』（いきものがかり）Covered by 北谷琉喜',
    channel: '北谷琉喜',
    segmentLabel: '開頭段（約 0:01 起）',
    lines: [
      {
        startTime: 1.8,
        endTime: 11.55,
        jp: '「ありがとう」って伝(つた)えたくて あなたを見(み)つめるけど',
        kana: 'ありがとうってつたえたくてあなたをみつめるけど',
        zh: '想傳達一句「謝謝」，所以凝視著你，但是',
        beats: 4,
        words: [
          { jp: '伝えたくて', kana: 'つたえたくて', meaningZh: '想傳達' },
          { jp: '見つめる', kana: 'みつめる', meaningZh: '凝視' },
        ],
        capsules: [
          { term: '〜たくて', reading: 'たくて', level: 'N4', explanation: '「想做〜所以…」：伝えたくて＝想傳達，所以…。' },
          { term: '〜けど', reading: 'けど', level: 'N4', explanation: '「雖然〜但是」：見つめるけど＝雖然凝視著你，但…。', grammarId: 'contrast-1' },
        ],
      },
      {
        startTime: 11.7,
        endTime: 22.2,
        jp: '繋(つな)がれた右手(みぎて)は誰(だれ)よりも優(やさ)しくほら',
        kana: 'つながれたみぎてはだれよりもやさしくほら',
        zh: '被你牽著的右手，比任何人都溫柔',
        beats: 4,
        words: [
          { jp: '右手', kana: 'みぎて', meaningZh: '右手' },
          { jp: '優しく', kana: 'やさしく', meaningZh: '溫柔地' },
        ],
        capsules: [
          { term: '〜れる', reading: 'れる', level: 'N4', explanation: '被動形：繋がれた＝被牽著的。', grammarId: 'voice-4' },
          { term: '〜より', reading: 'より', level: 'N4', explanation: '比較：「誰よりも」＝比任何人都…。' },
        ],
      },
      {
        startTime: 22.35,
        endTime: 32.15,
        jp: 'この声(こえ)を受(う)け止(と)めている',
        kana: 'このこえをうけとめている',
        zh: '看吧，你正接住這個聲音',
        beats: 4,
        words: [
          { jp: '声', kana: 'こえ', meaningZh: '聲音' },
          { jp: '受け止めている', kana: 'うけとめている', meaningZh: '正接住' },
        ],
        capsules: [
          { term: '〜を', reading: 'を', level: 'N5', explanation: '標記動作的對象：この声を＝把這個聲音。' },
          { term: '〜ている', reading: 'ている', level: 'N4', explanation: '表示動作正在持續：受け止めている＝正接住。', grammarId: 'verb-4' },
        ],
      },
      {
        startTime: 32.3,
        endTime: 42,
        jp: '眩(まぶ)しい朝(あさ)に苦笑(にがわら)いしてさ あなたが窓(まど)を開(あ)ける',
        kana: 'まぶしいあさににがわらいしてさあなたがまどをあける',
        zh: '在耀眼的早晨苦笑了一下，你打開了窗戶',
        beats: 4,
        words: [
          { jp: '眩しい', kana: 'まぶしい', meaningZh: '耀眼的' },
          { jp: '窓', kana: 'まど', meaningZh: '窗戶' },
        ],
        capsules: [
          { term: '〜に', reading: 'に', level: 'N5', explanation: '表示時間點：朝に＝在早晨。', grammarId: 'particle-3' },
          { term: '〜てさ', reading: 'てさ', level: 'N4', explanation: 'て形＋さ，口語地連接動作：苦笑いしてさ＝苦笑了一下，然後…。', grammarId: 'verb-4' },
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
 * 只有緊接在漢字後面的括號才會被視為讀音；其他括號內容一律丟棄，
 * 避免出現「漢字＋假名」重複並排的錯誤（例如 flavor(フレーバー)）。
 */
export function parseFurigana(source: string): FuriganaSegment[] {
  const segments: FuriganaSegment[] = [];
  // 中間的純文字分支必須停在「漢字＋括號」之前，否則「の流(なが)」的流會被吞掉、讀音遺失
  const pattern = /([\u4e00-\u9fff々]+)\(([^)]+)\)|((?:(?![\u4e00-\u9fff々]+\()[^()])+)|\([^)]*\)/g;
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
