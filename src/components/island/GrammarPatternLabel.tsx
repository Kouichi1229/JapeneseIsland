import type { ActiveLocale } from '../../i18n/types';
import { localizeGrammarPattern } from '../../i18n/localize';

/**
 * Grammar pattern label: English terminology on the primary line with the
 * Japanese term as a small subtitle. Patterns without an English title keep
 * the Japanese-only rendering.
 */
export function GrammarPatternLabel({ pattern, locale, className = '' }: {
  pattern: string;
  locale: ActiveLocale;
  className?: string;
}) {
  const label = localizeGrammarPattern(pattern, locale);
  if (!label.translated) return <span lang="ja" className={`font-jp ${className}`.trim()}>{pattern}</span>;
  return <span className={`grammar-pattern-label ${className}`.trim()}>
    <span className="grammar-pattern-label-en">{label.title}</span>
    <small lang="ja" className="font-jp grammar-pattern-label-jp">{pattern}</small>
  </span>;
}

export default GrammarPatternLabel;
