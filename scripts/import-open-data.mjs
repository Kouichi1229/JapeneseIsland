#!/usr/bin/env node
/**
 * 將 materials/open-data/ 內的開源日語資料轉換成本專案的 TypeScript 資料。
 *
 * 資料來源（原始檔不進版本控制，materials/ 已被 .gitignore 排除）：
 *   1. jkindrix/japanese-language-data — data/grammar/conjugations.json（CC BY-SA 4.0）
 *                                      — data/enrichment/pitch-accent.json（CC BY-SA 4.0，原始資料 Kanjium）
 *   2. evanclan/OpenJLPT             — data/json/{vocab,kanji,grammar}/*.json（CC BY-SA 4.0）
 *   3. AnchorI/jlpt-kanji-dictionary — jlpt-kanji.json（MIT License）
 *
 * 產出：
 *   - src/data/verbKaruta/entries-n5〜n1.ts     （依 JLPT 級別分檔的高頻動詞活用結構）
 *   - src/data/verbKaruta/examplePhrases.ts     （歌牌例句片語）
 *   - src/data/kanaKanjiReadings.ts             （五十音字源漢字的音讀・訓讀）
 *   - src/data/quizzes/n1-challenge-island.ts   （open-data 區塊 50 題）
 *   - src/data/grammars/openjlpt/n5〜n1.ts      （OpenJLPT 全表文法點，依級別分檔）
 *   - src/data/pitchAccent.ts                   （卡啦OK歌詞與動詞歌牌實際使用詞條的高低音）
 *
 * OpenJLPT 文法點的中文釋義表放在 scripts/open-data/openjlpt-grammar-zh/，
 * 逐點人工整理；缺少任一筆就中止，避免產出全英文介面。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'materials', 'open-data');
const SRC_DIR = path.join(ROOT, 'src', 'data');

function readJson(relativePath) {
  const file = path.join(DATA_DIR, relativePath);
  if (!fs.existsSync(file)) {
    throw new Error(`找不到開源資料檔：${file}\n請先將資料下載到 materials/open-data/。`);
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function readLines(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/* ------------------------------------------------------------------ *
 * 共用索引
 * ------------------------------------------------------------------ */

const conjugationEntries = readJson('japanese-language-data/conjugations.json').entries;

const verbIndex = new Map();
for (const entry of conjugationEntries) {
  if (!entry.class.startsWith('v')) continue;
  verbIndex.set(entry.dictionary_form, entry);
  if (entry.reading === 'する') verbIndex.set('する', entry);
}

const vocabIndex = new Map();
for (const level of ['n5', 'n4', 'n3', 'n2', 'n1']) {
  for (const entry of readJson(`OpenJLPT/vocab-${level}.json`)) {
    if (!vocabIndex.has(entry.word)) vocabIndex.set(entry.word, { reading: entry.reading, level: entry.level.toUpperCase() });
  }
}

const kanjiReadings = new Map();
for (const level of ['n5', 'n4', 'n3', 'n2', 'n1']) {
  for (const entry of readJson(`OpenJLPT/kanji-${level}.json`)) {
    kanjiReadings.set(entry.character, {
      on: entry.onyomi ?? [],
      kun: entry.kunyomi ?? [],
      level: entry.level.toUpperCase(),
    });
  }
}

const kanjiDictionary = new Map();
for (const entry of readJson('jlpt-kanji-dictionary/jlpt-kanji.json')) {
  kanjiDictionary.set(entry.kanji, { jlpt: entry.jlpt, strokes: entry.strokes, description: entry.description });
}

function levelOfWord(word, reading) {
  const byWord = vocabIndex.get(word);
  if (byWord) return byWord.level;
  if (reading) {
    for (const value of vocabIndex.values()) {
      if (value.reading === reading) return value.level;
    }
  }
  return 'N3';
}

/* ------------------------------------------------------------------ *
 * 1. 動詞歌牌資料
 * ------------------------------------------------------------------ */

const SURU_SUFFIX = { polite: 'します', te: 'して', ta: 'した', nai: 'しない', potential: 'できる', volitional: 'しよう', causative: 'させる', passive: 'される' };

const GROUP_LABEL = {
  'v5k': { group: 'godan', label: '五段動詞（カ行・イ音便）', hint: '語尾「く」→ て形「いて」、た形「いた」' },
  'v5g': { group: 'godan', label: '五段動詞（ガ行・イ音便濁音）', hint: '語尾「ぐ」→ て形「いで」、た形「いだ」' },
  'v5s': { group: 'godan', label: '五段動詞（サ行）', hint: '語尾「す」→ て形「して」、た形「した」' },
  'v5t': { group: 'godan', label: '五段動詞（タ行・促音便）', hint: '語尾「つ」→ て形「って」、た形「った」' },
  'v5n': { group: 'godan', label: '五段動詞（ナ行・撥音便）', hint: '語尾「ぬ」→ て形「んで」、た形「んだ」' },
  'v5b': { group: 'godan', label: '五段動詞（バ行・撥音便）', hint: '語尾「ぶ」→ て形「んで」、た形「んだ」' },
  'v5m': { group: 'godan', label: '五段動詞（マ行・撥音便）', hint: '語尾「む」→ て形「んで」、た形「んだ」' },
  'v5r': { group: 'godan', label: '五段動詞（ラ行・促音便）', hint: '語尾「る」→ て形「って」、た形「った」' },
  'v5u': { group: 'godan', label: '五段動詞（ワ行・促音便）', hint: '語尾「う」→ て形「って」、た形「った」' },
  'v5k-s': { group: 'godan-special', label: '五段動詞（特殊イ音便・行く）', hint: '行く 的て形是特例「行って」，不是「行いて」' },
  'v1': { group: 'ichidan', label: '一段動詞', hint: '去掉語尾「る」＋ます／て／た／ない' },
  'vk': { group: 'kuru', label: 'カ變動詞（来る）', hint: '来る → 来ます／来て／来た／来ない（讀音 き・く・こ）' },
  'vs-i': { group: 'suru', label: 'サ變動詞（する）', hint: 'する → します／して／した／しない；可能形是「できる」' },
};

const SPECIAL_GODAN = new Set([
  '帰る', '走る', '切る', '知る', '入る', '減る', '滑る', '蹴る', '握る', '参る',
  '限る', '散る', '照る', '湿る', '蘇る', '捻る', '要る', '焦る', '練る', '混じる',
]);

const IRREGULAR_FORMS = {
  'する': {
    group: 'suru',
    groupLabel: 'サ變動詞（する）',
    forms: { dictionary: 'する', polite: 'します', te: 'して', ta: 'した', nai: 'しない', potential: 'できる', volitional: 'しよう', causative: 'させる', passive: 'される' },
    mnemonic: 'サ變：する → します／して／した／しない；可能形是特例「できる」',
  },
  '来る': {
    group: 'kuru',
    groupLabel: 'カ變動詞（来る）',
    forms: { dictionary: '来る', polite: '来ます', te: '来て', ta: '来た', nai: '来ない', potential: '来られる', volitional: '来よう', causative: '来させる', passive: '来られる' },
    mnemonic: 'カ變：来る 的讀音隨形變化（きます・きて・きた・こない・こよう）',
  },
};

