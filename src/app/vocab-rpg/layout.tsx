import type { Metadata } from 'next';
import { VOCAB_RPG_ISLAND } from '../../data/vocabRpg/island';

/**
 * 站長預覽頁：預設不對搜尋引擎收錄，也不屬於冒險者護照的制霸分母。
 */
export const metadata: Metadata = {
  title: VOCAB_RPG_ISLAND.meta.title,
  description: VOCAB_RPG_ISLAND.meta.description,
  robots: { index: false, follow: false },
};

export default function VocabRpgLayout({ children }: { children: React.ReactNode }) {
  return children;
}
