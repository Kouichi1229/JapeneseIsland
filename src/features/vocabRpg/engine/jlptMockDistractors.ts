/**
 * JLPT 模擬試卷干擾項生成器（純函式，禁 React／Three.js）。
 *
 * 複用 OpenJLPT + AnchorI/jlpt-kanji-dictionary 產生的 `KANA_ORIGIN_READINGS`、
 * `SIMILAR_KANJI_GROUPS` 與 `posFamilyOf`，針對不同大題產生高擬真干擾項：
 * 1. 漢字読み：結合音訓讀變異（濁音、長音、促音、拗音、同字異音）與同級別同長度假名。
 * 2. 表記：結合形近字替換、同音異義漢字、同漢字組詞。
 * 3. 文脈規定：優先挑選同詞性家族的同級別單字，確保文法接續成立、全憑語意辨析。
 */
import { KANA_ORIGIN_READINGS } from '../../../data/kanaKanjiReadings';
import { SIMILAR_KANJI_GROUPS, homophoneWords, similarKanjiWords } from '../../../data/vocabRpg/kanjiDistractors';
import type { VocabRpgWord } from '../../../data/vocabRpg/types';
import { deterministicShuffle } from '../../quiz/engine/optionShuffler';
import { posFamilyOf } from './exampleDistractors';

const HAN = /[\u3400-\u9fff]/;

const DAKUTEN_PAIRS: readonly [string, string][] = [
  ['か', 'が'], ['き', 'ぎ'], ['く', 'ぐ'], ['け', 'げ'], ['こ', 'ご'],
  ['さ', 'ざ'], ['し', 'じ'], ['す', 'ず'], ['せ', 'ぜ'], ['そ', 'ぞ'],
  ['た', 'だ'], ['ち', 'ぢ'], ['つ', 'づ'], ['て', 'で'], ['と', 'ど'],
  ['は', 'ば'], ['ひ', 'び'], ['ふ', 'ぶ'], ['へ', 'べ'], ['ほ', 'ぼ'],
  ['は', 'ぱ'], ['ひ', 'ぴ'], ['ふ', 'ぷ'], ['へ', 'ぺ'], ['ほ', 'ぽ'],
];

const DAKUTEN_MAP = (() => {
  const map = new Map<string, string[]>();
  for (const [a, b] of DAKUTEN_PAIRS) {
    map.set(a, [...(map.get(a) ?? []), b]);
    map.set(b, [...(map.get(b) ?? []), a]);
  }
  return map;
})();

const SIMILAR_KANJI_MAP = (() => {
  const map = new Map<string, string[]>();
  for (const group of SIMILAR_KANJI_GROUPS) {
    for (const ch of group) {
      const list = map.get(ch) ?? [];
      for (const other of group) {
        if (other !== ch && !list.includes(other)) list.push(other);
      }
      map.set(ch, list);
    }
  }
  return map;
})();

function katakanaToHiragana(input: string): string {
  return [...input].map((ch) => {
    const code = ch.charCodeAt(0);
    return code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : ch;
  }).join('');
}

function cleanKanaReading(raw: string): string {
  return katakanaToHiragana(raw.split('.')[0] ?? '').replace(/[^ぁ-んー]/g, '');
}

/** 依漢字字典音訓讀與日語音韻規律，產生易混淆假名變體。 */
function mutateReadingVariants(word: string, reading: string): string[] {
  const out: string[] = [];
  const push = (v: string) => {
    if (v && v !== reading && v.length >= 2 && !out.includes(v)) out.push(v);
  };

  // 1. 來自 OpenJLPT / jlpt-kanji-dictionary 的單字音訓讀替換
  const chars = [...word].filter((c) => HAN.test(c));
  if (chars.length >= 1) {
    const firstInfo = KANA_ORIGIN_READINGS[chars[0]];
    if (firstInfo) {
      const alts = [...firstInfo.on, ...firstInfo.kun].map(cleanKanaReading).filter(Boolean);
      for (const alt of alts) {
        if (chars.length === 1 && reading.length > alt.length) {
          push(alt + reading.slice(1));
        } else if (reading.length >= 3) {
          push(alt + reading.slice(Math.min(2, reading.length - 1)));
        }
      }
    }
  }

  // 2. 濁音／半濁音互換（連濁・清濁陷阱）
  const arr = [...reading];
  for (let i = 0; i < arr.length; i += 1) {
    for (const alt of DAKUTEN_MAP.get(arr[i]) ?? []) {
      const copy = [...arr];
      copy[i] = alt;
      push(copy.join(''));
    }
  }

  // 3. 長音「う」增減與促音「っ」變異
  if (reading.includes('う')) push(reading.replace('う', ''));
  if (reading.includes('い')) push(reading.replace('い', 'う'));
  if (reading.includes('っ')) push(reading.replace('っ', 'つ'));
  if (reading.length >= 3 && !reading.includes('っ')) {
    push(reading[0] + 'っ' + reading.slice(1));
  }
  if (reading.endsWith('う')) push(reading.slice(0, -1));
  if (!reading.endsWith('う') && reading.length >= 2) push(reading + 'う');

  return out;
}

