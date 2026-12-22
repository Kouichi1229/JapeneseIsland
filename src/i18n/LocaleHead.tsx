'use client';

import { useEffect } from 'react';
import { HREFLANG } from './config';
import { useI18n } from './LocaleProvider';
import { buildAlternateLinks } from './routing';

const MARKER = 'data-jli-hreflang';

/**
 * Adds hreflang alternates for the current path. The root metadata also declares
 * the base alternates; this component keeps deep links and query strings correct.
 */
export default function LocaleHead() {
  const { locale } = useI18n();

  useEffect(() => {
    const pathname = window.location.pathname;
    const search = window.location.search;
    const links = buildAlternateLinks(pathname, search);

    document.querySelectorAll(`link[${MARKER}]`).forEach((node) => node.remove());

    for (const link of links) {
      const element = document.createElement('link');
      element.rel = 'alternate';
      element.hreflang = link.hreflang;
      element.href = `${window.location.origin}${link.href}`;
      element.setAttribute(MARKER, '');
      document.head.appendChild(element);
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${window.location.origin}${pathname}${locale === 'en' ? (search.includes('lang=') ? search : '?lang=en') : ''}`;

    return () => {
      document.querySelectorAll(`link[${MARKER}]`).forEach((node) => node.remove());
    };
  }, [locale]);

  useEffect(() => {
    document.documentElement.setAttribute('data-hreflang', Object.values(HREFLANG).join(' '));
  }, []);

  return null;
}
