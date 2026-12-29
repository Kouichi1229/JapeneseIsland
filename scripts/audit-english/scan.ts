/**
 * English-mode DOM audit: browser-side DOM collection.
 */

import type { Page } from 'playwright-core';
import type { SampleSource } from './types';

export interface RawTextSample {
  text: string;
  source: SampleSource;
  tag: string;
  selector: string;
  lang: string | null;
  japaneseAncestor: boolean;
  inDialog: boolean;
}

export interface CollectedSamples {
  samples: RawTextSample[];
  truncated: boolean;
}

const MAX_SAMPLES = 8000;

/** Wait for web fonts and two animation frames so layout/screenshot are stable. */
export async function waitForSettled(page: Page): Promise<void> {
  await page.evaluate(async () => {
    try {
      await document.fonts.ready;
    } catch {
      /* Font loading is best-effort. */
    }
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
}

export async function collectTextSamples(page: Page, hanSource: string): Promise<CollectedSamples> {
  return page.evaluate((input: { hanPatternSource: string; maxSamples: number }) => {
    const HAN = new RegExp(input.hanPatternSource);
    const samples: RawTextSample[] = [];
    let truncated = false;

    const isVisible = (element: Element): boolean => {
      const rect = element.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return false;
      const style = window.getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      return Number(style.opacity) !== 0;
    };

    const selectorOf = (element: Element): string => {
      const parts: string[] = [];
      let current: Element | null = element;
      while (current && current !== document.body && parts.length < 4) {
        const id = current.id ? `#${current.id}` : '';
        const classes = Array.from(current.classList).slice(0, 2).map((name) => `.${name}`).join('');
        parts.unshift(`${current.tagName.toLowerCase()}${id}${classes}`);
        current = current.parentElement;
      }
      return parts.join(' > ');
    };

    const isJapanese = (element: Element): boolean =>
      Boolean(element.closest('[lang="ja"], [data-japanese], .font-jp'));

    const push = (raw: string, source: SampleSource, element: Element): void => {
      if (samples.length >= input.maxSamples) {
        truncated = true;
        return;
      }
      if (!HAN.test(raw)) return;
      const dialog = element.closest('[role="dialog"]');
      samples.push({
        text: raw,
        source,
        tag: element.tagName.toLowerCase(),
        selector: selectorOf(element),
        lang: element.closest('[lang]')?.getAttribute('lang') ?? null,
        japaneseAncestor: isJapanese(element),
        inDialog: Boolean(dialog),
      });
    };

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      const element = node.parentElement;
      if (!element) continue;
      if (element.closest('script,style,noscript,template,canvas')) continue;
      if (!isVisible(element)) continue;
      push(node.textContent ?? '', 'text', element);
    }

    for (const attribute of ['aria-label', 'title', 'alt', 'placeholder'] as const) {
      for (const element of Array.from(document.querySelectorAll(`[${attribute}]`))) {
        const value = element.getAttribute(attribute);
        if (!value) continue;
        if (!isVisible(element)) continue;
        push(value, attribute, element);
      }
    }

    if (document.title && HAN.test(document.title)) {
      samples.push({
        text: document.title,
        source: 'document-title',
        tag: 'title',
        selector: 'document.title',
        lang: null,
        japaneseAncestor: false,
        inDialog: false,
      });
    }

    return { samples, truncated };
  }, { hanPatternSource: hanSource, maxSamples: MAX_SAMPLES });
}

export async function collectVisibleDialogs(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('[role="dialog"]'))
      .filter((dialog) => {
        const rect = dialog.getBoundingClientRect();
        const style = window.getComputedStyle(dialog);
        return rect.width > 1 && rect.height > 1 && style.display !== 'none' && style.visibility !== 'hidden';
      })
      .map((dialog) => {
        const labelledBy = dialog.getAttribute('aria-labelledby');
        const labelled = labelledBy ? document.getElementById(labelledBy)?.textContent?.trim() : '';
        return (
          dialog.getAttribute('aria-label')
          || labelled
          || dialog.querySelector('h1,h2,h3')?.textContent?.trim()
          || dialog.className
          || dialog.tagName.toLowerCase()
        );
      }),
  );
}
