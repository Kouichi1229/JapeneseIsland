'use client';

import { OKINAWA_PASSPORT_CARDS, OKINAWA_SOUVENIRS, type OkinawaHandPropId, type OkinawaSouvenirId, type OkinawaSvgId } from '../../../data/okinawa';
import { HandPropIcon } from '../../svg/HandPropIcons';
import { OkinawaSouvenirCard } from '../../svg/OkinawaSouvenirCards';
import type { ActiveLocale } from '../../../i18n/types';
import { getOkinawaCopy } from './okinawaCopy';

/**
 * 和風伴手禮圖鑑冊的沖繩館。
 *
 * 4 樣 3D 手持物用既有的 HandPropIcon 呈現，4 樣 SVG 用 OkinawaSouvenirCard；
 * 總數與全站圖鑑一致，未開放的項目顯示施工中。
 */
export default function OkinawaSouvenirBook({
  locale,
  unlockedIds,
  onClose,
}: {
  locale: ActiveLocale;
  unlockedIds: OkinawaSouvenirId[];
  onClose: () => void;
}) {
  const copy = getOkinawaCopy(locale);
  const total = OKINAWA_SOUVENIRS.length + OKINAWA_PASSPORT_CARDS.length;
  const owned = [...OKINAWA_SOUVENIRS, ...OKINAWA_PASSPORT_CARDS]
    .filter((item) => unlockedIds.includes(item.id)).length;

  return <div className="okinawa-modal-backdrop" role="dialog" aria-modal="true" aria-label={copy.book.title}>
    <div className="okinawa-book-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-black tracking-[0.2em] text-[#c1572f]">{copy.book.okinawaSection}</p>
          <h3 className="text-xl font-black text-[#3d2b1f]">{copy.book.title}</h3>
          <p className="mt-0.5 text-xs font-bold text-[#8a6a45]">{copy.book.total(owned, total)}</p>
        </div>
        <button type="button" onClick={onClose} className="okinawa-icon-btn" aria-label={copy.book.close}>✕</button>
      </div>

      <div className="okinawa-book-grid mt-3">
        {OKINAWA_SOUVENIRS.map((souvenir) => {
          const isOwned = unlockedIds.includes(souvenir.id);
          const name = locale === 'en' ? souvenir.nameEn : souvenir.nameZh;
          return <article key={souvenir.id} className={`okinawa-book-item ${isOwned ? 'is-owned' : 'is-locked'}`}>
            <div className="okinawa-book-art">
              {souvenir.kind === 'svg'
                ? <OkinawaSouvenirCard id={souvenir.id as OkinawaSvgId} unlocked={isOwned} className="h-full w-full" />
                : <HandPropIcon id={souvenir.id as OkinawaHandPropId} className="h-full w-full" />}
            </div>
            <div className="mt-1 flex items-center justify-between gap-1">
              <span className="rounded-full bg-[#f0dcc0] px-1.5 py-0.5 text-[9px] font-black text-[#7a5432]">
                {souvenir.kind === '3d' ? '3D' : 'SVG'}
              </span>
              <span className="text-[9px] font-bold text-[#8a6a45]">{isOwned ? copy.book.owned : souvenir.implemented ? '???' : copy.book.comingSoon}</span>
            </div>
            <p className="font-jp mt-1 text-[11px] font-black leading-tight text-[#3d2b1f]" lang="ja">{souvenir.nameJa}</p>
            <p className="font-jp text-[10px] font-semibold leading-tight text-[#6b5844]">{name}</p>
          </article>;
        })}
      </div>

      <p className="mt-3 text-[11px] font-black tracking-[0.16em] text-[#c1572f]">{copy.book.passportSection}</p>
      <div className="okinawa-book-grid mt-1">
        {OKINAWA_PASSPORT_CARDS.map((card) => {
          const isOwned = unlockedIds.includes(card.id);
          const name = locale === 'en' ? card.nameEn : card.nameZh;
          return <article key={card.id} className={`okinawa-book-item ${isOwned ? 'is-owned' : 'is-locked'}`}>
            <div className="okinawa-book-art">
              <OkinawaSouvenirCard id={card.id} unlocked={isOwned} className="h-full w-full" />
            </div>
            <div className="mt-1 flex items-center justify-between gap-1">
              <span className="rounded-full bg-[#f0dcc0] px-1.5 py-0.5 text-[9px] font-black text-[#7a5432]">SVG</span>
              <span className="text-[9px] font-bold text-[#8a6a45]">{isOwned ? copy.book.owned : copy.book.passportLocked}</span>
            </div>
            <p className="font-jp mt-1 text-[11px] font-black leading-tight text-[#3d2b1f]" lang="ja">{card.nameJa}</p>
            <p className="font-jp text-[10px] font-semibold leading-tight text-[#6b5844]">{name}</p>
          </article>;
        })}
      </div>

      <button type="button" onClick={onClose} className="okinawa-chip mt-3">{copy.book.close}</button>
    </div>
  </div>;
}