function buildVerbEntry(item, order) {
  const { verb, meaningZh, scenarioZh } = item;

  const irregular = IRREGULAR_FORMS[verb];
  if (irregular) {
    const { dictionary, ...forms } = irregular.forms;
    return {
      id: `verb-${String(order).padStart(3, '0')}`,
      dictionary,
      reading: verb === 'する' ? 'する' : 'くる',
      group: irregular.group,
      groupLabel: irregular.groupLabel,
      meaningZh,
      scenarioZh,
      forms: {
        polite: forms.polite,
        te: forms.te,
        ta: forms.ta,
        nai: forms.nai,
        potential: forms.potential,
        volitional: forms.volitional,
        causative: forms.causative,
        passive: forms.passive,
      },
      mnemonic: irregular.mnemonic,
      jlptLevel: levelOfWord(verb, verb === 'する' ? 'する' : 'くる'),
    };
  }

  if (verb.endsWith('する')) {
    const stem = verb.slice(0, -2);
    return {
      id: `verb-${String(order).padStart(3, '0')}`,
      dictionary: verb,
      reading: `${stem}する`,
      group: 'suru',
      groupLabel: 'サ變動詞（する複合動詞）',
      meaningZh,
      scenarioZh,
      forms: {
        polite: stem + SURU_SUFFIX.polite,
        te: stem + SURU_SUFFIX.te,
        ta: stem + SURU_SUFFIX.ta,
        nai: stem + SURU_SUFFIX.nai,
        potential: stem + SURU_SUFFIX.potential,
        volitional: stem + SURU_SUFFIX.volitional,
        causative: stem + SURU_SUFFIX.causative,
        passive: stem + SURU_SUFFIX.passive,
      },
      mnemonic: `サ變複合動詞：名詞「${stem}」＋する；て形「${stem}して」、可能形「${stem}できる」`,
      jlptLevel: levelOfWord(verb, `${stem}する`),
    };
  }

  const source = verbIndex.get(verb);
  if (!source) throw new Error(`conjugations.json 找不到動詞「${verb}」`);
  const display = source.display_forms ?? source.forms;
  const info = GROUP_LABEL[source.class];
  if (!info) throw new Error(`未定義的動詞分類：${verb} (${source.class})`);
  const isSpecialGodan = SPECIAL_GODAN.has(verb) && source.class === 'v5r';
  const label = isSpecialGodan ? '五段動詞（特殊五段：る結尾但屬五段）' : info.label;
  const pick = (key) => display[key];

  return {
    id: `verb-${String(order).padStart(3, '0')}`,
    dictionary: display.dictionary,
    reading: source.reading,
    group: isSpecialGodan ? 'godan-special' : info.group,
    groupLabel: label,
    meaningZh,
    scenarioZh,
    forms: {
      polite: pick('polite_nonpast'),
      te: pick('te_form'),
      ta: pick('ta_form'),
      nai: pick('nai_form'),
      potential: pick('potential'),
      volitional: pick('volitional'),
      causative: pick('causative'),
      passive: pick('passive'),
    },
    mnemonic: `${info.hint}；て形「${pick('te_form')}」、た形「${pick('ta_form')}」、ない形「${pick('nai_form')}」`,
    jlptLevel: levelOfWord(verb, source.reading),
  };
}

const VERB_LINES = readLines('scripts/open-data/verb-curriculum.txt').map((line) => {
  const [verb, meaningZh, scenarioZh, phrase] = line.split('|');
  if (!verb || !meaningZh || !scenarioZh || !phrase) throw new Error(`動詞資料格式錯誤（需 4 欄）：${line}`);
  return { verb, meaningZh, scenarioZh, phrase };
});

const seenVerbs = new Set();
const verbEntries = VERB_LINES.map((item, index) => {
  if (seenVerbs.has(item.verb)) throw new Error(`動詞清單重複：${item.verb}`);
  seenVerbs.add(item.verb);
  return buildVerbEntry(item, index + 1);
});
if (verbEntries.length < 500) throw new Error(`動詞資料僅 ${verbEntries.length} 組，未達 500 組門檻`);

const VERB_DIR = path.join(SRC_DIR, 'verbKaruta');
fs.mkdirSync(VERB_DIR, { recursive: true });

const VERB_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];
const VERB_EXPORTS = {
  N5: 'verbKarutaEntriesN5',
  N4: 'verbKarutaEntriesN4',
  N3: 'verbKarutaEntriesN3',
  N2: 'verbKarutaEntriesN2',
  N1: 'verbKarutaEntriesN1',
};

const verbLevelCounts = {};
for (const level of VERB_LEVELS) {
  const entries = verbEntries.filter((entry) => entry.jlptLevel === level);
  verbLevelCounts[level] = entries.length;
  const file = `// 本檔由 scripts/import-open-data.mjs 自動產生，請勿手動編輯。
// 資料來源：jkindrix/japanese-language-data — data/grammar/conjugations.json（CC BY-SA 4.0）
// 詞義、情境標籤與記憶口訣為本專案整理之繁體中文教材內容。
import type { VerbKarutaEntry } from './types';

export const ${VERB_EXPORTS[level]}: VerbKarutaEntry[] = ${JSON.stringify(entries, null, 2)};
`;
  fs.writeFileSync(path.join(VERB_DIR, `entries-${level.toLowerCase()}.ts`), file);
}

