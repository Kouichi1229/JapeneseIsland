'use client';

import type { ActiveLocale } from '../../../../i18n/types';
import type { OkinawaShavedIceFlavorId } from '../../../../data/okinawa/shavedIce';
import type { OkinawaShavedIceController } from '../../../../features/okinawa/hooks/useOkinawaShavedIce';
import { getOkinawaShavedIceCopy } from './okinawaShavedIceCopy';
import { ShavedIceCupIcon } from './okinawaShavedIceIcons';
import SenagaShavedIceHeldCard from './SenagaShavedIceHeldCard';
import SenagaShavedIcePanel from './SenagaShavedIcePanel';

/**
 * 瀬長島刨冰攤位的整組 UI 疊層：靠近提示、六口味購買面板、手持狀態小卡。
 *
 * 由島嶼頁面傳入 `useOkinawaShavedIce` 的控制器，讓頁面本身維持精簡；
 * 購買規則與扣款仍在 `features/okinawa/` 的純邏輯與 `useProgress.spendCoins`。
 */
export default function SenagaShavedIceLayer({
  locale,
  coins,
  shavedIce,
  heldFlavorId,
  hidden = false,
}: {
  locale: ActiveLocale;
  coins: number;
  shavedIce: OkinawaShavedIceController;
  /** `state.heldShavedIceId`：目前拿在手上的口味。 */
  heldFlavorId: OkinawaShavedIceFlavorId | null;
  /** 開著關卡或對話面板時收起提示。 */
  hidden?: boolean;
}) {
  const copy = getOkinawaShavedIceCopy(locale);
  return <>
    {shavedIce.near && !shavedIce.open && !hidden && <button
      type="button"
      className="okinawa-shaved-ice-prompt"
      onClick={shavedIce.openStand}
    >
      <ShavedIceCupIcon size={24} />
      <span>
        <span className="font-jp block text-[12px] font-black leading-tight" lang="ja">{copy.standTitle}</span>
        <span className="block text-[10px] font-bold opacity-85">{copy.openPrompt}</span>
      </span>
    </button>}

    {heldFlavorId && !shavedIce.open && !hidden && <SenagaShavedIceHeldCard
      locale={locale}
      flavorId={heldFlavorId}
      onFinish={shavedIce.finish}
      onChange={shavedIce.change}
    />}

    {shavedIce.open && <SenagaShavedIcePanel
      locale={locale}
      coins={coins}
      notice={shavedIce.notice}
      onBuy={shavedIce.buy}
      onClose={shavedIce.closeStand}
    />}
  </>;
}
