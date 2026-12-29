'use client';

import Link from 'next/link';
import { CHANGELOG_ENTRIES } from '../../data/changelog';
import { useI18nOrDefault } from '../../i18n';
import { localizeChangelogEntry } from '../../i18n/localizeChangelog';
import { GameIcon } from './GameIcons';

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function ChangelogModal({ open, onClose }: Props) {
  const { t, locale } = useI18nOrDefault();
  if (!open) return null;

  return (
    <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="changelog-modal panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="changelog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="daily-modal-close" onClick={onClose} aria-label={t('關閉更新日誌')}>×</button>
        <p className="eyebrow">WHAT&apos;S NEW · {t('版本更新手札')}</p>
        <h2 id="changelog-title" className="inline-flex items-center gap-2"><GameIcon name="bell" size={18} />{t('群島更新日誌')}</h2>
        <p className="section-hint">{t('看看群島最近多了哪些新風景，點擊「前往體驗」就能立刻出發。')}</p>
        <div className="changelog-list">
          {CHANGELOG_ENTRIES.map((source, index) => {
            const entry = localizeChangelogEntry(source, locale);
            return (
              <article className={`changelog-entry ${index === 0 ? 'latest' : ''}`} key={entry.version}>
                <header className="changelog-entry-head">
                  <span className="changelog-version">{entry.version}</span>
                  <span className="changelog-date">{entry.date}</span>
                  {index === 0 && <span className="changelog-latest-badge">{t('最新')}</span>}
                </header>
                <h3>{entry.title}</h3>
                <ul>
                  {entry.highlights.map((highlight) => {
                    if (typeof highlight === "string") return <li key={highlight}>{highlight}</li>;
                    return <li key={highlight.text}>
                      <span className="changelog-highlight">
                        <GameIcon name={highlight.icon} size={14} />
                        <span>{highlight.text}</span>
                      </span>
                    </li>;
                  })}
                </ul>
                {entry.actionLink && (
                  <Link className="changelog-action" href={entry.actionLink} onClick={onClose}>
                    {t('前往體驗 →')}
                  </Link>
                )}
                {entry.links && entry.links.length > 0 && (
                  <div className="changelog-actions">
                    {entry.links.map((link) => (
                      <Link className="changelog-action" href={link.href} onClick={onClose} key={link.href}>
                        {link.icon && <GameIcon name={link.icon} size={14} />}
                        <span className="changelog-action-label">{link.label}</span>
                        {t('前往體驗 →')}
                      </Link>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