const phraseLines = verbEntries.map((entry, index) => {
  const phrase = VERB_LINES[index].phrase.replace(/'/g, "\\'");
  return `  '${entry.dictionary}': '${phrase}',`;
}).join('\n');

const phrasesFile = `// 本檔由 scripts/import-open-data.mjs 自動產生，請勿手動編輯。
// 例句片語為本專案整理之繁體中文教材內容。
export const verbExamplePhrases: Record<string, string> = {
${phraseLines}
};
`;
fs.writeFileSync(path.join(VERB_DIR, 'examplePhrases.ts'), phrasesFile);

const levelSummary = VERB_LEVELS.map((level) => `${level}×${verbLevelCounts[level]}`).join('、');
console.log(`✅ src/data/verbKaruta/：${verbEntries.length} 組動詞（${seenVerbs.size} 個不重複動詞；${levelSummary}）`);

/* ------------------------------------------------------------------ *
 * 2. 五十音字源漢字的音讀・訓讀
 * ------------------------------------------------------------------ */

const KANA_ORIGIN_ZH = {
  三: '三', 不: '不', 与: '給予', 世: '世間', 乃: '於是、乃', 久: '長久', 之: '的', 乎: '嗎（疑問）', 也: '也', 二: '二',
  仁: '仁愛', 介: '介入、媒介', 以: '以、用', 伊: '伊（代名詞）', 保: '保持', 八: '八', 利: '利益、銳利', 加: '增加',
  千: '千', 呂: '呂（脊骨）', 和: '和、調和', 多: '多', 天: '天空', 太: '太、粗', 奈: '奈（樹木名）', 女: '女子', 奴: '奴僕',
  宇: '宇宙、屋簷', 安: '安穩', 寸: '寸（長度單位）', 尓: '你', 川: '河川', 州: '州、洲', 左: '左', 己: '自己', 幾: '幾個',
  散: '散開', 於: '於、在', 无: '無', 曽: '曾經', 末: '末端', 止: '停止', 武: '武力', 比: '比較', 毛: '毛髮', 江: '江、海灣',
  波: '波浪', 流: '流動', 牟: '牟（牛鳴）', 由: '由來', 留: '停留', 知: '知道', 礼: '禮節', 祢: '祢（祭祀）', 美: '美麗',
  良: '良好', 衣: '衣服', 計: '計算', 遠: '遙遠', 部: '部分', 阿: '阿（轉折）', 須: '必須',
};

const KANA_READING_FALLBACK = {
  乎: { on: ['コ'], kun: ['か', 'や', 'を'] },
  尓: { on: ['ジ'], kun: ['なんじ', 'しかり'] },
  无: { on: ['ム', 'ブ'], kun: ['な.い'] },
  牟: { on: ['ボウ', 'ム'], kun: ['むさぼ.る'] },
  祢: { on: ['ネ', 'デイ'], kun: ['かたしろ'] },
};

const kanaChartSource = fs.readFileSync(path.join(SRC_DIR, 'kanaChartData.ts'), 'utf8');
const kanaOriginChars = [...new Set(
  [...kanaChartSource.matchAll(/"(?:hiraganaOrigin|katakanaOrigin)": "([^"]+)"/g)].map((match) => match[1]),
)];

const kanaReadingEntries = kanaOriginChars.map((kanji) => {
  const open = kanjiReadings.get(kanji);
  const fallback = KANA_READING_FALLBACK[kanji];
  const dict = kanjiDictionary.get(kanji);
  return {
    kanji,
    on: open?.on?.length ? open.on : fallback?.on ?? [],
    kun: open?.kun?.length ? open.kun : fallback?.kun ?? [],
    zh: KANA_ORIGIN_ZH[kanji] ?? '',
    jlptLevel: open?.level ?? dict?.jlpt ?? 'N1',
    strokes: dict?.strokes ?? null,
    source: open?.on?.length ? 'OpenJLPT' : 'curated',
  };
});

const kanaFile = `// 本檔由 scripts/import-open-data.mjs 自動產生，請勿手動編輯。
// 音讀・訓讀資料來源：evanclan/OpenJLPT — data/json/kanji/*.json（CC BY-SA 4.0）
// 級別與筆畫校對：AnchorI/jlpt-kanji-dictionary — jlpt-kanji.json（MIT License）
// 少數字源漢字（乎・尓・无・牟・祢）不在 JLPT 漢字表內，採本專案整理之讀音。

export interface KanaKanjiReading {
  kanji: string;
  on: string[];
  kun: string[];
  zh: string;
  jlptLevel: string;
  strokes: number | null;
  source: 'OpenJLPT' | 'curated';
}

export const KANA_ORIGIN_READINGS: Record<string, KanaKanjiReading> = ${JSON.stringify(
  Object.fromEntries(kanaReadingEntries.map((entry) => [entry.kanji, entry])),
  null,
  2,
)};

export default KANA_ORIGIN_READINGS;
`;

fs.writeFileSync(path.join(SRC_DIR, 'kanaKanjiReadings.ts'), kanaFile);
console.log(`✅ src/data/kanaKanjiReadings.ts：${kanaReadingEntries.length} 個字源漢字（${kanaReadingEntries.filter((entry) => entry.source === 'curated').length} 個採補充讀音）`);

/* ------------------------------------------------------------------ *
 * 3. N1～N5 全域試煉題庫（50 題）
 * ------------------------------------------------------------------ */

const READING_QUESTIONS = [
  { word: '今日', sentence: '今日はいい天気ですね。', sentenceZh: '今天天氣真好呢。', scene: '早晨出門前和鄰居打招呼', distractors: ['こんにち', 'けふ', 'こんじつ'], note: '「今日」是熟字訓，整詞讀作「きょう」。「こんにち」是音讀，現代多用於「こんにちは」或書面語「現今」；「けふ」是歷史假名遣；「こんじつ」不是日語讀法。' },
  { word: '大人', sentence: '大人になったら何になりたいですか。', sentenceZh: '長大後想成為什麼呢？', scene: '詢問孩子的未來志願', distractors: ['だいじん', 'だいにん', 'おおひと'], note: '「大人」是熟字訓「おとな」。「だいじん」是「大臣」；「だいにん」多用於「大人気（だいにんき）」；「おおひと」不是標準讀法。' },
  { word: '一人', sentence: '一人で北海道を旅行しました。', sentenceZh: '我一個人去北海道旅行。', scene: '分享獨自旅行的經驗', distractors: ['いちにん', 'いちじん', 'ひとつ'], note: '「一人」讀「ひとり」，是數詞的特殊讀法。「いちにん」多用於「一人前」等複合詞；「いちじん」不是讀法；「ひとつ」是「一つ」。' },
  { word: '上手', sentence: '彼は料理がとても上手です。', sentenceZh: '他非常擅長做菜。', scene: '稱讚朋友的料理手藝', distractors: ['うわて', 'かみて', 'じょうて'], note: '「上手」讀「じょうず」表示擅長。「うわて」是字面「上方、上游」；「かみて」指舞台的上手方向；「じょうて」不是標準讀音。' },
  { word: '田舎', sentence: '田舎の祖母に手紙を書きました。', sentenceZh: '我寫信給鄉下的祖母。', scene: '寫信給鄉下祖母', distractors: ['でんしゃ', 'たしゃ', 'たんしゃ'], note: '「田舎」是熟字訓「いなか」。「でんしゃ」是「電車」；「たしゃ」是「他社」；「たんしゃ」是「単車」，都是同音混淆的干擾項。' },
  { word: '景色', sentence: '山の上から景色を眺めました。', sentenceZh: '從山上眺望風景。', scene: '登山途中眺望風景', distractors: ['けいしょく', 'かげいろ', 'けしょく'], note: '「景色」讀「けしき」。「けいしょく」是漢音直讀，現代不用；「かげいろ」是「影色」；「けしょく」是「血色」。' },
  { word: '息子', sentence: '息子は今年小学校に入学しました。', sentenceZh: '兒子今年上小學了。', scene: '家長談論孩子的成長', distractors: ['そくし', 'いきこ', 'むしこ'], note: '「息子」讀「むすこ」。「そくし」是「即死」；「いきこ」把「息」誤讀為訓讀「いき」；「むしこ」不是日語詞。' },
  { word: '土産', sentence: '京都で友達にお土産を買いました。', sentenceZh: '在京都買了伴手禮給朋友。', scene: '旅行回來送伴手禮', distractors: ['どさん', 'つちさん', 'とさん'], note: '「土産」是熟字訓「みやげ」。「どさん」是漢音直讀，現代不用；「つちさん」把「土」訓讀後硬接；「とさん」是「登山」的混淆讀音。' },
  { word: '梅雨', sentence: '梅雨の季節は傘が手放せません。', sentenceZh: '梅雨季節傘不離手。', scene: '六月的天氣話題', distractors: ['うめあめ', 'まいあめ', 'つうゆ'], note: '「梅雨」是熟字訓「つゆ」。「うめあめ」把兩字分開訓讀；「まいあめ」誤讀「梅」為「まい」；「つうゆ」不是日語讀法。' },
  { word: '迷子', sentence: 'デパートで迷子になりました。', sentenceZh: '在百貨公司迷路了。', scene: '在百貨公司廣播尋人', distractors: ['めいし', 'まいこ', 'めいご'], note: '「迷子」讀「まいご」。「めいし」是「名詞／名刺」；「まいこ」是「舞子」；「めいご」不是標準讀音。' },
  { word: '従兄弟', sentence: '従兄弟と一緒に夏休みを過ごしました。', sentenceZh: '和表兄弟一起度過了暑假。', scene: '談論親戚關係', distractors: ['じゅうきょうだい', 'じゅうけいてい', 'じゅうどう'], note: '「従兄弟」是熟字訓「いとこ」，指堂表兄弟姊妹。「じゅうきょうだい」是字面直讀；「じゅうけいてい」混用漢音；「じゅうどう」是「柔道」。' },
  { word: '浴衣', sentence: '夏祭りで浴衣を着ました。', sentenceZh: '在夏日祭典穿了浴衣。', scene: '夏日祭典的穿著', distractors: ['よくい', 'あぶらごろも', 'よくえ'], note: '「浴衣」讀「ゆかた」，是夏季和服。「よくい」把「浴」讀成音讀「よく」；「あぶらごろも」是「油衣」；「よくえ」不是讀法。' },
  { word: '相撲', sentence: '国技館で相撲を見ました。', sentenceZh: '在國技館看了相撲。', scene: '在國技館觀賞相撲', distractors: ['そうぼく', 'あいぼく', 'すぼく'], note: '「相撲」讀「すもう」，是日本傳統相撲。「そうぼく」是字面漢音；「あいぼく」把「相」訓讀為「あい」；「すぼく」不是讀法。' },
  { word: '素人', sentence: '素人には難しい作業です。', sentenceZh: '這對外行人來說是很困難的工作。', scene: '評論專業與業餘', distractors: ['そじん', 'すにん', 'しろびと'], note: '「素人」讀「しろうと」，指外行人，相對詞是「玄人（くろうと）」。「そじん」是漢音直讀；「すにん」把「素」讀成「す」；「しろびと」是「白人」。' },
  { word: '紅葉', sentence: '京都の紅葉は今が見頃です。', sentenceZh: '京都的紅葉正是最美的時候。', scene: '秋天賞楓', distractors: ['べにば', 'あかは', 'こうば'], note: '「紅葉」讀「こうよう」指葉子轉紅的現象；指植物本身時也可讀「もみじ」。「べにば」「あかは」是分字訓讀；「こうば」是「交番」。' },
  { word: '雪崩', sentence: '雪崩に注意して登山してください。', sentenceZh: '登山時請注意雪崩。', scene: '山岳安全宣導', distractors: ['ゆきくずれ', 'せつほう', 'ゆきなみ'], note: '「雪崩」是熟字訓「なだれ」。「ゆきくずれ」是口語「雪崩れ」，不是本詞讀音；「せつほう」是漢音直讀；「ゆきなみ」不是讀法。' },
  { word: '名残', sentence: '桜の名残を惜しみながら歩きました。', sentenceZh: '一邊惋惜櫻花的餘韻一邊散步。', scene: '賞櫻結束的惆悵', distractors: ['めいざん', 'なのこり', 'みょうざん'], note: '「名残」讀「なごり」。「めいざん」把「残」誤讀為「ざん」；「なのこり」混入「残り」；「みょうざん」不是讀法。' },
  { word: '相応しい', sentence: 'この場に相応しい服装をしてください。', sentenceZh: '請穿著適合這個場合的服裝。', scene: '典禮服裝建議', distractors: ['そうおうしい', 'あいおうしい', 'そうおう'], note: '「相応しい」讀「ふさわしい」。「そうおうしい」是把漢字音讀硬套；「あいおうしい」誤用訓讀「あい」；「そうおう」是名詞「相応」的讀音，不能直接接「しい」。' },
  { word: '桟橋', sentence: '港の桟橋をゆっくり歩きました。', sentenceZh: '慢慢走過港口的棧橋。', scene: '港邊散步', distractors: ['せんきょう', 'さんきょう', 'たなはし'], note: '「桟橋」讀「さんばし」。「せんきょう」是漢音直讀；「さんきょう」是「三強／山峡」；「たなはし」把「桟」訓讀後硬接。' },
  { word: '田園', sentence: '田園の風景が広がっています。', sentenceZh: '田園風景遼闊展開。', scene: '描述鄉間風景', distractors: ['たぞの', 'でんおん', 'たえん'], note: '「田園」讀「でんえん」。「たぞの」把「田」訓讀後硬接；「でんおん」混淆「音」；「たえん」不是讀法。' },
];

function buildReadingQuestion(item, index) {
  const vocab = vocabIndex.get(item.word);
  if (!vocab) throw new Error(`OpenJLPT 找不到讀音題詞彙「${item.word}」`);
  const on = new Set();
  const kun = new Set();
  for (const char of item.word) {
    const reading = kanjiReadings.get(char);
    (reading?.on ?? []).forEach((value) => on.add(value));
    (reading?.kun ?? []).forEach((value) => kun.add(value));
  }
  const options = [vocab.reading, ...item.distractors];
  if (new Set(options).size !== 4) throw new Error(`讀音題選項重複：${item.word}`);
  if (item.sentence.indexOf(item.word) < 0) throw new Error(`讀音題例句未包含「${item.word}」`);
  const dict = kanjiDictionary.get(item.word[0]);
  return {
    id: `challenge-open-read-${String(index + 1).padStart(2, '0')}`,
    islandId: 'n1-challenge-island',
    grammarId: 'n1-challenge-supplement-1',
    type: 'multiple-choice',
    question: `【${vocab.level} 難讀漢字讀音】\n中文句意：${item.sentenceZh}\n日文克漏句：\n${item.sentence.replace(item.word, '（　）')}\n情境：${item.scene}\n請選出「${item.word}」在句中正確的讀音。`,
    options,
    correctAnswers: [vocab.reading],
    explanation: `正解是「${vocab.reading}」。\n${item.note}\n【音讀】${[...on].join('、') || '（無）'}　【訓讀】${[...kun].join('、') || '（無）'}${dict ? `（${item.word[0]}：${dict.strokes} 畫・${dict.jlpt}）` : ''}`,
    jlptLevel: vocab.level,
  };
}

const readingQuizzes = READING_QUESTIONS.map(buildReadingQuestion);
console.log(`✅ 讀音題：${readingQuizzes.length} 題`);

const VOCAB_QUESTIONS = [
  { word: '磨く', sentence: '毎朝、歯を（　）から朝ごはんを食べます。', sentenceZh: '每天早上刷牙後才吃早餐。', scene: '早晨的例行公事', options: ['磨いて', '焼いて', '数えて', '盗んで'], answer: '磨いて', note: '牙齒的固定搭配是「歯を磨く」。「焼く」是烤、「数える」是數、「盗む」是偷，都無法與「歯」搭配。' },
  { word: '待つ', sentence: '駅の前で友達を三十分（　）いました。', sentenceZh: '在車站前等了朋友三十分鐘。', scene: '等人時的日常對話', options: ['待って', '歌って', '洗って', '売って'], answer: '待って', note: '「人を待つ」是等待某人。「歌う」是唱歌、「洗う」是清洗、「売る」是販賣，皆與等人的情境無關。' },
  { word: '探す', sentence: '家の鍵をなくして、一時間も（　）しまいました。', sentenceZh: '我把家裡的鑰匙弄丟，找了一個多小時。', scene: '出門前找不到鑰匙', options: ['探して', '捨てて', '壊して', '忘れて'], answer: '探して', note: '東西不見時要用「探す（尋找）」。「捨てる」是丟棄、「壊す」是弄壞、「忘れる」是忘記，都無法表達「找了一個多小時」。' },
  { word: '貸す', sentence: '友達に辞書を一週間（　）あげました。', sentenceZh: '我把字典借給朋友一個星期。', scene: '同學之間借東西', options: ['貸して', '売って', '洗って', '焼いて'], answer: '貸して', note: '「貸す」是把自己的東西借出，搭配「〜てあげる」表示為對方做的恩惠。「売る」是賣、「洗う」是洗、「焼く」是烤。' },
  { word: '返す', sentence: '借りた本を金曜日までに（　）ください。', sentenceZh: '請在星期五之前把借的書還回去。', scene: '圖書館借閱提醒', options: ['返して', '盗んで', '焼いて', '数えて'], answer: '返して', note: '「借りた本を返す」是歸還借來的書。「盗む」是偷、「焼く」是燒、「数える」是數，語意完全相反或不合理。' },
  { word: '届ける', sentence: 'この荷物を三階の事務所まで（　）ください。', sentenceZh: '請把這個包裹送到三樓的辦公室。', scene: '飯店櫃檯的指示', options: ['届けて', '預けて', '拾って', '並べて'], answer: '届けて', note: '「届ける」是把物品送達指定對象或地點。「預ける」是寄放、「拾う」是撿起、「並べる」是排列，都不含「送達」的意思。' },
  { word: '慣れる', sentence: '新しい仕事にも少しずつ（　）きました。', sentenceZh: '我漸漸習慣了新工作。', scene: '轉職後的心境', options: ['慣れて', '疲れて', '慌てて', '逃げて'], answer: '慣れて', note: '「〜に慣れる」表示習慣於某事。「疲れる」是疲倦、「慌てる」是慌張、「逃げる」是逃走，都與「少しずつ」的漸進變化不搭。' },
  { word: '確かめる', sentence: '出かける前に、窓が閉まっているか（　）ください。', sentenceZh: '出門前請確認窗戶是否關好。', scene: '出門前的安全檢查', options: ['確かめて', '数えて', '温めて', '並べて'], answer: '確かめて', note: '「確かめる」是確認是否正確。「数える」是數、「温める」是加熱、「並べる」是排列，都無法表達確認狀態。' },
  { word: '片付ける', sentence: '遊んだあとは、おもちゃを箱に（　）ください。', sentenceZh: '玩完後請把玩具收進箱子裡。', scene: '家長對孩子的提醒', options: ['片付けて', '壊して', '焼いて', '盗んで'], answer: '片付けて', note: '「片付ける」是收拾整齊。「壊す」是弄壞、「焼く」是燒、「盗む」是偷，與收拾的指示相反。' },
  { word: '起きる', sentence: '明日は早いので、六時に（　）ください。', sentenceZh: '明天要早起，請在六點起床。', scene: '請家人提醒自己起床', options: ['起きて', '寝て', '休んで', '遊んで'], answer: '起きて', note: '「起きる」是自己起床，「起こす」才是叫醒別人。句中說話者請對方在六點起床，因此用「起きて」。「寝る」是睡、「休む」是休息、「遊ぶ」是玩。' },
  { word: '調べる', sentence: '旅行の前に、ホテルの場所を地図で（　）おきました。', sentenceZh: '旅行前先用地图查好了饭店的位置。', scene: '出發前的行程準備', options: ['調べて', '数えて', '隠して', '曲げて'], answer: '調べて', note: '「調べる」是調查、查詢。「数える」是數、「隠す」是藏、「曲げる」是彎曲，皆不符合查地圖的動作。' },
  { word: '急ぐ', sentence: '電車に乗り遅れそうになって、（　）駅まで走りました。', sentenceZh: '差點趕不上電車，我急忙跑到車站。', scene: '趕車時的手忙腳亂', options: ['急いで', '笑って', '慣れて', '数えて'], answer: '急いで', note: '「急ぐ」是趕快、急著做，搭配「走る」表示急忙跑。「笑う」是笑、「慣れる」是習慣、「数える」是數，都與趕車情境不符。' },
  { word: '運ぶ', sentence: 'この重い箱を二階まで（　）ください。', sentenceZh: '請把這個重箱子搬到二樓。', scene: '搬家時的搬運指示', options: ['運んで', '焼いて', '盗んで', '数えて'], answer: '運んで', note: '「運ぶ」是搬運物品。「焼く」是燒、「盗む」是偷、「数える」是數，都無法表達搬動箱子。' },
  { word: '訪れる', sentence: '秋に一度、京都の古い寺を（　）予定です。', sentenceZh: '計畫在秋天造訪京都的古老寺院。', scene: '規劃秋季旅行', options: ['訪れる', '壊す', '逃げる', '数える'], answer: '訪れる', note: '「訪れる」是造訪某地。「壊す」是破壞、「逃げる」是逃走、「数える」是數，都無法與「寺を」搭配。' },
  { word: '求める', sentence: '客は店員に詳しい説明を（　）ました。', sentenceZh: '客人向店員要求更詳細的說明。', scene: '客訴與服務對應', options: ['求め', '断り', '謝り', '隠し'], answer: '求め', note: '「求める」是要求、尋求。「断る」是拒絕、「謝る」是道歉、「隠す」是隱瞞，都不符合客人要求說明的動作。' },
  { word: '把握', sentence: '会議の前に、参加者の人数を（　）しておいてください。', sentenceZh: '開會前請先掌握參加人數。', scene: '會議前的準備工作', options: ['把握して', '見落として', '取り消して', '割り込んで'], answer: '把握して', note: '「把握する」是掌握、確認整體狀況。「見落とす」是漏看、「取り消す」是取消、「割り込む」是插隊，皆非確認人數。' },
  { word: '取り消す', sentence: '一度送信したメールは（　）ことができません。', sentenceZh: '寄出的郵件無法取消。', scene: '寄錯郵件的慌張', options: ['取り消す', '見落とす', '踏まえる', '割り込む'], answer: '取り消す', note: '「取り消す」是取消已成立的事。「見落とす」是漏看、「踏まえる」是依據、「割り込む」是插隊，皆不能表達撤回郵件。' },
  { word: '見落とす', sentence: '小さなミスを（　）ないように、もう一度確認してください。', sentenceZh: '請再確認一次，以免漏看小錯誤。', scene: '交件前的雙重檢查', options: ['見落とさ', '見積もら', '踏まえ', '割り込み'], answer: '見落とさ', note: '「見落とす」是漏看、看漏，接「ないように」表示「以免漏看」。「見積もる」是估價、「踏まえる」是依據、「割り込む」是插隊。' },
  { word: '踏まえる', sentence: '調査結果を（　）、今後の方針を決めましょう。', sentenceZh: '根據調查結果來決定今後的方針。', scene: '會議中的決策討論', options: ['踏まえて', '見落として', '取り消して', '割り込んで'], answer: '踏まえて', note: '「〜を踏まえて」表示以某項前提為依據。「見落とす」是漏看、「取り消す」是取消、「割り込む」是插隊，無法表達依據。' },
  { word: '割り込む', sentence: '列の途中に（　）のはマナー違反です。', sentenceZh: '插隊是違反禮儀的行為。', scene: '排隊時的禮儀提醒', options: ['割り込む', '踏まえる', '見落とす', '取り消す'], answer: '割り込む', note: '「割り込む」是插隊、強行進入。「踏まえる」是依據、「見落とす」是漏看、「取り消す」是取消，都與排隊禮儀無關。' },
];

function buildVocabQuestion(item, index) {
  const vocab = vocabIndex.get(item.word);
  if (!vocab) throw new Error(`OpenJLPT 找不到詞彙題單字「${item.word}」`);
  if (item.options.length !== 4 || new Set(item.options).size !== 4) throw new Error(`詞彙題選項需為 4 個不重複項目：${item.word}`);
  if (!item.options.includes(item.answer)) throw new Error(`詞彙題正解不在選項內：${item.word}`);
  return {
    id: `challenge-open-vocab-${String(index + 1).padStart(2, '0')}`,
    islandId: 'n1-challenge-island',
    grammarId: 'n1-challenge-supplement-1',
    type: 'multiple-choice',
    question: `【${vocab.level} 詞彙情境辨析】\n中文句意：${item.sentenceZh}\n日文克漏句：\n${item.sentence}\n情境：${item.scene}\n請選出最符合情境的詞彙。`,
    options: item.options,
    correctAnswers: [item.answer],
    explanation: `正解是「${item.answer}」。\n${item.note}`,
    jlptLevel: vocab.level,
  };
}

const vocabQuizzes = VOCAB_QUESTIONS.map(buildVocabQuestion);
console.log(`✅ 詞彙情境題：${vocabQuizzes.length} 題`);

const GRAMMAR_QUESTIONS = [
  {
    level: 'N3',
    question: '【N3 時間表現辨析】\n中文句意：（趁著狀態還持續）趁還在日本的時候，我想去爬一次富士山。\n日文克漏句：\n日本にいる（　）、一度富士山に登ってみたいです。\n情境：旅居日本期間的願望清單（前項是持續中的狀態，後項是趁機想完成的事）\n請選出最自然的表現。',
    options: ['うちに', 'たびに', 'とたん', 'ながら'],
    answer: 'うちに',
    explanation: '正解是「うちに」。\n① 破題線索：前項「日本にいる」是持續中的狀態，後項是趁這段期間想完成的事，「〜うちに」表示「趁著…還持續的時候」。\n② 干擾項比較：\n・「たびに」表示「每當…就…」，需要反覆發生的事件，句中只有一次願望。\n・「とたん」必須接「た形」（如：登ったとたん），不能接「いる」。\n・「ながら」表示兩個動作同時進行，主語與動作需一致，此句前後主語不同。',
  },
  {
    level: 'N3',
    question: '【N3 頻率表現辨析】\n中文句意：（每當…就…）每當看到這張照片，就會想起學生時代。\n日文克漏句：\nこの写真を見る（　）、学生時代を思い出す。\n情境：翻閱舊相簿時的懷舊心情（每次看到都必然帶出後項）\n請選出最符合「每當」語感的表現。',
    options: ['たびに', 'うちに', 'とたん', 'ながら'],
    answer: 'たびに',
    explanation: '正解是「たびに」。\n① 破題線索：前項「写真を見る」是反覆出現的動作，後項「学生時代を思い出す」隨之必然發生，「〜たびに」正是「每當…就…」。\n② 干擾項比較：\n・「うちに」表示「在…期間內（不知不覺）」，不帶每次反覆的語感。\n・「とたん」接た形，表示「剛…就…」的一次性瞬間，不能接辞書形。\n・「ながら」表示同時進行，此處並非同時做兩件事。',
  },
  {
    level: 'N2',
    question: '【N2 逆接讓步辨析】\n中文句意：（讓步・雖然…卻…）雖然房間很窄，卻是住起來非常舒服的房子。\n日文克漏句：\n狭い（　）、とても住みやすい部屋です。\n情境：房屋仲介介紹物件（先承認前項缺點，後項轉為正面評價）\n請選出最自然的讓步表現。',
    options: ['ながらも', 'ばかりに', 'ゆえに', 'とあって'],
    answer: 'ながらも',
    explanation: '正解是「ながらも」。\n① 破題線索：前項「狭い」是缺點，後項「住みやすい」是正面評價，兩者相反，「い形容詞＋ながらも」表示「雖然…卻…」。\n② 干擾項比較：\n・「ばかりに」表示「只因為…而招致後悔結果」，後項必須是負面結果。\n・「ゆえに」表示書面語的因果「正因為…」，前後應為因果而非轉折。\n・「とあって」表示「正因為是特殊情況」，後面多接特別的現象，不能用來介紹普通物件。',
  },
  {
    level: 'N2',
    question: '【N2 逆接讓步辨析】\n中文句意：（雖然已經…但實際上…）雖然考到了駕照，卻一次都還沒開過車。\n日文克漏句：\n免許は取った（　）、まだ一度も運転していない。\n情境：和朋友聊到考駕照後的現況（前項已成立，後項與預期相反）\n請選出接續與語氣都正確的表現。',
    options: ['ものの', 'ながらも', 'ばかりに', 'ゆえに'],
    answer: 'ものの',
    explanation: '正解是「ものの」。\n① 破題線索：前項「免許は取った」是「動詞た形」，後項是與預期相反的現況，「〜たものの」表示「雖然…但是（實際上沒有）」。\n② 干擾項比較：\n・「ながらも」接動詞ます形、い形容詞或名詞，不能接「取った」，接續不合。\n・「ばかりに」表示後悔的因果，後項必須是負面結果，此處只是陳述現況。\n・「ゆえに」是書面因果「正因為…」，前後邏輯應為原因與結果。',
  },
  {
    level: 'N1',
    question: '【N1 瞬間接續辨析】\n中文句意：（才剛…就立刻…）鐘聲一響，學生們就衝出教室。\n日文克漏句：\nベルが鳴る（　）、生徒たちは教室を飛び出した。\n情境：校園下課瞬間的描寫（前項瞬間發生，後項緊接而來）\n請選出最符合瞬間先後語感的 N1 表現。',
    options: ['が早いか', 'うちに', 'たびに', 'ながら'],
    answer: 'が早いか',
    explanation: '正解是「が早いか」。\n① 破題線索：前項「ベルが鳴る」是辞書形，後項「飛び出した」是過去式動作，兩者幾乎同時，「〜が早いか」表示「才剛…就馬上…」。\n② 干擾項比較：\n・「うちに」表示「在…期間內」，後項多為逐漸變化的狀態。\n・「たびに」表示每次反覆，句中強調的是單一瞬間。\n・「ながら」表示同時進行，且前後主語需一致。',
  },
  {
    level: 'N1',
    question: '【N1 反覆立即辨析】\n中文句意：（才剛…就又…）即使收拾好，孩子馬上又把玩具弄亂。\n日文克漏句：\n片付けても（　）、子どもがおもちゃを散らかす。\n情境：家長無奈描述反覆發生的狀況（同一動作不斷被抵銷）\n請選出帶有「馬上又被…」無奈語感的表現。',
    options: ['そばから', 'とたんに', 'うちに', 'たびに'],
    answer: 'そばから',
    explanation: '正解是「そばから」。\n① 破題線索：「片付けても」表示即使收拾，後項立刻又被弄亂，「〜そばから」表示「才剛做完就馬上被…」，可反覆發生，帶無奈語氣。\n② 干擾項比較：\n・「とたんに」只表示一次性的「剛…就…」，且需接た形。\n・「うちに」表示在期間內發生變化，沒有「立刻被抵銷」的語感。\n・「たびに」表示每次，但不強調「馬上」與無奈。',
  },
  {
    level: 'N1',
    question: '【N1 讓步條件辨析】\n中文句意：（無論…都…）無論是什麼理由，擅自缺席都不被允許。\n日文克漏句：\nどんな理由（　）、無断で欠席することは許されない。\n情境：學校規定的嚴格說明（前項是讓步條件，後項結論不變）\n請選出表示「不管是…都」的 N1 表現。',
    options: ['であれ', 'ゆえに', 'ばかりに', 'とあって'],
    answer: 'であれ',
    explanation: '正解是「であれ」。\n① 破題線索：前接名詞「どんな理由」，後項「許されない」是不變的結論，「名詞＋であれ」表示「不管是…都…」。\n② 干擾項比較：\n・「ゆえに」表示因果「正因為…」，與讓步條件相反。\n・「ばかりに」表示後悔因果，後項須為負面結果且語氣不同。\n・「とあって」表示「正因為特殊情況」，後面多接特別現象。',
  },
  {
    level: 'N1',
    question: '【N1 讓步程度辨析】\n中文句意：（即使不到…至少也…）就算不至於每天，至少每週也該運動一次。\n日文克漏句：\n毎日とは言わない（　）、週に一度は運動したほうがいい。\n情境：健康建議（前項退讓，後項提出最低限度）\n請選出最符合「即使不到…至少」語感的表現。',
    options: ['ないまでも', 'ないうちに', 'ないばかりに', 'ないながらも'],
    answer: 'ないまでも',
    explanation: '正解是「ないまでも」。\n① 破題線索：「毎日とは言わない」先退讓，後項「週に一度は」提出最低限度，「〜ないまでも」表示「即使不到…至少也…」。\n② 干擾項比較：\n・「ないうちに」表示「還沒…之前」，與讓步無關。\n・「ないばかりに」表示「正因為沒…而導致壞結果」，語氣與接續皆不合。\n・「ないながらも」不是標準句型，「ながらも」需接ます形或い形容詞。',
  },
  {
    level: 'N1',
    question: '【N1 傾向批評辨析】\n中文句意：（有…的傾向・略帶負面）他的談話容易變得冗長，有一點誇大的傾向。\n日文克漏句：\n彼の話は長くなりがちで、少し誇張（　）。\n情境：評論他人說話方式（指出不受歡迎的習慣傾向）\n請選出表示「有…不良傾向」的 N1 表現。',
    options: ['きらいがある', 'にほかならない', 'に越したことはない', 'を問わず'],
    answer: 'きらいがある',
    explanation: '正解是「きらいがある」。\n① 破題線索：前接名詞「誇張」，後項指出說話者不受歡迎的習慣，「〜きらいがある」表示「有…的（負面）傾向」。\n② 干擾項比較：\n・「にほかならない」表示「無非就是…」，用於斷定本質，不能接在「少し誇張」後。\n・「に越したことはない」表示「…是再好不過的」，用於建議。\n・「を問わず」表示「不論條件」，需接分類名詞。',
  },
  {
    level: 'N1',
    question: '【N1 樣態誇張辨析】\n中文句意：（幾乎要…似的）他露出一副幾乎要哭出來的表情。\n日文克漏句：\n彼は今にも泣き出さ（　）顔をしていた。\n情境：小說中的人物表情描寫（誇張呈現即將發生的動作）\n請選出接續正確的 N1 表現。',
    options: ['んばかりの', 'ざるを得ない', 'ないまでも', 'つつある'],
    answer: 'んばかりの',
    explanation: '正解是「んばかりの」。\n① 破題線索：前接ない形去「ない」的「泣き出さ」，後接名詞「顔」，「〜んばかりの＋名詞」表示「幾乎要…似的」。\n② 干擾項比較：\n・「ざるを得ない」表示「不得不」，需接ない形去ない＋ざるを得ない，不能修飾名詞。\n・「ないまでも」表示「即使不到…至少」，後面不接名詞。\n・「つつある」表示動作正在進行，需接ます形，且不能修飾「顔」。',
  },
];

function buildGrammarQuestion(item, index) {
  if (item.options.length !== 4 || new Set(item.options).size !== 4) throw new Error(`文法題選項需為 4 個不重複項目：${item.answer}`);
  if (!item.options.includes(item.answer)) throw new Error(`文法題正解不在選項內：${item.answer}`);
  return {
    id: `challenge-open-grammar-${String(index + 1).padStart(2, '0')}`,
    islandId: 'n1-challenge-island',
    grammarId: 'n1-challenge-supplement-1',
    type: 'multiple-choice',
    question: item.question,
    options: item.options,
    correctAnswers: [item.answer],
    explanation: item.explanation,
    jlptLevel: item.level,
  };
}

const grammarQuizzes = GRAMMAR_QUESTIONS.map(buildGrammarQuestion);
const openDataQuizzes = [...readingQuizzes, ...vocabQuizzes, ...grammarQuizzes];
if (openDataQuizzes.length !== 50) throw new Error(`題庫應為 50 題，目前 ${openDataQuizzes.length} 題`);
const openIds = new Set(openDataQuizzes.map((quiz) => quiz.id));
if (openIds.size !== openDataQuizzes.length) throw new Error('題庫 ID 重複');
for (const quiz of openDataQuizzes) {
  if (quiz.options.length !== 4 || new Set(quiz.options).size !== 4) throw new Error(`選項需為 4 個不重複項目：${quiz.id}`);
  if (!quiz.options.includes(quiz.correctAnswers[0])) throw new Error(`正解不在選項內：${quiz.id}`);
  if (!quiz.question.includes('中文句意：')) throw new Error(`題幹缺少繁體中文提示：${quiz.id}`);
}

const quizPath = path.join(SRC_DIR, 'quizzes', 'n1-challenge-island.ts');
const quizSource = fs.readFileSync(quizPath, 'utf8');
const MARK_START = '  // >>> open-data:begin';
const MARK_END = '  // <<< open-data:end';
const startIndex = quizSource.indexOf(MARK_START);
const endIndex = quizSource.indexOf(MARK_END);
if (startIndex < 0 || endIndex < 0) throw new Error('找不到 n1-challenge-island.ts 的 open-data 標記');
const afterStart = quizSource.indexOf('\n', startIndex) + 1;
const payload = openDataQuizzes
  .map((quiz) => JSON.stringify(quiz, null, 2).split('\n').map((line) => `  ${line}`).join('\n') + ',')
  .join('\n');
const nextQuizSource = `${quizSource.slice(0, afterStart)}${payload}\n${quizSource.slice(endIndex)}`;
fs.writeFileSync(quizPath, nextQuizSource);

const levelCounts = openDataQuizzes.reduce((counts, quiz) => {
  counts[quiz.jlptLevel] = (counts[quiz.jlptLevel] ?? 0) + 1;
  return counts;
}, {});
console.log(`✅ n1-challenge-island 題庫新增 ${openDataQuizzes.length} 題（${Object.entries(levelCounts).map(([level, count]) => `${level}×${count}`).join('、')}）`);

/* ------------------------------------------------------------------ *
 * 4. OpenJLPT 文法點全表（依 JLPT 級別分檔）
 * ------------------------------------------------------------------ */

const OPENJLPT_LEVELS = ['n5', 'n4', 'n3', 'n2', 'n1'];

function readRepoJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relativePath), 'utf8'));
}

