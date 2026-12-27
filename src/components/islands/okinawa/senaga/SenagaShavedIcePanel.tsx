'use client';

import Link from 'next/link';
import type { ActiveLocale } from '../../../../i18n/types';
import {
  OKINAWA_SHAVED_ICE_FLAVORS,
  type OkinawaShavedIceFlavorId,
} from '../../../../data/okinawa/shavedIce';
import type { ShavedIceNotice } from '../../../../features/okinawa/hooks/useOkinawaShavedIce';
import { getOkinawaShavedIceCopy } from './okinawaShavedIceCopy';
import {
  CoinIcon,
  IceCloseIcon,
  IceSparkIcon,
  MapReturnIcon,
  ShavedIceCupIcon,
} from './okinawaShavedIceIcons';

/**
 * 瀬長島刨冰攤位的六種口味購買面板。
 *
 * 價格與口味全部來自 `data/okinawa/shavedIce.ts`；金幣不足時按鈕轉為
 * 鎖定樣式並顯示親切提示與「回群島地圖賺金幣」引導，絕不提供免費優待。
 */
export default function SenagaShavedIcePanel({
  locale,
  coins,
  notice,
  onBuy,
  onClose,
}: {
  locale: ActiveLocale;
  coins: number;
  notice: ShavedIceNotice | null;
  onBuy: (flavorId: OkinawaShavedIceFlavorId) => void;
  onClose: () => void;
}) {
  const copy = getOkinawaShavedIceCopy(locale);
  return <div className="okinawa-shaved-ice-backdrop" role="presentation" onClick={onClose}>
    <div
      className="okinawa-shaved-ice-panel"
      role="dialog"
      aria-modal="true"
      aria-label={copy.standTitle}
      onClick={(event) => event.stopPropagation()}
    >
      <header className="okinawa-shaved-ice-head">
        <span className="okinawa-shaved-ice-mark"><ShavedIceCupIcon size={24} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="font-jp text-[15px] font-black leading-tight text-[#123f63]" lang="ja">{copy.standTitle}</h2>
          <p className="mt-0.5 text-[11px] leading-snug text-[#3f6d8d]">{copy.standSubtitle}</p>
        </div>
        <span className="okinawa-shaved-ice-wallet">
          <CoinIcon size={13} /> {copy.coinsLabel(coins)}
        </span>
        <button type="button" className="okinawa-icon-btn" onClick={onClose} aria-label={copy.close}>
          <IceCloseIcon size={14} />
        </button>
      </header>

      <ul className="okinawa-shaved-ice-list">
        {OKINAWA_SHAVED_ICE_FLAVORS.map((flavor) => {
          const affordable = coins >= flavor.price;
          return <li key={flavor.id} className={`okinawa-shaved-ice-card ${affordable ? '' : 'is-locked'}`}>
            <span className="okinawa-shaved-ice-cup">
              <ShavedIceCupIcon size={30} iceColor={flavor.iceColor} syrupColor={flavor.syrupColor} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-jp text-[12.5px] font-black leading-tight text-[#123f63]" lang="ja">{flavor.nameJa}</p>
              <p className="mt-0.5 text-[11px] font-bold leading-tight text-[#2f5f80]">{locale === 'en' ? flavor.nameEn : flavor.nameZh}</p>
              <p className="mt-1 text-[10px] leading-snug text-[#4f708a]">{locale === 'en' ? flavor.noteEn : flavor.noteZh}</p>
              {flavor.badgeZh && <p className="okinawa-shaved-ice-badge">
                <IceSparkIcon size={10} /> {locale === 'en' ? flavor.badgeEn : flavor.badgeZh}
              </p>}
            </div>
            <button
              type="button"
              className={`okinawa-shaved-ice-buy ${affordable ? '' : 'is-locked'}`}
              onClick={() => onBuy(flavor.id)}
              aria-disabled={!affordable}
            >
              <span className="font-jp text-[11px] font-black" lang="ja">{copy.priceLabel(flavor.price)}</span>
              <span className="text-[10px] font-bold">{copy.buy}</span>
            </button>
          </li>;
        })}
      </ul>

      {notice?.kind === 'insufficient' && <div className="okinawa-shaved-ice-notice is-warn" role="alert">
        <p>{copy.insufficient}</p>
        <Link href="/" className="okinawa-shaved-ice-map-link">
          <MapReturnIcon size={13} /> {copy.backToIslands}
        </Link>
      </div>}

      {notice?.kind === 'purchased' && <div className="okinawa-shaved-ice-notice is-ok" role="status">
        <p>{copy.purchased(locale === 'en'
          ? (OKINAWA_SHAVED_ICE_FLAVORS.find((flavor) => flavor.id === notice.flavorId)?.nameEn ?? '')
          : (OKINAWA_SHAVED_ICE_FLAVORS.find((flavor) => flavor.id === notice.flavorId)?.nameZh ?? ''))}</p>
      </div>}

      <button type="button" className="okinawa-shaved-ice-close" onClick={onClose}>{copy.close}</button>
    </div>
  </div>;
}
