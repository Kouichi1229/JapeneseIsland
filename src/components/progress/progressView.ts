import type { GoshuinDisplayItem } from '../../features/culture/selectors';
import type { GoshuinRecord } from '../../features/culture/types';
import type { GameIconName } from '../ui/GameIcons';
import type { Island, IslandSeason } from '../../types';

export type PassportTab = 'goshuin' | 'stamps' | 'bookmark';

export interface GoshuinViewEntry {
  record: GoshuinRecord;
  display: GoshuinDisplayItem;
}

export interface IslandTotalsView {
  grammar: number;
  quizzes: number;
  quizPrefix: string;
}

export interface ProgressIslandRow {
  island: Island;
  totals: IslandTotalsView | undefined;
  grammarDone: number;
  quizDone: number;
  spotDone: number;
  percent: number;
  stamped: boolean;
}

export interface ProgressRegionGroup {
  key: string;
  label: string;
  kana: string;
  note: string;
  rows: ProgressIslandRow[];
  stamped: number;
}

const SEASON_ICON: Record<IslandSeason, GameIconName> = {
  spring: 'flower',
  summer: 'leaf',
  autumn: 'maple',
  winter: 'snow',
};

export function seasonIcon(island: Island): GameIconName {
  return island.id === 'karaoke-island' ? 'mic' : SEASON_ICON[island.season];
}
