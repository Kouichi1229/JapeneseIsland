'use client';

import { useEffect, useState } from 'react';
import type { IslandShop } from '../../data/islandShops';
import { islands } from '../../data/islands';
import { HeadwearPreviewSvg, SouvenirPreviewSvg } from '../avatar/AvatarUiIcons';
import CosmeticThumbnail from '../world/CosmeticThumbnail';
import { GameIcon } from '../ui/GameIcons';

export interface ShopModalProps {
  shop: IslandShop | null;
  coins: number;
  unlockedSet: Set<string>;
  purchasedSouvenirIds: string[];
  onClose: () => void;
  onBuyCosmetic: (id: string, price: number) => boolean;
  onBuySouvenir: (id: string, price: number) => boolean;
  onEquip: (kind: 'headwear' | 'outfit', value: string) => void;
}

export default function ShopModal({
  shop,
  coins,
  unlockedSet,
  purchasedSouvenirIds,
  onClose,
  onBuyCosmetic,
  onBuySouvenir,
  onEquip,
}: ShopModalProps) {
  const [notice, setNotice] = useState('');
  const [equipped, setEquipped] = useState(false);

  useEffect(() => {
    setNotice('');
    setEquipped(false);
  }, [shop?.islandId]);

  if (!shop) return null;

  const island = islands.find((entry) => entry.id === shop.islandId);
  const cosmeticOwned = unlockedSet.has(shop.cosmetic.id);
  const souvenirOwned = purchasedSouvenirIds.includes(shop.souvenir.id);
  const cosmeticKindLabel = shop.cosmetic.kind === 'headwear' ? '限定頭飾' : '限定服裝';

  const buyCosmetic = () => {
    if (cosmeticOwned) {
      onEquip(shop.cosmetic.kind, shop.cosmetic.value);
      setEquipped(true);
      setNotice(`已穿戴「${shop.cosmetic.label}」，回到 3D 地圖就能看見！`);
      return;
    }
    if (coins < shop.cosmetic.price) {
      setNotice(`金幣不足，還差 ${shop.cosmetic.price - coins} 枚。去答題、打卡或玩歌牌賺金幣吧！`);
      return;
    }
    if (onBuyCosmetic(shop.cosmetic.id, shop.cosmetic.price)) {
      onEquip(shop.cosmetic.kind, shop.cosmetic.value);
      setEquipped(true);
      setNotice(`購買成功！已自動解鎖並穿戴「${shop.cosmetic.label}」。`);
    } else {
      setNotice('購買未完成，請再試一次。');
    }
  };

  const buySouvenir = () => {
    if (souvenirOwned) {
      setNotice('這件名產已經收藏在和風伴手禮圖鑑冊中囉！');
      return;
    }
    if (coins < shop.souvenir.price) {
      setNotice(`金幣不足，還差 ${shop.souvenir.price - coins} 枚。`);
      return;
    }
    if (onBuySouvenir(shop.souvenir.id, shop.souvenir.price)) {
      setNotice(`已收藏「${shop.souvenir.chineseName}」！可至「裝扮小人與收藏櫃 → 和風伴手禮圖鑑冊」查看例句卡。`);
    } else {
      setNotice('購買未完成，請再試一次。');
    }
  };

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section className={`shop-modal panel shop-${shop.boothStyle}`} role="dialog" aria-modal="true" aria-labelledby="shop-title" onClick={(event) => event.stopPropagation()}>
      <button className="daily-modal-close" onClick={onClose} aria-label="關閉">×</button>
      <div className="shop-title-row">
        <img className="shopkeeper-avatar pixel-art" src="/images/karuta/shopkeeper.png" alt="商店老闆娘" />
        <div className="shop-title-copy">
          <p className="eyebrow">LOCAL SOUVENIR SHOP · {shop.prefecture}</p>
          <h2 id="shop-title" className="inline-flex items-center gap-2"><GameIcon name="shop" size={20} />{shop.shopName}</h2>
          <p className="shopkeeper-greeting"><span lang="ja" className="font-jp">いらっしゃいませ！</span>今天想帶點什麼伴手禮呢？</p>
        </div>
      </div>
      <p className="shop-tagline">{shop.tagline}</p>
      <div className="shop-meta">
        <span className="inline-flex items-center gap-1"><GameIcon name="island" size={14} />{island?.name ?? shop.islandId}</span>
        <span className="inline-flex items-center gap-1"><GameIcon name="coin" size={14} />{coins} 金幣</span>
        <span className="inline-flex items-center gap-1"><GameIcon name="gift" size={14} />名產 {souvenirOwned ? '已收藏' : '未收藏'}</span>
      </div>

      <div className="shop-grid">
        <article className="shop-item">
          <div className="shop-item-head">
            <div className="shop-item-preview">
              {shop.cosmetic.kind === 'headwear'
                ? <HeadwearPreviewSvg id={shop.cosmetic.id} name={shop.cosmetic.label} />
                : <CosmeticThumbnail kind="outfit" value={shop.cosmetic.value} />}
            </div>
            <div>
              <p className="shop-item-kind inline-flex items-center gap-1"><GameIcon name="yukata" size={13} />{cosmeticKindLabel}</p>
              <h3>{shop.cosmetic.label}</h3>
            </div>
            <span className="shop-item-price">{cosmeticOwned ? '已解鎖' : `${shop.cosmetic.price} 幣`}</span>
          </div>
          <p className="shop-item-desc">{shop.cosmetic.description}</p>
          <button type="button" className={`shop-buy ${cosmeticOwned ? 'owned' : ''}`} onClick={buyCosmetic}>
            {cosmeticOwned ? (equipped ? <><GameIcon name="check" size={14} /> 已穿戴</> : <><GameIcon name="shirt" size={14} /> 立即穿戴</>) : <><GameIcon name="bag" size={14} /> 購買並穿戴（{shop.cosmetic.price} 幣）</>}
          </button>
        </article>

        <article className="shop-item">
          <div className="shop-item-head">
            <div className="shop-item-preview">
              <SouvenirPreviewSvg id={shop.souvenir.id} name={shop.souvenir.name} />
            </div>
            <div>
              <p className="shop-item-kind inline-flex items-center gap-1"><GameIcon name="gift" size={13} />地方名產</p>
              <h3 lang="ja" className="font-jp">{shop.souvenir.name}<small>（{shop.souvenir.kana}）</small></h3>
            </div>
            <span className="shop-item-price">{souvenirOwned ? '已收藏' : `${shop.souvenir.price} 幣`}</span>
          </div>
          <p className="shop-item-desc">{shop.souvenir.description}</p>
          <div className="shop-item-example">
            <p className="font-jp" lang="ja">{shop.souvenir.exampleJa}</p>
            <small>{shop.souvenir.exampleZh}</small>
          </div>
          <button type="button" className={`shop-buy ${souvenirOwned ? 'owned' : ''}`} onClick={buySouvenir} disabled={souvenirOwned}>
            {souvenirOwned ? <><GameIcon name="gift" size={14} /> 已收入和風伴手禮圖鑑冊</> : <><GameIcon name="bag" size={14} /> 收藏名產（{shop.souvenir.price} 幣）</>}
          </button>
        </article>
      </div>

      {notice && <p className="shop-notice" role="status">{notice}</p>}
      <p className="shop-footnote">金幣可透過答題（每題 +15）、景點打卡（+10）、每日漂流瓶（+50）與歌牌道場獲得。</p>
    </section>
  </div>;
}
