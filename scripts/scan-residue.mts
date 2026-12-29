/**
 * English-mode residue scanner.
 *
 * Usage: npx tsx scripts/scan-residue.mts [dir-or-file...]
 *
 * Reports Chinese-only JSX text and attribute literals in `.tsx` files that the
 * runtime DOM bridge cannot resolve to English. Japanese-learning content (kana
 * or kanji mixed with kana) and decorative hanko/hanafuda/shop-sign glyphs are
 * skipped by design. Non-JSX `.ts` copy maps and `t()` keys are covered by
 * `scan-tkeys.mts` and their locale tests instead.
 *
 * Prints one `file: text` line per unresolved literal and exits non-zero when
 * anything is left.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { resolveEnglishText } from '../src/i18n/translate';

const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;

/** Decorative Japanese labels that stay Japanese in English mode. */
const JAPANESE_UI_ALLOWLIST = new Set([
  '狐', '兜', '冠', '桶', '柴', '鳥', '鹿', '蟹', '椿',
  '松', '竹', '梅', '櫻', '月', '楓', '花',
  '届', '私', '我', '朱', '印', '礼', '型', '吉',
  '封', '魔', '退', '散', '百', '目', '酒',
  '団子', '祭', '茶', '和', '菓', '子',
  '沖縄到着記念', '沖縄旅行',
  '首里城公園', '奉神門', '御差床', '首里城 正殿',
]);

function walk(dir: string): string[] {
  let out: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out = out.concat(walk(path));
    else if (path.endsWith('.tsx') && !path.includes('/tests/')) out.push(path);
  }
  return out;
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

/** Per-line extraction avoids treating whole minified JSX blocks as one string. */
function candidatesIn(source: string): string[] {
  const candidates: string[] = [];
  for (const line of source.split('\n')) {
    for (const match of line.matchAll(/>([^<>{}]+)</g)) candidates.push(match[1]);
    for (const match of line.matchAll(/(['"`])((?:(?!\1).)*)\1/g)) candidates.push(match[2]);
  }
  return candidates.map((value) => value.trim()).filter(Boolean);
}

function hasChineseOnly(value: string): boolean {
  return HAN.test(value) && !KANA.test(value);
}

function resolves(value: string): boolean {
  const english = resolveEnglishText(value);
  return english !== null && !hasChineseOnly(english);
}

function unresolvedCandidate(text: string): boolean {
  if (!hasChineseOnly(text) || JAPANESE_UI_ALLOWLIST.has(text)) return false;
  if (text.includes('t(')) return false;
  if (!text.includes('${')) return !resolves(text);

  const sample = text.replace(/\$\{[^}]*\}/g, '{}');
  if (resolves(sample)) return false;
  const fragments = [text.replace(/\$\{[^}]*\}/g, ' ')];
  for (const match of text.matchAll(/(['"])([^'"]*)\1/g)) fragments.push(match[2]);
  return fragments.some((fragment) => hasChineseOnly(fragment.trim()) && !resolves(fragment.trim()));
}

const targets = process.argv.slice(2);
if (!targets.length) {
  console.error('Usage: npx tsx scripts/scan-residue.mts <dir-or-file...>');
  process.exit(2);
}

const files = targets.flatMap((target) => statSync(target).isDirectory() ? walk(target) : [target])
  .filter((file) => file.endsWith('.tsx'));
const seen = new Set<string>();
for (const file of files) {
  const source = stripComments(readFileSync(file, 'utf8'));
  for (const candidate of candidatesIn(source)) {
    if (!unresolvedCandidate(candidate)) continue;
    const key = `${file}: ${candidate.replace(/\s+/g, ' ').trim()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    console.log(key);
  }
}
process.exit(seen.size > 0 ? 1 : 0);
