'use client';

import { okinawaSpotCardFor } from '../../../features/okinawa/engine/okinawaSpotDeck';
import { useOkinawaSpotCard } from '../../../features/okinawa/hooks/useOkinawaSpotCard';

/** 景點說明卡：純繁體中文、固定釘在畫面下方安全區的緊湊小卡。 */
export default function OkinawaSpotCard() {
  const spotId = useOkinawaSpotCard();
  const card = okinawaSpotCardFor(spotId);
  if (!card) return null;
  return <aside className="okinawa-spot-card" role="note" aria-live="polite">
    <p className="font-jp okinawa-spot-card-ja" lang="ja">{card.titleJa}</p>
    <p className="okinawa-spot-card-title">{card.titleZh}</p>
    <p className="okinawa-spot-card-body">{card.bodyZh}</p>
  </aside>;
}
