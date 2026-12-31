/**
 * 村長進階挑戰 9 題的「日文語序重組積木」題庫（純資料）。
 *
 * 每一題把該題正確解答句切成 4～6 塊和風語塊，`tiles` 的陣列順序就是正解語序；
 * 拼接後必須逐字等於該題 `kind: 'correct'` 選項的 `labelJa`（守門測試會核對）。
 * `highlight` 是拼對後要打亮的進階假設句型接續，`hintZh／hintEn` 是拼錯時的接續規則提示。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */

export interface ShirakawaScramble {
  /** 對應 `ShirakawaQuestion.id`。 */
  questionId: string;
  /** 正解語序的語塊；進場時由引擎打散。 */
  tiles: string[];
  /** 拼對後高亮標出的進階假設句型（語塊內含這些字串就亮抹茶綠）。 */
  highlight: string[];
  /** 拼錯時提示的接續規則。 */
  hintZh: string;
  hintEn: string;
  /** 完整詳解卡的「語氣與使用情境」解析。 */
  usageZh: string;
  usageEn: string;
}

/** 村長挑戰 1〜9 題的語序積木。 */
export const SHIRAKAWA_CHIEF_SCRAMBLES: readonly ShirakawaScramble[] = [
  {
    questionId: 'shirakawa-chief-1',
    tiles: ['準備が', 'できない', 'ことには、', '始められません。'],
    highlight: ['ことには'],
    hintZh: '「〜ないことには」要接在動詞ない形後面：先說「できない」，再接「ことには」。',
    hintEn: '〜ないことには attaches to the nai-form: say 「できない」 first, then 「ことには」.',
    usageZh: '用在「不先做到 A，B 就免談」的場合，語氣像村長在交代前置條件。',
    usageEn: 'Used when B cannot happen without A first — the chief laying out a precondition.',
  },
  {
    questionId: 'shirakawa-chief-2',
    tiles: ['客人のため', 'とあれば、', '夜中でも', '起きます。'],
    highlight: ['とあれば'],
    hintZh: '「〜とあれば」要接在名詞後面：「客人のため」＋「とあれば」。',
    hintEn: '〜とあれば follows a noun: 「客人のため」 + 「とあれば」.',
    usageZh: '帶鄭重、義不容辭的語氣：只要是這種特別的事，再辛苦也願意。',
    usageEn: 'A solemn, duty-bound tone: for a special occasion like this, no effort is too much.',
  },
  {
    questionId: 'shirakawa-chief-3',
    tiles: ['どんな', '困難で', 'あれ、', '諦めません。'],
    highlight: ['であれ'],
    hintZh: '「〜であれ」接在名詞後面，所以「困難で」要和「あれ、」黏在一起放在前面。',
    hintEn: '〜であれ follows a noun, so 「困難で」 must stay glued to 「あれ、」 near the front.',
    usageZh: '書面鄭重的「無論哪一種 A 都一樣」，常出現在決心宣言。',
    usageEn: 'A formal written “whatever A may be”, common in declarations of resolve.',
  },
  {
    questionId: 'shirakawa-chief-4',
    tiles: ['完璧で', 'ないまでも、', '努力は', '続けます。'],
    highlight: ['ないまでも'],
    hintZh: '「〜ないまでも」接在ない形後面：「完璧で」＋「ないまでも」。',
    hintEn: '〜ないまでも attaches to the nai-form: 「完璧で」 + 「ないまでも」.',
    usageZh: '先退一步承認「不到 A 的程度」，再強調至少做到 B。',
    usageEn: 'Concede that A is out of reach, then stress that at least B will still be done.',
  },
  {
    questionId: 'shirakawa-chief-5',
    tiles: ['結果', 'いかんで、', '進路を', '決めます。'],
    highlight: ['いかんで'],
    hintZh: '「〜いかんで」接在名詞後面：「結果」＋「いかんで」。',
    hintEn: '〜いかんで follows a noun: 「結果」 + 「いかんで」.',
    usageZh: '書面語的「視 A 的結果而定」，後面接還沒發生的判斷。',
    usageEn: 'Written “depending on how A turns out”, followed by a decision not yet made.',
  },
  {
    questionId: 'shirakawa-chief-6',
    tiles: ['秘密を', '漏らそう', 'ものなら、', '大変なことに', 'なります。'],
    highlight: ['ものなら'],
    hintZh: '意志形後面要接「ものなら」喔！先「漏らそう」，再「ものなら」。',
    hintEn: 'The volitional form takes ものなら: 「漏らそう」 first, then 「ものなら」.',
    usageZh: '警告語氣：只要真的做了 A，後果會嚴重到難以收拾。',
    usageEn: 'A warning: if A ever happens, the consequences are severe and hard to undo.',
  },
  {
    questionId: 'shirakawa-chief-7',
    tiles: ['反対され', 'ようが', 'されまいが、', '決心は', '変わりません。'],
    highlight: ['ようが', 'まいが'],
    hintZh: '「〜ようが〜まいが」是一整組：「ようが」後面一定要接「されまいが、」。',
    hintEn: '〜ようが〜まいが is one pair: 「ようが」 must be followed by 「されまいが、」.',
    usageZh: '把 A 與「不 A」並列，表示決心不受任何一方影響。',
    usageEn: 'Sets A against “not A” to show a resolve that neither side can shake.',
  },
  {
    questionId: 'shirakawa-chief-8',
    tiles: ['子供', 'といえども、', '約束は', '守るべきです。'],
    highlight: ['といえども'],
    hintZh: '「〜といえども」接在名詞後面：「子供」＋「といえども」。',
    hintEn: '〜といえども follows a noun: 「子供」 + 「といえども」.',
    usageZh: '書面逆接：連 A 這種身分也不例外，後面常接「應該……」。',
    usageEn: 'A formal concessive: even an A is no exception, often followed by “should…”.',
  },
  {
    questionId: 'shirakawa-chief-9',
    tiles: ['一度', 'ならいざ知らず、', '何度も', '失敗は', '許されません。'],
    highlight: ['ならいざ知らず'],
    hintZh: '「〜ならいざ知らず」接在名詞後面：「一度」＋「ならいざ知らず」。',
    hintEn: '〜ならいざ知らず follows a noun: 「一度」 + 「ならいざ知らず」.',
    usageZh: '最高級對比：A 的情況姑且算了，但 B 絕對不行。',
    usageEn: 'The strongest contrast: A might be forgivable, but B is out of the question.',
  },
];

const SCRAMBLE_BY_QUESTION = new Map(
  SHIRAKAWA_CHIEF_SCRAMBLES.map((entry) => [entry.questionId, entry]),
);

export function shirakawaScramble(questionId: string): ShirakawaScramble | undefined {
  return SCRAMBLE_BY_QUESTION.get(questionId);
}

/** 積木的正解語序字串（測試用來核對與解答句逐字相同）。 */
export function shirakawaScrambleAnswerJa(scramble: ShirakawaScramble): string {
  return scramble.tiles.join('');
}