/** OpenJLPT 的英文語氣標籤 → 繁體中文標籤。缺一筆就中止，確保介面沒有英文標籤。 */
const GRAMMAR_TAG_ZH = {
  ability: '能力', addition: '追加', advice: '建議', appearance: '樣態', attempt: '嘗試',
  casual: '口語', change: '變化', command: '命令', comparison: '比較', completion: '完成',
  concession: '讓步', condition: '條件', conjecture: '推測', conjugation: '活用',
  contrast: '對比', copula: '斷定', criticism: '批評', decision: '決定', degree: '程度',
  demonstrative: '指示', desire: '希望', emotion: '情感', emphasis: '強調', example: '例示',
  exclamation: '感嘆', exclusion: '排除', experience: '經驗', formal: '書面語',
  'giving-receiving': '授受', hearsay: '傳聞', honorific: '尊敬語', humble: '謙讓語',
  intention: '意志', invitation: '邀請', limitation: '限定', manner: '樣態方式', means: '手段',
  necessity: '必要', negation: '否定', nominalization: '名詞化', obligation: '義務',
  particle: '助詞', permission: '許可', politeness: '禮貌', possibility: '可能性',
  prohibition: '禁止', purpose: '目的', quantity: '數量', question: '疑問', quotation: '引用',
  range: '範圍', reason: '原因', recollection: '回想', regret: '後悔', relation: '關係',
  request: '請求', result: '結果', sequence: '順序', simultaneity: '同時', standpoint: '立場',
  state: '狀態', suggestion: '提案', surprise: '驚訝', tendency: '傾向', tense: '時態',
  time: '時間', topic: '主題', voice: '語態', wish: '願望', written: '書面語',
};

