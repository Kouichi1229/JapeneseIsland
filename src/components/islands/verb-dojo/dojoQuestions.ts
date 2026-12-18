import verbKarutaData, { type VerbKarutaEntry } from '../../../data/verbKarutaData';

export type DojoMode = 'sound' | 'all';
export type DojoFormKey = 'te' | 'ta' | 'nai' | 'polite' | 'potential' | 'volitional';

export interface DojoQuestion {
  id: string;
  entry: VerbKarutaEntry;
  formKey: DojoFormKey;
  formLabel: string;
  answer: string;
  correctSuffix: string;
  options: string[];
  tip: string;
}

interface FormMeta {
  label: string;
  pool: string[];
}

const FORM_META: Record<DojoFormKey, FormMeta> = {
  te: {
    label: 'て形',
    pool: ['て', 'って', 'んで', 'いて', 'いで', 'して'],
  },
  ta: {
    label: 'た形',
    pool: ['た', 'った', 'んだ', 'いた', 'いだ', 'した'],
  },
  nai: {
    label: 'ない形',
    pool: ['ない', 'わない', 'かない', 'がない', 'さない', 'たない', 'なない', 'ばない', 'まない', 'らない'],
  },
  polite: {
    label: 'ます形',
    pool: ['ます', 'います', 'きます', 'ぎます', 'します', 'ちます', 'にます', 'びます', 'みます', 'ります'],
  },
  potential: {
    label: '可能形',
    pool: ['る', 'える', 'ける', 'げる', 'せる', 'てる', 'ねる', 'べる', 'める', 'れる', 'られる', 'できる'],
  },
  volitional: {
    label: '意向形',
    pool: ['う', 'おう', 'こう', 'ごう', 'そう', 'とう', 'のう', 'ぼう', 'もう', 'ろう', 'よう'],
  },
};

export const DOJO_MODE_FORMS: Record<DojoMode, DojoFormKey[]> = {
  sound: ['te', 'ta'],
  all: ['nai', 'polite', 'potential', 'volitional'],
};

export const DOJO_MODE_LABELS: Record<DojoMode, string> = {
  sound: '① て形／た形音變專練',
  all: '② 全活用綜合變形（ない・ます・可能・意向）',
};

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

/** 拼接字尾時使用的語幹：サ變去掉「する」、カ變去掉「来る」、其餘去掉最後一音。 */
function stemFor(entry: VerbKarutaEntry): string {
  if (entry.group === 'suru') return entry.dictionary.slice(0, -2);
  if (entry.group === 'kuru') return entry.dictionary.slice(0, -2);
  return entry.dictionary.slice(0, -1);
}

function suffixOf(entry: VerbKarutaEntry, answer: string): string {
  const stem = stemFor(entry);
  return answer.startsWith(stem) ? answer.slice(stem.length) : answer;
}

function tipFor(entry: VerbKarutaEntry, formKey: DojoFormKey): string {
  const answer = entry.forms[formKey];
  if (entry.group === 'suru') {
    return `💡 不規則（サ變）：${entry.dictionary} → ${answer}`;
  }
  if (entry.group === 'kuru') {
    return `💡 不規則（カ變）：${entry.dictionary} → ${answer}`;
  }

  const last = entry.dictionary.slice(-1);
  if (entry.group === 'ichidan') {
    const tips: Record<DojoFormKey, string> = {
      te: '一段動詞：去掉る＋て',
      ta: '一段動詞：去掉る＋た',
      nai: '一段動詞：去掉る＋ない',
      polite: '一段動詞：去掉る＋ます',
      potential: '一段動詞：去掉る＋られる',
      volitional: '一段動詞：去掉る＋よう',
    };
    return `💡 ${tips[formKey]}`;
  }

  if (formKey === 'te') {
    if (['う', 'つ', 'る'].includes(last)) return '💡 う・つ・る 促音變 → って';
    if (['む', 'ぶ', 'ぬ'].includes(last)) return '💡 む・ぶ・ぬ 鼻音變 → んで';
    if (last === 'く') return '💡 く イ音便 → いて（行く例外：行って）';
    if (last === 'ぐ') return '💡 ぐ イ音便 → いで';
    if (last === 'す') return '💡 す → して';
  }
  if (formKey === 'ta') {
    if (['う', 'つ', 'る'].includes(last)) return '💡 う・つ・る 促音變 → った';
    if (['む', 'ぶ', 'ぬ'].includes(last)) return '💡 む・ぶ・ぬ 鼻音變 → んだ';
    if (last === 'く') return '💡 く イ音便 → いた（行く例外：行った）';
    if (last === 'ぐ') return '💡 ぐ イ音便 → いだ';
    if (last === 'す') return '💡 す → した';
  }
  if (formKey === 'nai') {
    return last === 'う'
      ? '💡 五段：う → わ＋ない（買う→買わない）'
      : '💡 五段：う段 → あ段＋ない';
  }
  if (formKey === 'polite') return '💡 五段：う段 → い段＋ます';
  if (formKey === 'potential') return '💡 五段：う段 → え段＋る';
  return '💡 五段：う段 → お段＋う';
}

export function buildDojoQuestion(mode: DojoMode, excludeDictionary?: string): DojoQuestion {
  const formKeys = DOJO_MODE_FORMS[mode];
  const formKey = formKeys[Math.floor(Math.random() * formKeys.length)];
  const source = verbKarutaData.filter((entry) => Boolean(entry.forms[formKey]));
  const pool = excludeDictionary
    ? source.filter((entry) => entry.dictionary !== excludeDictionary)
    : source;
  const candidates = pool.length > 0 ? pool : source;
  const entry = candidates[Math.floor(Math.random() * candidates.length)];
  const answer = entry.forms[formKey];
  const correctSuffix = suffixOf(entry, answer);
  const wrongPool = [...new Set([...FORM_META[formKey].pool, correctSuffix])]
    .filter((suffix) => suffix !== correctSuffix);
  const options = shuffle([correctSuffix, ...shuffle(wrongPool).slice(0, 3)])
    .map((suffix) => `+${suffix}`);

  return {
    id: `${entry.id}-${formKey}-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
    entry,
    formKey,
    formLabel: FORM_META[formKey].label,
    answer,
    correctSuffix: `+${correctSuffix}`,
    options,
    tip: tipFor(entry, formKey),
  };
}
