import verbKarutaData, { type VerbKarutaEntry } from './verbKarutaData';

export type KarutaDifficulty = 'beginner' | 'advanced';
export type KarutaFormKey =
  | 'polite'
  | 'te'
  | 'nai'
  | 'ta'
  | 'potential'
  | 'volitional'
  | 'imperative'
  | 'causative'
  | 'passive'
  | 'causativePassive'
  | 'zaru'
  | 'mai';

export interface KarutaFormMeta {
  key: KarutaFormKey;
  label: string;
  short: string;
  instructionZh: string;
  promptJa: string;
  formula: string;
}

export interface KarutaRound {
  id: string;
  entry: VerbKarutaEntry;
  form: KarutaFormMeta;
  answer: string;
  cards: string[];
}

const FORMS: Record<KarutaFormKey, Omit<KarutaFormMeta, 'key'>> = {
  polite: {
    label: 'ます形（禮貌形）',
    short: 'ます形',
    instructionZh: '【禮貌形（ます形）：向店員、長輩客氣回應】',
    promptJa: '{verb}——お客さまに、ていねいに伝えると？',
    formula: '五段：語尾 u 段 → i 段＋ます；一段：去る＋ます；する→します',
  },
  te: {
    label: 'て形（普通形）',
    short: 'て形',
    instructionZh: '【普通形（て形）：對朋友說明動作先後或請求】',
    promptJa: '{verb}——友だちに、動作の続きを伝えると？',
    formula: '五段音便：く→いて／ぐ→いで／う・つ・る→って／む・ぶ・ぬ→んで／す→して',
  },
  nai: {
    label: 'ない形（普通形）',
    short: 'ない形',
    instructionZh: '【普通形（ない形）：口語婉拒、否定】',
    promptJa: '{verb}——やんわり断ると？',
    formula: '五段：語尾 u 段 → a 段＋ない；一段：去る＋ない；来る→来ない',
  },
  ta: {
    label: 'た形（普通形）',
    short: 'た形',
    instructionZh: '【普通形（た形）：描述已發生的事】',
    promptJa: '{verb}——きのうの出来事として話すと？',
    formula: '五段音便：く→いた／ぐ→いだ／う・つ・る→った／む・ぶ・ぬ→んだ／す→した',
  },
  potential: {
    label: '可能形',
    short: '可能形',
    instructionZh: '【可能形：表達「能夠…」】',
    promptJa: '{verb}——「できる」と言いたいときは？',
    formula: '五段：語尾 u 段 → e 段＋る；一段：去る＋られる；する→できる',
  },
  volitional: {
    label: '意向形',
    short: '意向形',
    instructionZh: '【意向形：表達「一起…吧／我要…」】',
    promptJa: '{verb}——「〜しよう」と誘うときは？',
    formula: '五段：語尾 u 段 → o 段＋う；一段：去る＋よう；する→しよう',
  },
  imperative: {
    label: '命令形',
    short: '命令形',
    instructionZh: '【命令形：上司或教練的強烈命令】',
    promptJa: '{verb}——部下に強く命じるときは？',
    formula: '五段：語尾 u 段 → e 段；一段：去る＋ろ；する→しろ／来る→来い',
  },
  causative: {
    label: '使役形',
    short: '使役形',
    instructionZh: '【使役形：讓／叫某人做…】',
    promptJa: '{verb}——相手に「〜させる」ときは？',
    formula: '五段：語尾 u 段 → a 段＋せる；一段：去る＋させる；する→させる',
  },
  passive: {
    label: '被動形',
    short: '被動形',
    instructionZh: '【被動形：被某人…】',
    promptJa: '{verb}——「〜される」と言うときは？',
    formula: '五段：語尾 u 段 → a 段＋れる；一段：去る＋られる；する→される',
  },
  causativePassive: {
    label: '使役被動形',
    short: '使役被動',
    instructionZh: '【使役被動形：被迫做…】',
    promptJa: '{verb}——「いやでも〜させられる」と言うときは？',
    formula: '五段：a 段＋せられる；一段：去る＋させられる；する→させられる',
  },
  zaru: {
    label: '〜ざるを得ない',
    short: 'ざるを得ない',
    instructionZh: '【〜ざるを得ない：無奈不得不…】',
    promptJa: '{verb}——「どうしても〜しなければならない」ときは？',
    formula: 'ない形語幹＋ざるを得ない（する→せざるを得ない）',
  },
  mai: {
    label: '〜まい',
    short: 'まい',
    instructionZh: '【〜まい：強烈否定「絕不／不會…」】',
    promptJa: '{verb}——「絶対に〜しない」と強く言うときは？',
    formula: '五段：辞書形＋まい；一段：去る＋まい；する→するまい',
  },
};

export const KARUTA_FORMS: Record<KarutaFormKey, KarutaFormMeta> = Object.fromEntries(
  (Object.keys(FORMS) as KarutaFormKey[]).map((key) => [key, { key, ...FORMS[key] }]),
) as Record<KarutaFormKey, KarutaFormMeta>;