/** 句型括號內的英文提示 → 繁體中文。 */
const GRAMMAR_PATTERN_NOTE_ZH = {
  subject: '主語', time: '時間', destination: '目的地', 'place of existence': '存在場所',
  'indirect object': '間接對象', frequency: '頻率', 'place of action': '動作場所', means: '手段',
  and: '並列', with: '共同', or: '選擇', possessive: '所屬', from: '起點', until: '終點',
  question: '疑問', while: '同時', but: '逆接', decide: '決定', approximately: '大約',
  'na-adjective': 'な形容詞', named: '名稱', appearance: '樣態', 'hearsay/conjecture': '傳聞／推測',
  potential: '可能', passive: '被動', prohibition: '禁止', conditional: '條件', although: '逆接',
  'embedded question': '包孕疑問', emphasis: '強調', nominalizer: '名詞化', suggestion: '提案',
  make: '變化', instruction: '指示', 'typical of': '典型', like: '比喻', extent: '程度',
  even: '極端例', reason: '原因', hearsay: '傳聞', purpose: '目的',
};

/** 接續公式裡的英文詞彙 → 繁體中文；由長到短替換，避免拆壞複合詞。 */
const GRAMMAR_FORMATION_ZH = {
  'Verb-volitional': '動詞意向形', 'Verb-causative': '動詞使役形', 'Verb-passive': '動詞被動形',
  'Verb-potential': '動詞可能形', 'Verb-nai stem': '動詞ない形語幹', 'Verb-nai': '動詞ない形',
  'Verb-plain': '動詞常體', 'Verb-dict': '動詞辭書形', 'Verb-stem': '動詞ます形語幹',
  'Verb-te': '動詞て形', 'Verb-ta': '動詞た形', 'Verb-ba': '動詞ば形',
  'i-Adj stem': 'い形容詞語幹', 'i-Adj-ku': 'い形容詞く形', 'i-Adj': 'い形容詞',
  'na-Adj': 'な形容詞', 'Question word': '疑問詞', Sentence: '句子', Noun: '名詞',
  counter: '量詞', number: '數量', quantity: '數量', Group: '類', final: '語尾',
  ichidan: '一段', potential: '可能', particle: '助詞', giver: '給予者', receiver: '接受者',
  same: '相同', short: '短', plain: '常體', casual: '常體', polite: '禮貌', stem: '語幹',
  form: '形', verbs: '動詞', verb: '動詞', of: '的', the: '', and: '和', or: '或',
};

