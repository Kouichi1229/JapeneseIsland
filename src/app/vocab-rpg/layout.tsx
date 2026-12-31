import type { Metadata } from 'next';
import { VOCAB_RPG_ISLAND } from '../../data/vocabRpg/island';

/**
 * 單字冒險島正式開放頁（v2.7）：對搜尋引擎收錄，但仍不屬於冒險者護照的制霸分母。
 */
export const metadata: Metadata = {
  title: VOCAB_RPG_ISLAND.meta.title,
  description: VOCAB_RPG_ISLAND.meta.description,
};

export default function VocabRpgLayout({ children }: { children: React.ReactNode }) {
  return children;
}
