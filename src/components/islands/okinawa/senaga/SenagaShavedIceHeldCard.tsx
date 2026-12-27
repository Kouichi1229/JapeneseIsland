'use client';

import type { ActiveLocale } from '../../../../i18n/types';
import {
  findOkinawaShavedIceFlavor,
  type OkinawaShavedIceFlavorId,
} from '../../../../data/okinawa/shavedIce';
import { getOkinawaShavedIceCopy } from './okinawaShavedIceCopy';
import { IceCloseIcon, ShavedIceCupIcon } from './okinawaShavedIceIcons';

/**
 * 手持刨冰狀態小卡：隨時「享用完畢（收起）」或「換個口味」。
 *
 * 只負責呈現與按鈕事件，手持口味本身存在 `jli-okinawa`，
 * 因此切換分區地圖時刨冰仍穩穩拿在右手上。
 */
export default function SenagaShavedIceHeldCard({
  locale,
  flavorId,
  onFinish,
  onChange,
}: {
  locale: ActiveLocale;
  flavorId: OkinawaShavedIceFlavorId;
  onFinish: () => void;
  onChange: () => void;
}) {
  const copy = getOkinawaShavedIceCopy(locale);
  const flavor = findOkinawaShavedIceFlavor(flavorId);
  if (!flavor) return null;
  const name = locale === 'en' ? flavor.nameEn : flavor.nameZh;
  return <div className="okinawa-shaved-ice-held" role="status" aria-live="polite">
    <span className="okinawa-shaved-ice-held-cup">
      <ShavedIceCupIcon size={26} iceColor={flavor.iceColor} syrupColor={flavor.syrupColor} />
    </span>
    <div className="min-w-0 flex-1">
      <p className="text-[9px] font-black tracking-[0.14em] text-[#2f6c92]">{copy.heldTitle}</p>
      <p className="font-jp truncate text-[11.5px] font-black leading-tight text-[#123f63]" lang="ja">{flavor.nameJa}</p>
      <p className="mt-0.5 text-[10px] leading-snug text-[#3f6d8d]">{copy.heldBody(name)}</p>
    </div>
    <div className="okinawa-shaved-ice-held-actions">
      <button type="button" className="okinawa-shaved-ice-chip" onClick={onChange}>{copy.change}</button>
      <button type="button" className="okinawa-shaved-ice-chip is-finish" onClick={onFinish}>
        <IceCloseIcon size={11} /> {copy.finish}
      </button>
    </div>
  </div>;
}