export const BEGINNER_FORM_KEYS: KarutaFormKey[] = ['polite', 'te', 'nai', 'ta', 'potential'];
export const ADVANCED_FORM_KEYS: KarutaFormKey[] = ['volitional', 'imperative', 'causative', 'passive', 'causativePassive', 'zaru', 'mai'];

export const KARUTA_SPEEDS: Record<KarutaDifficulty, number> = { beginner: 6.5, advanced: 4.5 };

const GODAN_ROWS = {
  a: 'わかがさたなばまら',
  i: 'いきぎしちにびみり',
  u: 'うくぐすつぬぶむる',
  e: 'えけげせてねべめれ',
  o: 'おこごそとのぼもろ',
} as const;

function rowKana(kana: string, row: keyof typeof GODAN_ROWS) {
  const index = GODAN_ROWS.u.indexOf(kana);
  return index >= 0 ? GODAN_ROWS[row][index] : kana;
}

function suruStem(dictionary: string) {
  return dictionary === 'する' ? '' : dictionary.slice(0, -2);
}

function allForms(entry: VerbKarutaEntry): Record<KarutaFormKey, string> {
  const { dictionary, forms } = entry;
  if (entry.group === 'kuru') {
    return {
      ...forms,
      imperative: '来い',
      causativePassive: '来させられる',
      zaru: '来ざるを得ない',
      mai: '来るまい',
    };
  }
  if (entry.group === 'suru') {
    const stem = suruStem(dictionary);
    return {
      ...forms,
      imperative: `${stem}しろ`,
      causativePassive: `${stem}させられる`,
      zaru: `${stem}せざるを得ない`,
      mai: `${stem}するまい`,
    };
  }
  if (entry.group === 'ichidan') {
    const stem = dictionary.slice(0, -1);
    return {
      ...forms,
      imperative: `${stem}ろ`,
      causativePassive: `${stem}させられる`,
      zaru: `${stem}ざるを得ない`,
      mai: `${stem}まい`,
    };
  }
  const stem = dictionary.slice(0, -1);
  const last = dictionary.slice(-1);
  return {
    ...forms,
    imperative: `${stem}${rowKana(last, 'e')}`,
    causativePassive: `${stem}${rowKana(last, 'a')}せられる`,
    zaru: `${stem}${rowKana(last, 'a')}ざるを得ない`,
    mai: `${dictionary}まい`,
  };
}

function malformedForms(entry: VerbKarutaEntry) {
  const { dictionary } = entry;
  if (entry.group === 'kuru') return ['きない', 'くるない', 'こる', 'きる', 'こさせる'];
  if (entry.group === 'suru') {
    const stem = suruStem(dictionary);
    return [`${stem}しらない`, `${stem}するない`, `${stem}せない`, `${stem}しろう`, `${stem}されるない`];
  }
  if (entry.group === 'ichidan') {
    const stem = dictionary.slice(0, -1);
    return [`${stem}らない`, `${stem}りて`, `${dictionary}て`, `${stem}らなかった`, `${stem}れます`];
  }
  const stem = dictionary.slice(0, -1);
  const last = dictionary.slice(-1);
  return [
    `${stem}${rowKana(last, 'i')}て`,
    `${dictionary}て`,
    `${stem}${rowKana(last, 'a')}た`,
    `${stem}${rowKana(last, 'i')}ない`,
    `${stem}${rowKana(last, 'e')}ます`,
    `${stem}${rowKana(last, 'o')}る`,
  ];
}

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

export function buildKarutaRound(entry: VerbKarutaEntry, formKey: KarutaFormKey, id: string): KarutaRound {
  const forms = allForms(entry);
  const form = KARUTA_FORMS[formKey];
  const answer = forms[formKey];
  const pool = [
    ...shuffle(malformedForms(entry)),
    ...shuffle(Object.entries(forms)
      .filter(([key, value]) => key !== formKey && Boolean(value) && value !== answer)
      .map(([, value]) => value)),
  ];
  const cards = [answer, ...new Set(pool.filter((value) => value !== answer))].slice(0, 6);
  return { id, entry, form, answer, cards: shuffle(cards) };
}

export function buildKarutaRounds(difficulty: KarutaDifficulty, count = 10, source: VerbKarutaEntry[] = verbKarutaData): KarutaRound[] {
  const keys = difficulty === 'beginner' ? BEGINNER_FORM_KEYS : ADVANCED_FORM_KEYS;
  const entries = shuffle(source).slice(0, count);
  return entries.map((entry, index) => {
    const formKey = keys[Math.floor(Math.random() * keys.length)];
    return buildKarutaRound(entry, formKey, `${entry.id}-${formKey}-${index}`);
  });
}

export function buildRevengeRounds(rounds: KarutaRound[]): KarutaRound[] {
  return rounds.map((round, index) => ({ ...round, id: `${round.id}-revenge-${index}` }));
}

export function formatPromptJa(round: KarutaRound) {
  return round.form.promptJa.replace('{verb}', round.entry.dictionary);
}