/** 產生 3 個「漢字読み」易混淆假名干擾項。 */
export function generateKanjiReadingDistractors(
  target: VocabRpgWord,
  pool: readonly VocabRpgWord[],
  seed: string,
): string[] {
  const picked: string[] = [];
  const used = new Set<string>([target.reading]);
  const add = (r: string) => {
    if (!r || used.has(r) || picked.length >= 3) return;
    used.add(r);
    picked.push(r);
  };

  const variants = deterministicShuffle(mutateReadingVariants(target.word, target.reading), `${seed}:var`);
  variants.forEach(add);

  // 補齊：優先挑與目標讀音長度相近（±1）且同詞池的假名
  const sameLen = deterministicShuffle(
    pool.filter((w) => w.id !== target.id && Math.abs(w.reading.length - target.reading.length) <= 1),
    `${seed}:len`,
  );
  for (const w of sameLen) add(w.reading);

  for (const w of deterministicShuffle(pool, `${seed}:fallback`)) add(w.reading);
  return picked;
}

/** 產生 3 個「表記（漢字寫法）」形似／同音干擾項。 */
export function generateKanjiWritingDistractors(
  target: VocabRpgWord,
  pool: readonly VocabRpgWord[],
  seed: string,
): string[] {
  const picked: string[] = [];
  const used = new Set<string>([target.word]);
  const add = (w: string) => {
    if (!w || used.has(w) || !HAN.test(w) || picked.length >= 3) return;
    used.add(w);
    picked.push(w);
  };

  // 1. 同音異義詞（最高品質干擾）
  for (const h of deterministicShuffle(homophoneWords(target, pool), `${seed}:homo`)) {
    add(h.word);
  }

  // 2. 形近字替換目標詞中的某個漢字
  const chars = [...target.word];
  for (let i = 0; i < chars.length; i += 1) {
    if (!HAN.test(chars[i])) continue;
    for (const near of SIMILAR_KANJI_MAP.get(chars[i]) ?? []) {
      const copy = [...chars];
      copy[i] = near;
      add(copy.join(''));
    }
  }

  // 3. 同詞池內的形近詞或共用漢字詞
  for (const s of deterministicShuffle(similarKanjiWords(target, pool), `${seed}:sim`)) {
    add(s.word);
  }

  // 4. 同詞性同級別漢字詞補齊
  const targetFamily = posFamilyOf(target);
  const samePos = deterministicShuffle(
    pool.filter((w) => w.id !== target.id && HAN.test(w.word) && posFamilyOf(w) === targetFamily),
    `${seed}:pos`,
  );
  for (const w of samePos) add(w.word);
  for (const w of deterministicShuffle(pool, `${seed}:fb`)) add(w.word);
  return picked;
}

/** 產生 3 個「文脈規定（語意填空）」同詞性干擾項。 */
export function generateContextClozeDistractors(
  target: VocabRpgWord,
  pool: readonly VocabRpgWord[],
  seed: string,
): VocabRpgWord[] {
  const family = posFamilyOf(target);
  const samePos = deterministicShuffle(
    pool.filter((w) => w.id !== target.id && w.word !== target.word && posFamilyOf(w) === family),
    `${seed}:cloze-pos`,
  );
  const rest = deterministicShuffle(
    pool.filter((w) => w.id !== target.id && w.word !== target.word && posFamilyOf(w) !== family),
    `${seed}:cloze-rest`,
  );
  const picked: VocabRpgWord[] = [];
  const used = new Set<string>([target.word]);
  for (const candidate of [...samePos, ...rest]) {
    if (used.has(candidate.word)) continue;
    used.add(candidate.word);
    picked.push(candidate);
    if (picked.length >= 3) break;
  }
  return picked;
}
