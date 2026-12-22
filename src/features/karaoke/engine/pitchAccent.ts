/**
 * 日語高低音（pitch accent）純邏輯。
 *
 * 資料由 scripts/import-open-data.mjs 產生：重音核 0 代表平板型，
 * N 代表第 N 拍後下降。這裡只做「重音核 → 每拍高低序列」的轉換，
 * 以及詞條＋讀音的完全比對；查不到就回傳 null，不以同音詞猜測。
 */

import {
  PITCH_ACCENT_ENTRIES,
  type PitchAccentEntry,
  type PitchAccentKind,
} from '../../../data/pitchAccent';

export const PITCH_ACCENT_KIND_LABELS: Record<PitchAccentKind, string> = {
  heiban: '平板型',
  atamadaka: '頭高型',
  nakadaka: '中高型',
  odaka: '尾高型',
};

const SMALL_KANA = new Set([...'ぁぃぅぇぉゃゅょゎァィゥェォャュョヮヵヶ']);
const STRIP_PATTERN = /[。、！？!?,.・\s「」『』〜~～]/g;

/** 讀音正規化：片假名轉平假名，並去掉空白與標點。 */
export function normalizePitchReading(source: string): string {
  return source
    .replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(STRIP_PATTERN, '');
}

/** 促音、撥音、長音各算一拍；拗音（ゃゅょ等）與前一拍合併。 */
export function splitMorae(reading: string): string[] {
  const morae: string[] = [];
  for (const char of normalizePitchReading(reading)) {
    if (SMALL_KANA.has(char) && morae.length > 0) morae[morae.length - 1] += char;
    else morae.push(char);
  }
  return morae;
}

/**
 * 重音核位置 → 高低型別。
 * 0＝平板型、1＝頭高型、N＝尾高型、其餘為中高型；拍數或重音核無效時回傳 null。
 */
export function classifyPitchAccent(
  accentNucleus: number,
  moraCount: number,
): PitchAccentKind | null {
  if (!Number.isInteger(moraCount) || moraCount <= 0) return null;
  if (!Number.isInteger(accentNucleus) || accentNucleus < 0) return null;
  const position = Math.min(accentNucleus, moraCount);
  if (position === 0) return 'heiban';
  if (position === 1) return 'atamadaka';
  if (position === moraCount) return 'odaka';
  return 'nakadaka';
}

/**
 * 重音核位置 → 每拍高低序列（true＝高音、false＝低音）。
 *
 * 平板型與尾高型的詞內序列同為「低＋高…高」，差別在後接助詞的高低，
 * 因此另以 accentKind 區分；本函式只回傳詞內序列。
 */
export function accentNucleusToHighLow(accentNucleus: number, moraCount: number): boolean[] {
  if (!Number.isInteger(moraCount) || moraCount <= 0) return [];
  if (!Number.isFinite(accentNucleus)) return [];
  const position = Math.max(0, Math.min(Math.trunc(accentNucleus), moraCount));
  if (position === 0) {
    return Array.from({ length: moraCount }, (_, index) => index > 0);
  }
  if (position === 1) {
    return Array.from({ length: moraCount }, (_, index) => index === 0);
  }
  return Array.from({ length: moraCount }, (_, index) => index >= 1 && index < position);
}

const PITCH_ACCENT_LOOKUP = new Map(
  PITCH_ACCENT_ENTRIES.map((entry) => [`${entry.word}|${entry.reading}`, entry]),
);

/** 以詞條＋讀音完全比對；找不到或資料留空時回傳 null。 */
export function findPitchAccent(word: string, reading: string): PitchAccentEntry | null {
  return PITCH_ACCENT_LOOKUP.get(`${word}|${normalizePitchReading(reading)}`) ?? null;
}

/** 取得詞條的高低位元序列；資料留空時回傳 null。 */
export function pitchAccentHighLow(entry: PitchAccentEntry | null): boolean[] | null {
  if (!entry || entry.accentNucleus === null || entry.moraCount === null) return null;
  return accentNucleusToHighLow(entry.accentNucleus, entry.moraCount);
}

/** 供 aria-label／tooltip 使用的完整描述。 */
export function describePitchAccent(entry: PitchAccentEntry | null): string {
  if (!entry || entry.accentNucleus === null || entry.accentKind === null) return '';
  const kind = PITCH_ACCENT_KIND_LABELS[entry.accentKind];
  const pattern = (pitchAccentHighLow(entry) ?? []).map((high) => (high ? '高' : '低')).join('・');
  const nucleus = entry.accentNucleus === 0 ? '平板' : `重音核 ${entry.accentNucleus} 拍`;
  return `${entry.word}（${entry.reading}）${kind}・${nucleus}：${pattern}`;
}