const FORMATION_TERMS = Object.keys(GRAMMAR_FORMATION_ZH).sort((a, b) => b.length - a.length);
const FORMATION_PATTERN = new RegExp(`\\b(${FORMATION_TERMS.map((term) => term.replace(/[-]/g, '\\-')).join('|')})\\b`, 'g');

/** 先處理整句片語，再逐詞替換，避免「potential same verb」被拆成不順的中文。 */
const FORMATION_PHRASES = [
  [/potential same verb/g, '可能形・同一動詞'],
  [/Group 1: final u → e/g, '第一類：語尾 u → e'],
  [/Group 1: final u → o/g, '第一類：語尾 u → o'],
  [/Group 1/g, '第一類'],
  [/Group 2/g, '第二類'],
];

function translateFormation(formation) {
  let translated = formation;
  for (const [pattern, replacement] of FORMATION_PHRASES) translated = translated.replace(pattern, replacement);
  translated = translated.replace(FORMATION_PATTERN, (term) => GRAMMAR_FORMATION_ZH[term]);
  const leftover = translated.match(/[A-Za-z]{2,}/g);
  if (leftover) throw new Error(`接續公式仍有英文詞彙「${[...new Set(leftover)].join('、')}」：${formation}`);
  return translated
    .replace(/\s*\+\s*/g, '＋')
    .replace(/\s*\/\s*/g, '／')
    .replace(/\s*:\s*/g, '：')
    .replace(/\(/g, '（')
    .replace(/\)/g, '）')
    .replace(/（\s*/g, '（')
    .replace(/\s*）/g, '）')
    .replace(/類\s*1/g, '第一類')
    .replace(/類\s*2/g, '第二類')
    .replace(/\s+（/g, '（')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function translateGrammarPattern(pattern) {
  const translated = pattern.replace(/[（(]([^）)]+)[）)]/g, (whole, inner) => {
    const zh = GRAMMAR_PATTERN_NOTE_ZH[inner.trim().toLowerCase()];
    return zh ? `（${zh}）` : whole;
  });
  const leftover = translated.match(/[A-Za-z]{2,}/g);
  if (leftover) throw new Error(`文法點名稱仍有英文「${[...new Set(leftover)].join('、')}」：${pattern}`);
  return translated;
}

