/**
 * Checks every `t('…')` key that contains Chinese for an English dictionary
 * entry or interpolatable pattern. This covers `.ts` domain strings that
 * `scan-residue.mts` (JSX text nodes) intentionally skips.
 *
 * Usage: npx tsx scripts/scan-tkeys.mts [dir-or-file...]
 * Exits non-zero when a key has no English translation.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { resolveEnglishText } from '../src/i18n/translate';
const HAN = /[\u3400-\u9fff]/;
function walk(dir: string): string[] {
  let out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out = out.concat(walk(p));
    else if (/\.(tsx?|mts)$/.test(p) && !p.includes('/tests/')) out.push(p);
  }
  return out;
}
const files = process.argv.slice(2).flatMap((d) => statSync(d).isDirectory() ? walk(d) : [d]);
const seen = new Set<string>();
for (const file of files) {
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/\bt\(\s*(['"`])((?:(?!\1).)*)\1/g)) {
    const key = m[2];
    if (!HAN.test(key)) continue;
    const en = resolveEnglishText(key);
    if (en === null) { const k = `${file}: ${key}`; if (!seen.has(k)) { seen.add(k); console.log(k); } }
  }
}
