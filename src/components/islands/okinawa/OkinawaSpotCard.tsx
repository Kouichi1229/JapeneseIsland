'use client';

import type { OkinawaSpotCard as OkinawaSpotCardData } from '../../../features/okinawa/engine/okinawaSpotDeck';
import { okinawaSpotCardFor } from '../../../features/okinawa/engine/okinawaSpotDeck';
import { useOkinawaSpotCard } from '../../../features/okinawa/hooks/useOkinawaSpotCard';
import { useI18nOrDefault } from '../../../i18n';
import type { ActiveLocale } from '../../../i18n/types';

/** 景點說明卡的純呈現層；英文模式只顯示英文標題與介紹。 */
export function OkinawaSpotCardView({
  card,
  locale,
}: {
  card: OkinawaSpotCardData;
  locale: ActiveLocale;
}) {
  const english = locale === 'en';
  return <aside className="okinawa-spot-card" role="note" aria-live="polite">
    <p className="font-jp okinawa-spot-card-ja" lang="ja">{card.titleJa}</p>
    <p className="okinawa-spot-card-title">{english ? card.titleEn : card.titleZh}</p>
    <p className="okinawa-spot-card-body">{english ? card.bodyEn : card.bodyZh}</p>
  </aside>;
}

/** 景點說明卡：固定釘在畫面下方安全區的緊湊小卡，依語系切換中／英文。 */
export default function OkinawaSpotCard({ locale }: { locale?: ActiveLocale }) {
  const { locale: activeLocale } = useI18nOrDefault();
  const spotId = useOkinawaSpotCard();
  const card = okinawaSpotCardFor(spotId);
  if (!card) return null;
  return <OkinawaSpotCardView card={card} locale={locale ?? activeLocale} />;
}
