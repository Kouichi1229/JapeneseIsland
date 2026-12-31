'use client';

import Link from 'next/link';
import { useI18n } from '../../i18n';
import { GameIcon } from '../ui/GameIcons';

/**
 * 金澤敬語島學習頁的茶屋入口：以町家立面、提燈與「茶街へ」直式標牌
 * 標示傳送點；英文模式同步顯示英文，不留中文。
 */
export default function TeaStreetEntrance() {
  const { t, locale } = useI18n();
  const english = locale === 'en';
  return <section className="tea-street-entry" aria-label={english ? 'Chaya District immersion entrance' : t('茶屋街實境體驗入口')}>
    <div className="tea-street-entry-facade" aria-hidden="true">
      <span className="tea-street-entry-roof" />
      <span className="tea-street-entry-lattice" />
      <span className="tea-street-entry-lantern" />
      <span className={`tea-street-entry-sign${english ? ' is-en' : ''}`}>{english ? <>TEA<br />STREET</> : t('茶街へ')}</span>
    </div>
    <div className="tea-street-entry-body">
      <p className="tea-street-entry-eyebrow"><GameIcon name="torii" size={13} /> {english ? 'KANAZAWA · HIGASHI CHAYA' : '金澤・東茶屋街'}</p>
      <h2>{t('茶屋街實境體驗')}</h2>
      <p>{t('穿過茶屋前的提燈傳送點，走進 50 公尺石板老街，五間老舖各自等著見習的旅人。')}</p>
      <Link href="/?tea=1&from=island" className="tea-street-entry-button">
        <GameIcon name="torii" size={15} /> {t('茶街へ')} <small>TEA STREET</small>
      </Link>
    </div>
  </section>;
}
