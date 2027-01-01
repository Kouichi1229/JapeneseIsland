import { DEFAULT_LOCALE } from './config';
import { en } from './dictionaries/en';
import { loveCgEn } from './dictionaries/loveCg.en';
import { changelogV29En } from './content/changelog.v29.en';
import { changelogV210En } from './content/changelog.v210.en';
import { changelogV211En } from './content/changelog.v211.en';
import { zhTW } from './dictionaries/zh-TW';
import type { ActiveLocale, Locale, TranslationVars } from './types';

for (const [key, value] of Object.entries(loveCgEn)) {
  if (!(key in en)) en[key] = value;
}

for (const [key, value] of Object.entries(changelogV29En)) {
  if (!(key in en)) en[key] = value;
}

for (const [key, value] of Object.entries(changelogV210En)) {
  if (!(key in en)) en[key] = value;
}

for (const [key, value] of Object.entries(changelogV211En)) {
  if (!(key in en)) en[key] = value;
}

const missingKeys = new Set<string>();
const HAN = /[\u3400-\u9fff]/;

/** Keys that were requested in English but are absent from the English dictionary. */
export function getMissingTranslationKeys(): string[] {
  return [...missingKeys].sort();
}

export function resetMissingTranslationKeys(): void {
  missingKeys.clear();
}

export function hasEnglishTranslation(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(en, key);
}

export function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole
  ));
}

interface TemplatePattern {
  regex: RegExp;
  template: string;
  names: string[];
  literalLength: number;
}

let patterns: TemplatePattern[] | null = null;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function compilePatterns(): TemplatePattern[] {
  const compiled: TemplatePattern[] = [];
  for (const [key, value] of Object.entries(en)) {
    if (!key.includes('{') || !HAN.test(key)) continue;
    const parts = normalized(key).split(/(\{\w+\})/).filter(Boolean);
    const names: string[] = [];
    let source = '';
    let literalLength = 0;
    for (const part of parts) {
      const placeholder = /^\{(\w+)\}$/.exec(part);
      if (placeholder) {
        names.push(placeholder[1]);
        source += '(.+?)';
      } else {
        source += escapeRegExp(part);
        literalLength += part.length;
      }
    }
    if (!names.length) continue;
    compiled.push({ regex: new RegExp(`^${source}$`), template: value, names, literalLength });
  }
  // Prefer the most specific source text when several patterns could match.
  return compiled.sort((a, b) => b.literalLength - a.literalLength);
}

function matchPattern(text: string): TemplatePattern | null {
  patterns ??= compilePatterns();
  for (const pattern of patterns) {
    if (pattern.regex.test(text)) return pattern;
  }
  return null;
}

function normalized(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

/**
 * Resolve any Chinese source text to English, including text composed at
 * runtime. Returns null when no translation exists so callers can leave
 * Japanese content and unknown strings untouched.
 */
export function resolveEnglishText(value: string): string | null {
  if (!value || !HAN.test(value)) return null;
  const text = normalized(value);
  const direct = en[value] ?? en[text];
  if (direct !== undefined) return direct;

  const pattern = matchPattern(text);
  if (!pattern) return null;
  const match = pattern.regex.exec(text);
  if (!match) return null;

  const vars: TranslationVars = {};
  pattern.names.forEach((name, index) => {
    const raw = match[index + 1] ?? '';
    vars[name] = resolveEnglishText(raw) ?? raw;
  });
  return interpolate(pattern.template, vars);
}

/**
 * Resolve a UI string. English falls back to Chinese (never to a raw key) so a
 * missing translation is visible in review but does not break the page.
 */
export function translate(locale: Locale, key: string, vars?: TranslationVars): string {
  if (locale === 'en') {
    const value = en[key];
    if (value === undefined && !matchPattern(normalized(key))) missingKeys.add(key);
    return interpolate(value ?? zhTW[key] ?? key, vars);
  }
  return interpolate(zhTW[key] ?? key, vars);
}

export function localeOrDefault(locale: string | null | undefined): ActiveLocale {
  return locale === 'en' ? 'en' : DEFAULT_LOCALE;
}
