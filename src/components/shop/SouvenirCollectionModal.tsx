'use client';

import { useState } from 'react';
import { islandShops } from '../../data/islandShops';
import { islands } from '../../data/islands';
import { OKINAWA_PASSPORT_CARDS, OKINAWA_SOUVENIRS, findOkinawaLevel, type OkinawaSvgId } from '../../data/okinawa';
import { SouvenirPreviewSvg } from '../avatar/AvatarUiIcons';
import { OkinawaSouvenirCard } from '../svg/OkinawaSouvenirCards';
import { GameIcon } from '../ui/GameIcons';

export default function SouvenirCollectionModal({
  purchasedIds,
  okinawaUnlocked = [],
}: {
  purchasedIds: string[];
  okinawaUnlocked?: string[];
}) {
  const owned = new Set(purchasedIds);
  const okinawaSvg = OKINAWA_SOUVENIRS.filter((souvenir) => souvenir.kind === 'svg');
  const okinawaCards = OKINAWA_PASSPORT_CARDS;
  const ownedOkinawa = okinawaSvg.filter((souvenir) => okinawaUnlocked.includes(souvenir.id)).length
    + okinawaCards.filter((card) => okinawaUnlocked.includes(card.id)).length;
  const total = islandShops.length + okinawaSvg.length + okinawaCards.length;
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const progress = Math.round(((owned.size + ownedOkinawa) / total) * 100);

  return <section className="souvenir-collection">
    <div className="souvenir-book-head">
      <div>
        <p className="eyebrow">JAPANESE SOUVENIR ILLUSTRATED GUIDE</p>
        <h3 className="inline-flex items-center gap-2"><GameIcon name="gift" size={18} />和風伴手禮插畫圖鑑冊</h3>
        <p className="section-hint">走訪各座島嶼的特產店，收集地方名產；沖繩旅行島的 4 件跟讀獎勵與「瀨長島・海風白階梯」護照紀念卡也會收進同一本圖鑑。未收藏時只看得見剪影與縣市提示；收藏後會點亮彩色插畫，蓋上紅色「御買上済」紀念章，點擊卡片即可展開日文單字、假名讀音與旅遊例句。</p>
      </div>
      <div className="souvenir-book-progress" aria-label={`已收藏 ${owned.size + ownedOkinawa} / ${total}`}>
        <strong>{owned.size + ownedOkinawa}<span> / {total}</span></strong>
        <div className="souvenir-progress-track"><i style={{ width: `${progress}%` }} /></div>
        <small>{progress}% 完成</small>
      </div>
    </div>

    <div className="souvenir-grid">{islandShops.map((shop, index) => {
      const island = islands.find((entry) => entry.id === shop.islandId);
      const got = owned.has(shop.souvenir.id);
      const expanded = expandedId === shop.souvenir.id;
      return <article key={shop.souvenir.id} className={`souvenir-card ${got ? 'owned' : 'locked'} ${expanded ? 'expanded' : ''}`}>
        <button type="button" className="souvenir-tile" aria-expanded={expanded} onClick={() => setExpandedId(expanded ? null : shop.souvenir.id)}>
          <div className="souvenir-art">
            <SouvenirPreviewSvg id={shop.souvenir.id} name={shop.souvenir.name} />
            <span className="souvenir-art-index">{String(index + 1).padStart(2, '0')}</span>
            {got
              ? <span className="souvenir-stamp">御買上済</span>
              : <span className="souvenir-art-lock" aria-hidden="true"><GameIcon name="lock" size={18} /></span>}
          </div>
          <div className="souvenir-tile-body">
            <strong>{got ? shop.souvenir.chineseName : '？？？'}</strong>
            <small>{got ? <span lang="ja" className="font-jp">{shop.souvenir.name}（{shop.souvenir.kana}）</span> : `${shop.prefecture} · ${island?.name ?? ''}`}</small>
            <span className={`souvenir-tile-hint ${got ? 'owned' : ''}`}>{got ? '已收藏 · 點擊看單字與例句' : `尚未收藏 · ${shop.souvenir.price} 幣`}</span>
          </div>
        </button>
        {expanded && <div className={`souvenir-detail ${got ? '' : 'locked'}`}>
          {got ? <>
            <p className="souvenir-detail-jp font-jp" lang="ja">{shop.souvenir.name}<span>（{shop.souvenir.kana}）</span></p>
            <p className="souvenir-detail-romaji">{shop.souvenir.romaji}</p>
            <p className="souvenir-detail-desc">{shop.souvenir.description}</p>
            <div className="souvenir-example">
              <p className="font-jp" lang="ja">{shop.souvenir.exampleJa}</p>
              <small>{shop.souvenir.exampleZh}</small>
            </div>
            <small className="souvenir-detail-source inline-flex items-center gap-1"><GameIcon name="shop" size={12} />{shop.shopName} · {shop.prefecture}</small>
          </> : <>
            <p className="souvenir-detail-locked-title inline-flex items-center gap-1.5"><GameIcon name="lock" size={14} />這件名產還藏在 {shop.prefecture}</p>
            <p className="souvenir-detail-desc">前往島上的「{shop.shopName}」，以 {shop.souvenir.price} 金幣收藏後，就能點亮彩色插畫，並蓋上「御買上済」旅遊紀念章。</p>
            <small className="souvenir-detail-source inline-flex items-center gap-1"><GameIcon name="island" size={12} />{island?.name ?? shop.islandId} · {shop.prefecture}</small>
          </>}
        </div>}
      </article>;
    })}{okinawaSvg.map((souvenir, index) => {
      const got = okinawaUnlocked.includes(souvenir.id);
      const expanded = expandedId === souvenir.id;
      const level = findOkinawaLevel(souvenir.levelId);
      return <article key={souvenir.id} className={`souvenir-card ${got ? 'owned' : 'locked'} ${expanded ? 'expanded' : ''}`}>
        <button type="button" className="souvenir-tile" aria-expanded={expanded} onClick={() => setExpandedId(expanded ? null : souvenir.id)}>
          <div className="souvenir-art">
            <OkinawaSouvenirCard id={souvenir.id as OkinawaSvgId} unlocked={got} className="h-full w-full" />
            <span className="souvenir-art-index">{String(islandShops.length + index + 1).padStart(2, '0')}</span>
            {got
              ? <span className="souvenir-stamp">御買上済</span>
              : <span className="souvenir-art-lock" aria-hidden="true"><GameIcon name="lock" size={18} /></span>}
          </div>
          <div className="souvenir-tile-body">
            <strong>{got ? souvenir.nameZh : '？？？'}</strong>
            <small>{got ? <span lang="ja" className="font-jp">{souvenir.nameJa}（{souvenir.kana}）</span> : '沖繩旅行島 · 跟讀獎勵'}</small>
            <span className={`souvenir-tile-hint ${got ? 'owned' : ''}`}>{got ? '已收藏 · 點擊看單字與例句' : '通過沖繩旅行島關卡即可收藏'}</span>
          </div>
        </button>
        {expanded && <div className={`souvenir-detail ${got ? '' : 'locked'}`}>
          {got ? <>
            <p className="souvenir-detail-jp font-jp" lang="ja">{souvenir.nameJa}<span>（{souvenir.kana}）</span></p>
            <p className="souvenir-detail-desc">{souvenir.descriptionZh}</p>
            {level && <div className="souvenir-example">
              <p className="font-jp" lang="ja">{level.example.jp}</p>
              <small>{level.example.zh}</small>
            </div>}
            <small className="souvenir-detail-source inline-flex items-center gap-1"><GameIcon name="island" size={12} />沖繩旅行島 · {level?.titleZh ?? souvenir.levelId}</small>
          </> : <>
            <p className="souvenir-detail-locked-title inline-flex items-center gap-1.5"><GameIcon name="lock" size={14} />這件紀念品還在沖繩等你</p>
            <p className="souvenir-detail-desc">前往沖繩旅行島的「{level?.titleZh ?? souvenir.levelId}」，跟村民開口跟讀通過後就能收藏。</p>
            <small className="souvenir-detail-source inline-flex items-center gap-1"><GameIcon name="island" size={12} />沖繩旅行島 · 跟讀獎勵</small>
          </>}
        </div>}
      </article>;
    })}
    {okinawaCards.map((card, index) => {
      const got = okinawaUnlocked.includes(card.id);
      const expanded = expandedId === card.id;
      return <article key={card.id} className={`souvenir-card ${got ? 'owned' : 'locked'} ${expanded ? 'expanded' : ''}`}>
        <button type="button" className="souvenir-tile" aria-expanded={expanded} onClick={() => setExpandedId(expanded ? null : card.id)}>
          <div className="souvenir-art">
            <OkinawaSouvenirCard id={card.id} unlocked={got} className="h-full w-full" />
            <span className="souvenir-art-index">{String(islandShops.length + okinawaSvg.length + index + 1).padStart(2, '0')}</span>
            {got
              ? <span className="souvenir-stamp">御買上済</span>
              : <span className="souvenir-art-lock" aria-hidden="true"><GameIcon name="lock" size={18} /></span>}
          </div>
          <div className="souvenir-tile-body">
            <strong>{got ? card.nameZh : '？？？'}</strong>
            <small>{got ? <span lang="ja" className="font-jp">{card.nameJa}（{card.kana}）</span> : '沖繩旅行島 · 護照紀念卡'}</small>
            <span className={`souvenir-tile-hint ${got ? 'owned' : ''}`}>{got ? '已收錄 · 點擊看旅遊介紹' : `完成沖繩 ${card.requiredLevelCount} 關後收錄`}</span>
          </div>
        </button>
        {expanded && <div className={`souvenir-detail ${got ? '' : 'locked'}`}>
          {got ? <>
            <p className="souvenir-detail-jp font-jp" lang="ja">{card.nameJa}<span>（{card.kana}）</span></p>
            <p className="souvenir-detail-desc">{card.descriptionZh}</p>
            <small className="souvenir-detail-source inline-flex items-center gap-1"><GameIcon name="island" size={12} />沖繩旅行島 · 冒險者護照紀念卡</small>
          </> : <>
            <p className="souvenir-detail-locked-title inline-flex items-center gap-1.5"><GameIcon name="lock" size={14} />完成沖繩八關後自動收錄</p>
            <p className="souvenir-detail-desc">通過海關、搭車、民宿、餐廳、購物、問路、觀光與返程八關，這張瀨長島海風白階梯紀念卡就會蓋進冒險者護照。</p>
            <small className="souvenir-detail-source inline-flex items-center gap-1"><GameIcon name="island" size={12} />沖繩旅行島 · 護照紀念卡</small>
          </>}
        </div>}
      </article>;
    })}</div>
  </section>;
}
