'use client';

import Link from 'next/link';
import { getShirakawaCopy } from '../../data/shirakawa/ui';
import { useI18n } from '../../i18n';
import { GameIcon } from '../ui/GameIcons';

/** 假設與條件島的白川鄉入口：以合掌造雪屋頂標示「合掌村實境體驗」傳送點。 */
export default function ShirakawaEntrance() {
  const { locale } = useI18n();
  const copy = getShirakawaCopy(locale);
  return <section className="shirakawa-entry" aria-label={copy.entryTitle}>
    <div className="shirakawa-entry-art" aria-hidden="true">
      <span className="shirakawa-entry-roof" />
      <span className="shirakawa-entry-wall" />
      <span className="shirakawa-entry-window" />
      <span className="shirakawa-entry-snow" />
      <span className="shirakawa-entry-lamp" />
      <span className="shirakawa-entry-sign" lang="ja">合掌村へ</span>
      <span className="shirakawa-entry-ring" />
    </div>
    <div className="shirakawa-entry-body">
      <p className="shirakawa-eyebrow"><GameIcon name="snow" size={13} /> {copy.entryEyebrow}</p>
      <h2>{copy.entryTitle}</h2>
      <p>{copy.entryBody}</p>
      <p className="shirakawa-entry-badge"><GameIcon name="ticket" size={13} /> {copy.entryBadge}</p>
      <Link href="/shirakawa" className="shirakawa-entry-button">
        <GameIcon name="torii" size={15} /> {copy.entryButton}
      </Link>
    </div>
  </section>;
}
