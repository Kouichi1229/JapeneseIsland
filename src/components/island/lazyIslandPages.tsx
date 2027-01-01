'use client';

import dynamic from 'next/dynamic';

/**
 * 自帶 three.js 的島嶼與小遊戲一律以 `ssr: false` 動態載入，
 * 避免其他島嶼首屏一起下載 three bundle。
 */
export const GeographyIslandPage = dynamic(
  () => import('../islands/japan-geography/GeographyIslandPage'),
  { ssr: false, loading: () => <main className="island-page"><p>正在載入日本地理觀光島…</p></main> },
);

export const ShrineIslandPage = dynamic(
  () => import('../islands/shrine-goshuin/ShrineIslandPage'),
  { ssr: false, loading: () => <main className="island-page"><p>正在載入神社與御朱印島…</p></main> },
);

export const TempleIslandPage = dynamic(
  () => import('../islands/temple-joya/TempleIslandPage'),
  { ssr: false, loading: () => <main className="island-page"><p>正在載入古剎・除夜鐘島…</p></main> },
);

export const CraftsIslandPage = dynamic(
  () => import('../islands/traditional-crafts/CraftsIslandPage'),
  { ssr: false, loading: () => <main className="island-page"><p>正在載入和風職人體驗島…</p></main> },
);

export const OkinawaIslandPage = dynamic(
  () => import('../islands/okinawa/OkinawaIslandPage'),
  { ssr: false, loading: () => <main className="island-page"><p>Loading Okinawa Travel Island…</p></main> },
);

export const VerbDojoTargetGame = dynamic(
  () => import('../islands/verb-dojo/VerbDojoTargetGame'),
  { ssr: false, loading: () => <section className="verb-dojo-section"><p>正在載入 3D 動詞靶場…</p></section> },
);

export const OpenJlptQuizPanel = dynamic(
  () => import('./OpenJlptQuizPanel'),
  { ssr: false, loading: () => <p className="island-ls-empty">正在載入 OpenJLPT 文法題庫…</p> },
);
