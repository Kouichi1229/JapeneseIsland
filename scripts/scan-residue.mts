import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { resolveEnglishText } from '../src/i18n/translate';

const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;

const dirs = process.argv.slice(2);
function walk(dir: string): string[] {
  let out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out = out.concat(walk(p));
    else if (/\.(tsx?|mts)$/.test(p) && !p.includes('/tests/')) out.push(p);
  }
  return out;
}
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

function candidates(source: string): string[] {
  const out: string[] = [];
  for (const m of source.matchAll(/>([^<>]*)</g)) out.push(m[1]);
  for (const m of source.matchAll(/(['"`])((?:(?!\1).)*)\1/g)) out.push(m[2]);
  return out.map((v) => v.trim()).filter(Boolean);
}

function resolves(text: string): boolean {
  if (resolveEnglishText(text) !== null) return true;
  const sample = text.replace(/\$\{[^}]*\}/g, 'X').replace(/\{[^}]*\}/g, 'X');
  return sample !== text && resolveEnglishText(sample) !== null;
}

function unresolved(text: string): boolean {
  if (!HAN.test(text) || KANA.test(text)) return false;
  const shape = text.replace(/\{[^}]*\}/g, 'X').replace(/\$\{[^}]*\}/g, 'X').replace(/\s+/g, ' ').trim();
  if (!HAN.test(shape)) return false;
  return !resolves(shape);
}

const seen = new Set<string>();
const files: string[] = [];
for (const dir of dirs) {
  if (statSync(dir).isDirectory()) files.push(...walk(dir));
  else files.push(dir);
}
{
  for (const file of files) {
    const src = stripComments(readFileSync(file, 'utf8'));
    for (const c of candidates(src)) {
      if (unresolved(c)) {
        const key = `${file}: ${c.replace(/\s+/g, ' ').trim()}`;
        if (!seen.has(key)) { seen.add(key); console.log(key); }
      }
    }
  }
}