/** 比對既有句型時忽略「〜」、空白與括號補充。 */
function normalizePattern(pattern) {
  return pattern
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/[〜~～\s]/g, '')
    .trim();
}

const legacyGrammarIndex = new Map();
const legacyGrammarIds = new Set();
for (const file of fs.readdirSync(path.join(SRC_DIR, 'grammars'))) {
  if (!file.endsWith('.ts')) continue;
  const source = fs.readFileSync(path.join(SRC_DIR, 'grammars', file), 'utf8');
  for (const match of source.matchAll(/"id":\s*"([^"]+)",\s*"islandId":\s*"([^"]+)",\s*"pattern":\s*"([^"]+)"/g)) {
    const [, id, islandId, pattern] = match;
    legacyGrammarIds.add(id);
    const key = normalizePattern(pattern);
    const list = legacyGrammarIndex.get(key) ?? [];
    list.push({ id, islandId, pattern });
    legacyGrammarIndex.set(key, list);
  }
}
if (legacyGrammarIds.size === 0) throw new Error('找不到既有文法點，無法建立關聯索引');

const grammarZhTable = {};
for (const level of OPENJLPT_LEVELS) {
  Object.assign(grammarZhTable, readRepoJson(`scripts/open-data/openjlpt-grammar-zh/${level}.json`));
}

const GRAMMAR_DIR = path.join(SRC_DIR, 'grammars', 'openjlpt');
fs.mkdirSync(GRAMMAR_DIR, { recursive: true });

const openJlptIds = new Set();
const grammarLevelCounts = {};
let grammarExampleCount = 0;
let grammarFuriganaFallback = 0;

for (const level of OPENJLPT_LEVELS) {
  const source = readJson(`OpenJLPT/grammar-${level}.json`);
  const items = source.map((entry) => {
    const gloss = grammarZhTable[entry.pattern];
    if (!gloss) throw new Error(`缺少 OpenJLPT 文法點中文釋義：${entry.pattern}`);
    const pattern = translateGrammarPattern(entry.pattern);
    const tagsZh = (entry.tags ?? []).map((tag) => {
      const zh = GRAMMAR_TAG_ZH[tag];
      if (!zh) throw new Error(`缺少 OpenJLPT 語氣標籤中文：${tag}（${entry.pattern}）`);
      return zh;
    });
    const connection = translateFormation(entry.formation);
    const id = `openjlpt-${level}-${entry.id}`;
    if (openJlptIds.has(id)) throw new Error(`OpenJLPT 文法點 ID 重複：${id}`);
    if (legacyGrammarIds.has(id)) throw new Error(`OpenJLPT 文法點 ID 與既有文法衝突：${id}`);
    openJlptIds.add(id);

    const examples = entry.examples.map((example) => {
      grammarExampleCount += 1;
      let furigana = example.furigana;
      if (!furigana) {
        furigana = example.ja;
        grammarFuriganaFallback += 1;
      }
      return { japanese: example.ja, furigana, chinese: '', context: tagsZh.join('・') };
    });

    return {
      id,
      islandId: 'openjlpt-grammar',
      pattern,
      jlptLevel: level.toUpperCase(),
      connection,
      nuanceTags: tagsZh,
      meaningZh: gloss,
      explanationZh: `「${pattern}」${gloss.startsWith('表示') ? gloss : `表示「${gloss}」`}。接續：${connection}。${tagsZh.length ? `語氣標籤：${tagsZh.join('・')}。` : ''}`,
      comparisonNote: `常見語氣與語域：${tagsZh.join('・') || '一般用法'}`,
      restrictions: '',
      examples,
      relatedIds: (legacyGrammarIndex.get(normalizePattern(entry.pattern)) ?? []).map((item) => item.id),
    };
  });

  grammarLevelCounts[level.toUpperCase()] = items.length;
  const file = `// 本檔由 scripts/import-open-data.mjs 自動產生，請勿手動編輯。
// 資料來源：evanclan/OpenJLPT — data/json/grammar/${level}.json（CC BY-SA 4.0）
// 中文釋義、接續與語氣標籤為本專案整理之繁體中文教材內容。
import type { GrammarItem } from '../../../types';

export const grammars: GrammarItem[] = ${JSON.stringify(items, null, 2)};
`;
  fs.writeFileSync(path.join(GRAMMAR_DIR, `${level}.ts`), file);
}

