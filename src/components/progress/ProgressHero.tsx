'use client';

import { formatSavedAt } from '../../features/progress/selectors/progressFormatting';
import { useI18n } from '../../i18n';
import { GameIcon } from '../ui/GameIcons';

interface Props {
  title: string;
  coins: number;
  stampedCount: number;
  islandsCount: number;
  updatedAt: string;
  mounted: boolean;
}

export default function ProgressHero({ title, coins, stampedCount, islandsCount, updatedAt, mounted }: Props) {
  const { t } = useI18n();
  return <header className="progress-hero">
    <div className="progress-hero-copy-block">
      <p className="progress-eyebrow">ADVENTURER PASSPORT · 冒険者パスポート</p>
      <h1>{t('冒險者護照・戰績總覽')}</h1>
      <p className="progress-hero-copy">
        每一次開口、每一道測驗，都會在這本護照裡留下一枚朱紅島章。翻開頁面，看看自己走過哪幾座島，還差哪一片風景。
      </p>
      <div className="progress-hero-chips">
        <span className="progress-title-chip"><GameIcon name="medal" size={14} />{t(title)}</span>
        <span className="progress-chip"><GameIcon name="coin" size={14} />{coins} 金幣</span>
        <span className="progress-chip"><GameIcon name="clock" size={14} />{t('最後存檔')} {mounted ? formatSavedAt(updatedAt) : '—'}</span>
      </div>
    </div>
    <div className="progress-hero-stamp" aria-hidden="true">
      <span>御朱印</span>
      <b>{stampedCount}</b>
      <small>／ {t('{count} 島', { count: islandsCount })}</small>
    </div>
  </header>;
}
