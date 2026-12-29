import { GameIcon, type GameIconName } from '../../ui/GameIcons';
import { useI18n } from '../../../i18n';

export interface ShrineStatsRowProps {
  collectedCount: number;
  shrineCount: number;
  visitedCount: number;
  completedEggCount: number;
  omamoriCount: number;
  omamoriTotal: number;
  emaWishCount: number;
  geographyMasterCollected: boolean;
}

interface StatCard {
  key: string;
  icon: GameIconName;
  label: string;
  value: number;
  total?: number;
}

/** 神社島統計列：每項獨立成徽章卡片，數值放大、標籤縮小。 */
export function ShrineStatsRow({
  collectedCount,
  shrineCount,
  visitedCount,
  completedEggCount,
  omamoriCount,
  omamoriTotal,
  emaWishCount,
  geographyMasterCollected,
}: ShrineStatsRowProps) {
  const { t } = useI18n();
  const cards: StatCard[] = [
    { key: 'goshuin', icon: 'pencil', label: t('已收藏御朱印'), value: collectedCount, total: shrineCount },
    { key: 'visited', icon: 'hiker', label: t('已參拜神社'), value: visitedCount },
    { key: 'eggs', icon: 'sparkle', label: t('已完成境內彩蛋'), value: completedEggCount, total: shrineCount },
    { key: 'omamori', icon: 'medal', label: t('已請領御守'), value: omamoriCount, total: omamoriTotal },
    { key: 'ema', icon: 'sprout', label: t('已掛繪馬'), value: emaWishCount },
  ];
  return <div className="shrine-island-stats">
    {cards.map((card) => <span key={card.key} className="shrine-stat-card">
      <span className="shrine-stat-label"><GameIcon name={card.icon} size={13} />{card.label}</span>
      <b className="shrine-stat-value">{card.value}{card.total !== undefined && <small> / {card.total}</small>}</b>
    </span>)}
    {geographyMasterCollected
      ? <span className="shrine-master-badge inline-flex items-center gap-1"><GameIcon name="medal" size={13} />{t('地理達人御朱印已收藏')}</span>
      : <span className="shrine-master-hint">{t('地理達人御朱印請到地理島挑戰')}</span>}
  </div>;
}

export default ShrineStatsRow;
