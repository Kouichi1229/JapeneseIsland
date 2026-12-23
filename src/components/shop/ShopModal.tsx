'use client';

import { useEffect, useState } from 'react';
import type { IslandShop } from '../../data/islandShops';
import { islands } from '../../data/islands';
import { HeadwearPreviewSvg, SouvenirPreviewSvg } from '../avatar/AvatarUiIcons';
import CosmeticThumbnail from '../world/CosmeticThumbnail';
import { GameIcon } from '../ui/GameIcons';
import { useI18nOrDefault } from '../../i18n';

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
  const { t } = useI18nOrDefault();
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
  const cosmeticKindLabel = shop.cosmetic.kind === 'headwear' ? t('限定頭飾') : t('限定服裝');

  const buyCosmetic = () => {
    if (cosmeticOwned) {
      onEquip(shop.cosmetic.kind, shop.cosmetic.value);
      setEquipped(true);
      setNotice(t('已穿戴「{name}」，回到 3D 地圖就能看見！', { name: t(shop.cosmetic.label) }));
      return;
    }
    if (coins < shop.cosmetic.price) {
      setNotice(t('金幣不足，還差 {count} 枚。去答題、打卡或玩歌牌賺金幣吧！', { count: shop.cosmetic.price - coins }));
      return;
    }
    if (onBuyCosmetic(shop.cosmetic.id, shop.cosmetic.price)) {
      onEquip(shop.cosmetic.kind, shop.cosmetic.value);
      setEquipped(true);
      setNotice(t('購買成功！已自動解鎖並穿戴「{name}」。', { name: t(shop.cosmetic.label) }));
    } else {
      setNotice(t('購買未完成，請再試一次。'));
    }
  };

  const buySouvenir = () => {
    if (souvenirOwned) {
      setNotice(t('這件名產已經收藏在和風伴手禮圖鑑冊中囉！'));
      return;
    }
    if (coins < shop.souvenir.price) {
      setNotice(t('金幣不足，還差 {count} 枚。', { count: shop.souvenir.price - coins }));
      return;
    }
    if (onBuySouvenir(shop.souvenir.id, shop.souvenir.price)) {
      setNotice(t('已收藏「{name}」！可至「裝扮小人與收藏櫃 → 和風伴手禮圖鑑冊」查看例句卡。', { name: t(shop.souvenir.chineseName) }));
    } else {
      setNotice(t('購買未完成，請再試一次。'));
    }
  };

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section className={`shop-modal panel shop-${shop.boothStyle}`} role="dialog" aria-modal="true" aria-labelledby="shop-title" onClick={(event) => event.stopPropagation()}>
      <button className="daily-modal-close" onClick={onClose} aria-label={t('關閉')}>×</button>
      <div className="shop-title-row">
        <img className="shopkeeper-avatar pixel-art" src="/images/karuta/shopkeeper.png" alt={t('商店老闆娘')} />
        <div className="shop-title-copy">
          <p className="eyebrow">LOCAL SOUVENIR SHOP · {t(shop.prefecture)}</p>
          <h2 id="shop-title" className="inline-flex items-center gap-2"><GameIcon name="shop" size={20} />{t(shop.shopName)}</h2>
          <p className="shopkeeper-greeting"><span lang="ja" className="font-jp">いらっしゃいませ！</span>{t('今天想帶點什麼伴手禮呢？')}</p>
        </div>
      </div>
      <p className="shop-tagline">{t(shop.tagline)}</p>
      <div className="shop-meta">
        <span className="inline-flex items-center gap-1"><GameIcon name="island" size={14} />{island ? t(island.name) : shop.islandId}</span>
        <span className="inline-flex items-center gap-1"><GameIcon name="coin" size={14} />{t('{count} 金幣', { count: coins })}</span>
        <span className="inline-flex items-center gap-1"><GameIcon name="gift" size={14} />{t('名產')} {souvenirOwned ? t('已收藏') : t('未收藏')}</span>
      </div>

      <div className="shop-grid">
        <article className="shop-item">
          <div className="shop-item-head">
            <div className="shop-item-preview">
              {shop.cosmetic.kind === 'headwear'
                ? <HeadwearPreviewSvg id={shop.cosmetic.id} name={t(shop.cosmetic.label)} />
                : <CosmeticThumbnail kind="outfit" value={shop.cosmetic.value} />}
            </div>
            <div>
              <p className="shop-item-kind inline-flex items-center gap-1"><GameIcon name="yukata" size={13} />{cosmeticKindLabel}</p>
              <h3>{t(shop.cosmetic.label)}</h3>
            </div>
            <span className="shop-item-price">{cosmeticOwned ? t('已解鎖') : t('{count} 幣', { count: shop.cosmetic.price })}</span>
          </div>
          <p className="shop-item-desc">{t(shop.cosmetic.description)}</p>
          <button type="button" className={`shop-buy ${cosmeticOwned ? 'owned' : ''}`} onClick={buyCosmetic}>
            {cosmeticOwned ? (equipped ? <><GameIcon name="check" size={14} /> {t('已穿戴')}</> : <><GameIcon name="shirt" size={14} /> {t('立即穿戴')}</>) : <><GameIcon name="bag" size={14} /> {t('購買並穿戴（{price} 幣）', { price: shop.cosmetic.price })}</>}
          </button>
        </article>

        <article className="shop-item">
          <div className="shop-item-head">
            <div className="shop-item-preview">
              <SouvenirPreviewSvg id={shop.souvenir.id} name={shop.souvenir.name} />
            </div>
            <div>
              <p className="shop-item-kind inline-flex items-center gap-1"><GameIcon name="gift" size={13} />{t('地方名產')}</p>
              <h3 lang="ja" className="font-jp">{shop.souvenir.name}<small>（{shop.souvenir.kana}）</small></h3>
            </div>
            <span className="shop-item-price">{souvenirOwned ? t('已收藏') : t('{count} 幣', { count: shop.souvenir.price })}</span>
          </div>
          <p className="shop-item-desc">{t(shop.souvenir.description)}</p>
          <div className="shop-item-example">
            <p className="font-jp" lang="ja">{shop.souvenir.exampleJa}</p>
            <small>{t(shop.souvenir.exampleZh)}</small>
          </div>
          <button type="button" className={`shop-buy ${souvenirOwned ? 'owned' : ''}`} onClick={buySouvenir} disabled={souvenirOwned}>
            {souvenirOwned ? <><GameIcon name="gift" size={14} /> {t('已收入和風伴手禮圖鑑冊')}</> : <><GameIcon name="bag" size={14} /> {t('收藏名產（{price} 幣）', { price: shop.souvenir.price })}</>}
          </button>
        </article>
      </div>

      {notice && <p className="shop-notice" role="status">{notice}</p>}
      <p className="shop-footnote">{t('金幣可透過答題（每題 +15）、景點打卡（+10）、每日漂流瓶（+50）與歌牌道場獲得。')}</p>
    </section>
  </div>;
}
