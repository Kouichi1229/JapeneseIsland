'use client';

import { useEffect } from 'react';
import { useI18n } from './LocaleProvider';
import { hasEnglishTranslation, translate } from './translate';

/**
 * Transitional bridge for strings that have not been moved to `t()` yet.
 *
 * It only swaps exact dictionary matches, never invents text. Japanese subtrees
 * (`lang="ja"`) and anything marked `data-i18n-skip` are left untouched. When a
 * string is missing from the English dictionary it stays in Chinese and is
 * recorded by `translate()` for the i18n coverage test.
 */
const originals = new WeakMap<Text, string>();
const attributeOriginals = new WeakMap<Element, Map<string, string>>();
const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'] as const;
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA']);

function elementOf(node: Node): Element | null {
  return node.nodeType === Node.ELEMENT_NODE ? node as Element : node.parentElement;
}

function shouldSkip(node: Node): boolean {
  const element = elementOf(node);
  if (!element) return true;
  if (element.closest('[lang="ja"], [data-i18n-skip]')) return true;
  return SKIP_TAGS.has(element.tagName);
}

function englishFor(value: string): string | null {
  if (!/[\u3400-\u9fff]/.test(value)) return null;
  const normalized = value.replace(/\s+/g, ' ').trim();
  const key = hasEnglishTranslation(value) ? value : normalized;
  if (!hasEnglishTranslation(key)) {
    // Record the gap for the coverage report without changing the visible text.
    translate('en', key);
    return null;
  }
  return translate('en', key);
}

function translateText(node: Text) {
  if (shouldSkip(node)) return;
  const current = node.nodeValue ?? '';
  const leading = current.match(/^\s*/)?.[0] ?? '';
  const trailing = current.match(/\s*$/)?.[0] ?? '';
  const core = current.slice(leading.length, current.length - trailing.length);
  if (!core) return;

  const stored = originals.get(node);
  if (stored !== undefined) {
    const storedEnglish = englishFor(stored);
    const expected = storedEnglish === null ? stored : `${leading}${storedEnglish}${trailing}`;
    if (current === stored) {
      // React re-rendered the original source over our translation.
      node.nodeValue = expected;
      return;
    }
    if (current === expected) return;
    originals.delete(node);
  }

  const english = englishFor(core);
  if (english === null || english === core) return;
  originals.set(node, current);
  node.nodeValue = `${leading}${english}${trailing}`;
}

function translateAttribute(element: Element, name: string) {
  if (shouldSkip(element)) return;
  const current = element.getAttribute(name);
  if (!current) return;
  const stored = attributeOriginals.get(element)?.get(name);
  if (stored !== undefined && current !== stored && current !== englishFor(stored)) {
    const map = attributeOriginals.get(element);
    map?.delete(name);
  }
  if (attributeOriginals.get(element)?.has(name)) return;
  const english = englishFor(current);
  if (english === null || english === current) return;
  const map = attributeOriginals.get(element) ?? new Map<string, string>();
  map.set(name, current);
  attributeOriginals.set(element, map);
  element.setAttribute(name, english);
}

function walk(root: Node, visitText: (node: Text) => void, visitElement: (element: Element) => void) {
  if (root.nodeType === Node.TEXT_NODE) {
    visitText(root as Text);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
  const element = root.nodeType === Node.ELEMENT_NODE ? root as Element : null;
  if (element) visitElement(element);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let next = walker.nextNode();
  while (next) {
    if (next.nodeType === Node.TEXT_NODE) visitText(next as Text);
    else visitElement(next as Element);
    next = walker.nextNode();
  }
}

function translateElement(element: Element) {
  for (const attr of ATTRS) translateAttribute(element, attr);
}

function translateSubtree(root: Node) {
  walk(root, translateText, translateElement);
}

function restoreSubtree(root: Node) {
  walk(root, (node) => {
    const original = originals.get(node);
    if (original !== undefined) node.nodeValue = original;
  }, (element) => {
    const map = attributeOriginals.get(element);
    if (!map) return;
    for (const [name, original] of map) element.setAttribute(name, original);
  });
}

export default function LegacyUiTranslator() {
  const { locale } = useI18n();

  useEffect(() => {
    if (locale === 'zh-TW') {
      restoreSubtree(document.body);
      return;
    }

    translateSubtree(document.body);
    // 3D labels are portaled after hydration; sweep again so their first paint is covered.
    const lateSweeps = [400, 1200, 3000].map((ms) => window.setTimeout(() => translateSubtree(document.body), ms));
    let scheduled = false;
    const observer = new MutationObserver((mutations) => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(() => {
        scheduled = false;
        for (const mutation of mutations) {
          if (mutation.type === 'characterData') translateText(mutation.target as Text);
          else if (mutation.type === 'attributes' && mutation.attributeName && ATTRS.includes(mutation.attributeName as typeof ATTRS[number])) {
            translateAttribute(mutation.target as Element, mutation.attributeName);
          } else {
            for (const node of mutation.addedNodes) translateSubtree(node);
          }
        }
      });
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRS],
    });
    return () => {
      for (const timer of lateSweeps) window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [locale]);

  return null;
}
