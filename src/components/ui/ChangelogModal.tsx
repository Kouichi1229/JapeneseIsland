'use client';

import Link from 'next/link';
import { CHANGELOG_ENTRIES } from '../../data/changelog';

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function ChangelogModal({ open, onClose }: Props) {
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
        <button className="daily-modal-close" onClick={onClose} aria-label="關閉更新日誌">×</button>
        <p className="eyebrow">WHAT&apos;S NEW · 版本更新手札</p>
        <h2 id="changelog-title">🔔 群島更新日誌</h2>
        <p className="section-hint">看看群島最近多了哪些新風景，點擊「前往體驗」就能立刻出發。</p>
        <div className="changelog-list">
          {CHANGELOG_ENTRIES.map((entry, index) => (
            <article className={`changelog-entry ${index === 0 ? 'latest' : ''}`} key={entry.version}>
              <header className="changelog-entry-head">
                <span className="changelog-version">{entry.version}</span>
                <span className="changelog-date">{entry.date}</span>
                {index === 0 && <span className="changelog-latest-badge">最新</span>}
              </header>
              <h3>{entry.title}</h3>
              <ul>
                {entry.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
              </ul>
              {entry.actionLink && (
                <Link className="changelog-action" href={entry.actionLink} onClick={onClose}>
                  前往體驗 →
                </Link>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
