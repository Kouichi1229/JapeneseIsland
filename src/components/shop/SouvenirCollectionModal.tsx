'use client';

import { islandShops } from '../../data/islandShops';
import { islands } from '../../data/islands';

export default function SouvenirCollectionModal({ purchasedIds }: { purchasedIds: string[] }) {
  const owned = new Set(purchasedIds);
  return <section className="souvenir-collection">
    <p className="section-hint">走訪 14 座島嶼的 🏪 特產店，收集地方名產。每件名產都附日文漢字、假名讀音、中文介紹與道地旅遊例句。</p>
    <div className="souvenir-grid">{islandShops.map((shop) => {
      const island = islands.find((entry) => entry.id === shop.islandId);
      const got = owned.has(shop.souvenir.id);
      return <article key={shop.souvenir.id} className={`souvenir-card ${got ? 'owned' : 'locked'}`}>
        <div className="souvenir-head">
          <span className="souvenir-emoji">{got ? shop.souvenir.emoji : '🔒'}</span>
          <div>
            <strong>{got ? shop.souvenir.chineseName : '尚未收藏'}</strong>
            <small>{island?.name ?? shop.islandId} · {shop.prefecture}</small>
          </div>
          <span className="souvenir-price">{got ? '已收藏' : `${shop.souvenir.price} 幣`}</span>
        </div>
        {got ? <>
          <p className="souvenir-name">{shop.souvenir.name}<span>（{shop.souvenir.kana}）</span></p>
          <p className="souvenir-romaji">{shop.souvenir.romaji}</p>
          <p className="souvenir-desc">{shop.souvenir.description}</p>
          <div className="souvenir-example">
            <p>{shop.souvenir.exampleJa}</p>
            <small>{shop.souvenir.exampleZh}</small>
          </div>
        </> : <p className="souvenir-desc">前往「{shop.shopName}」以 {shop.souvenir.price} 金幣購買，即可解鎖這件地方名產。</p>}
      </article>;
    })}</div>
  </section>;
}