const openJlptTotal = Object.values(grammarLevelCounts).reduce((sum, count) => sum + count, 0);
if (openJlptTotal < 500) throw new Error(`OpenJLPT 文法點僅 ${openJlptTotal} 筆，未達 500 筆門檻`);
console.log(`✅ src/data/grammars/openjlpt/：${openJlptTotal} 個文法點（${OPENJLPT_LEVELS.map((level) => `${level.toUpperCase()}×${grammarLevelCounts[level.toUpperCase()]}`).join('、')}）`);
console.log(`   例句 ${grammarExampleCount} 句（${grammarFuriganaFallback} 句無假名標註，已用原句補位）`);

/* ------------------------------------------------------------------ *
 * 5. 卡啦 OK 歌詞與動詞歌牌詞條的高低音（pitch accent）
 * ------------------------------------------------------------------ */

const pitchAccentData = readJson('japanese-language-data/pitch-accent.json');
if (pitchAccentData?.metadata?.license !== 'CC-BY-SA 4.0') {
  throw new Error('pitch-accent.json 授權不是 CC-BY-SA 4.0，請確認來源後再匯入');
}

const SMALL_KANA = new Set([...'ぁぃぅぇぉゃゅょゎァィゥェォャュョヮヵヶ']);

/** 讀音正規化：片假名轉平假名，並去掉空白與標點。 */
function normalizePitchReading(source) {
  return source
    .replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/[。、！？!?,.・\s「」『』〜~～]/g, '');
}

/** 促音、撥音、長音各算一拍；拗音（ゃゅょ等）與前一拍合併。 */
function splitMorae(reading) {
  const morae = [];
  for (const char of normalizePitchReading(reading)) {
    if (SMALL_KANA.has(char) && morae.length > 0) morae[morae.length - 1] += char;
    else morae.push(char);
  }
  return morae;
}

function classifyPitchAccent(accentNucleus, moraCount) {
  if (!Number.isInteger(moraCount) || moraCount <= 0) return null;
  if (!Number.isInteger(accentNucleus) || accentNucleus < 0) return null;
  const position = Math.min(accentNucleus, moraCount);
  if (position === 0) return 'heiban';
  if (position === 1) return 'atamadaka';
  if (position === moraCount) return 'odaka';
  return 'nakadaka';
}

const isKanaOnly = (value) => /^[\u3040-\u30ff\u30fc]+$/.test(value);

/** 只建立「詞條＋讀音」完全相符的索引；不以同音詞或讀音回推，避免猜測。 */
const pitchLookup = new Map();
for (const entry of pitchAccentData.entries) {
  const reading = entry.reading || (isKanaOnly(entry.word) ? entry.word : '');
  if (!reading) continue;
  const positions = [...new Set(entry.pitch_positions ?? [])]
    .filter((position) => Number.isInteger(position) && position >= 0);
  if (positions.length === 0) continue;
  const key = `${entry.word}|${normalizePitchReading(reading)}`;
  const previous = pitchLookup.get(key);
  if (previous) {
    previous.variants = [...new Set([...previous.variants, ...positions])].sort((a, b) => a - b);
    continue;
  }
  pitchLookup.set(key, {
    word: entry.word,
    reading: normalizePitchReading(reading),
    accentNucleus: positions[0],
    moraCount: entry.mora_count ?? null,
    variants: positions,
  });
}
if (pitchLookup.size === 0) throw new Error('pitch-accent.json 沒有任何可用的高低音詞條');

const karaokeSource = fs.readFileSync(path.join(SRC_DIR, 'karaokeSongs.ts'), 'utf8');
const karaokeWords = [...karaokeSource.matchAll(/\{\s*jp:\s*'([^']+)',\s*kana:\s*'([^']+)'/g)]
  .map((match) => ({ word: match[1], reading: match[2], source: 'karaoke' }));

const vocabularyWords = verbEntries.map((entry) => ({
  word: entry.dictionary,
  reading: entry.reading,
  source: 'vocabulary',
}));

const pitchCandidates = new Map();
for (const candidate of [...karaokeWords, ...vocabularyWords]) {
  const word = candidate.word.trim();
  const reading = normalizePitchReading(candidate.reading);
  if (!word || !reading) continue;
  const key = `${word}|${reading}`;
  const existing = pitchCandidates.get(key);
  if (existing) {
    if (!existing.sources.includes(candidate.source)) existing.sources.push(candidate.source);
  } else {
    pitchCandidates.set(key, { word, reading, sources: [candidate.source] });
  }
}

const pitchEntries = [...pitchCandidates.values()]
  .map((candidate) => {
    const source = pitchLookup.get(`${candidate.word}|${candidate.reading}`) ?? null;
    const accentNucleus = source?.accentNucleus ?? null;
    const moraCount = source?.moraCount ?? null;
    if (moraCount !== null && splitMorae(candidate.reading).length !== moraCount) {
      throw new Error(`pitch accent 拍數不一致：${candidate.word}（${candidate.reading}）資料 ${moraCount} 拍`);
    }
    return {
      word: candidate.word,
      reading: candidate.reading,
      accentNucleus,
      accentKind: accentNucleus === null ? null : classifyPitchAccent(accentNucleus, moraCount),
      moraCount,
      variants: source?.variants ?? [],
      sources: candidate.sources,
    };
  })
  .sort((a, b) => (a.word < b.word ? -1 : a.word > b.word ? 1 : a.reading < b.reading ? -1 : a.reading > b.reading ? 1 : 0));

const pitchFile = `// 本檔由 scripts/import-open-data.mjs 自動產生，請勿手動編輯。
// 資料來源：jkindrix/japanese-language-data — data/enrichment/pitch-accent.json（CC BY-SA 4.0）
// 原始資料：Kanjium（mifunetoshiro）— https://github.com/mifunetoshiro/kanjium（CC BY-SA 4.0）
// 僅匯入卡啦 OK 歌詞與《動詞歌牌道場》實際使用的詞條；查不到的詞條 accentNucleus／accentKind 留 null，不以讀音猜測。
export type PitchAccentKind = 'heiban' | 'atamadaka' | 'nakadaka' | 'odaka';

export interface PitchAccentEntry {
  /** 詞條（與歌詞／動詞資料的寫法一致） */
  word: string;
  /** 正規化為平假名的讀音 */
  reading: string;
  /** 重音核位置：0＝平板型，N＝第 N 拍後下降；查不到時為 null */
  accentNucleus: number | null;
  /** 高低型別；查不到時為 null */
  accentKind: PitchAccentKind | null;
  /** 拍數（モーラ數）；查不到時為 null */
  moraCount: number | null;
  /** 資料集提供的其他可行重音核 */
  variants: number[];
  /** 使用來源：karaoke＝歌詞核心詞、vocabulary＝動詞歌牌單字 */
  sources: string[];
}

export const PITCH_ACCENT_ENTRIES: PitchAccentEntry[] = ${JSON.stringify(pitchEntries, null, 2)};
`;
fs.writeFileSync(path.join(SRC_DIR, 'pitchAccent.ts'), pitchFile);

const pitchFound = pitchEntries.filter((entry) => entry.accentNucleus !== null).length;
const pitchMissing = pitchEntries.length - pitchFound;
console.log(`✅ src/data/pitchAccent.ts：${pitchEntries.length} 個實際使用詞條（${pitchFound} 有重音資料、${pitchMissing} 查不到留空）`);

console.log('🎉 開源資料匯入完成。');
