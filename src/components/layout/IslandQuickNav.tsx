'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Island } from '../../types';
import { ISLAND_REGION_ORDER, islandRegionCounts, type IslandRegion } from '../../features/world/islandCatalog';
import { useI18n } from '../../i18n';
import { GameIcon } from '../ui/GameIcons';
import { COMING_SOON_ISLAND_IDS } from '../../data/worldArchipelagoLayout';

type Filter = IslandRegion | 'all';

const FILTER_ICON: Record<IslandRegion, 'sprout' | 'flower' | 'castle' | 'sparkle'> = {
  foundation: 'sprout',
  semantic: 'flower',
  culture: 'castle',
  secret: 'sparkle',
};

const FILTER_LABEL: Record<IslandRegion, string> = {
  foundation: '基礎',
  semantic: '語意',
  culture: '文化體驗',
  secret: '秘境',
};

const seasonIcon = { spring: 'flower', summer: 'leaf', autumn: 'maple', winter: 'snow' } as const;

export type IslandQuickNavProps = {
  islands: Island[];
  selected: string;
  onSelect: (id: string) => void;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
};

/**
 * 雙排響應式底部導覽 Dock。
 *
 * 第一排只放四個精簡分類膠囊與收合鈕；第二排是佔滿整列寬度的獨立橫向捲動島嶼列。
 * 兩排各自捲動、互不擠壓，英文版與窄螢幕都不會把島嶼膠囊壓成幾像素。
 */
export default function IslandQuickNav({ islands, selected, onSelect, collapsed, onCollapsedChange }: IslandQuickNavProps) {
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>('foundation');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const counts = islandRegionCounts(islands);
  const visible = filter === 'all' ? islands : islands.filter((island) => island.region === filter);

  const syncEdges = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: el.scrollLeft <= 2, end: max <= 2 || el.scrollLeft >= max - 2 });
  }, []);

  const scrollBy = useCallback((direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(180, el.clientWidth * 0.72), behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      const target = Math.min(max, Math.max(0, el.scrollLeft + event.deltaY));
      if (target === el.scrollLeft) return;
      event.preventDefault();
      const previous = el.style.scrollBehavior;
      el.style.scrollBehavior = 'auto';
      el.scrollLeft = target;
      el.style.scrollBehavior = previous;
      syncEdges();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    syncEdges();
    window.addEventListener('resize', syncEdges);
    return () => {
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', syncEdges);
    };
  }, [syncEdges, filter, collapsed]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = 0;
    syncEdges();
  }, [filter, syncEdges]);

  if (collapsed) {
    return <nav className="island-quick-nav is-collapsed" aria-label={t('群島快速導覽')}>
      <button className="quick-nav-expand" onClick={() => onCollapsedChange(false)}><GameIcon name="map" size={15} /> {t('群島捷徑')}</button>
    </nav>;
  }

  return <nav className="island-quick-nav" aria-label={t('群島快速導覽')}>
    <div className="quick-nav-dock">
      <div className="quick-nav-row quick-nav-row-filters" role="group" aria-label={t('群島分類')}>
        {ISLAND_REGION_ORDER.map((region) => (
          <button
            key={region}
            type="button"
            className={`quick-nav-filter ${filter === region ? 'active' : ''}`}
            onClick={() => setFilter(region)}
          >
            <GameIcon name={FILTER_ICON[region]} size={13} /> {t(FILTER_LABEL[region])} {counts[region]}
          </button>
        ))}
        <button
          type="button"
          className="quick-nav-collapse quick-nav-hide"
          onClick={() => onCollapsedChange(true)}
          aria-label={t('隱藏群島快速導覽')}
        >
          <GameIcon name="chevronDown" size={13} /> <span>{t('收合')}</span>
        </button>
      </div>
      <div className="quick-nav-row quick-nav-row-islands">
        <button
          type="button"
          className="quick-nav-collapse quick-nav-arrow"
          aria-label={t('向左捲動島嶼列表')}
          disabled={edge.start}
          onClick={() => scrollBy(-1)}
        >◀</button>
        <div ref={scrollRef} className="quick-nav-scroll" onScroll={syncEdges}>
          {visible.map((island) => (
            <button
              key={island.id}
              className={`quick-nav-chip ${selected === island.id ? 'active' : ''}`}
              onClick={() => onSelect(island.id)}
            >
              <span aria-hidden="true"><GameIcon name={seasonIcon[island.season]} size={13} /></span>
              {island.name}
              {COMING_SOON_ISLAND_IDS.includes(island.id) && <em className="coming-soon-badge">COMING SOON</em>}
            </button>
          ))}
          <span aria-hidden="true" className="quick-nav-tail" />
        </div>
        <button
          type="button"
          className="quick-nav-collapse quick-nav-arrow"
          aria-label={t('向右捲動島嶼列表')}
          disabled={edge.end}
          onClick={() => scrollBy(1)}
        >▶</button>
      </div>
    </div>
  </nav>;
}
