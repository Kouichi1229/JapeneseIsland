'use client';

import Link from 'next/link';
import Image from 'next/image';
import brandIcon from '../../app/icon.png';
import { useI18n } from '../../i18n';
import LanguageSwitcher from '../../i18n/LanguageSwitcher';
import SupportNav from './SupportNav';
import ThemeSwitcher from './ThemeSwitcher';

export default function SiteNav() {
  const { t } = useI18n();

  return <nav className="site-nav">
    <Link href="/" className="site-nav-brand" aria-label={t('site.title')}>
      <Image src={brandIcon} alt={t('太陽島ポカポカ品牌徽章')} className="site-nav-badge" priority />
      <span className="site-nav-brand-copy">
        <strong className="font-jp">{t('太陽島ポカポカ')}</strong>
        <small className="font-jp">{t('ポカポカ太陽島')}</small>
        <small>{t('site.brandTagline')}</small>
      </span>
    </Link>
    <div className="site-nav-links">
      <Link href="/">{t('群島地圖')}</Link>
      <Link href="/review">{t('錯題複習本')}</Link>
      <Link href="/progress">{t('學習進度')}</Link>
    </div>
    <div className="site-nav-tools">
      <LanguageSwitcher />
      <SupportNav />
      <ThemeSwitcher />
    </div>
  </nav>;
}
