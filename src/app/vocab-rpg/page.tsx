'use client';

import dynamic from 'next/dynamic';

// 單字冒險島自帶 three.js 戰場與茶屋，沿用既有島嶼頁的 ssr:false 動態載入策略。
const VocabRpgIslandPage = dynamic(
  () => import('../../components/vocabRpg/VocabRpgIslandPage'),
  {
    ssr: false,
    loading: () => (
      <main className="vrpg-shell vrpg-lock">
        <p className="vrpg-sub">Loading Vocab Adventure Island…</p>
      </main>
    ),
  },
);

export default function VocabRpgRoutePage() {
  return <VocabRpgIslandPage />;
}
