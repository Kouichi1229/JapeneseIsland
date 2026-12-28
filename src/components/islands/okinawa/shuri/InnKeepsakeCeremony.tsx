'use client';

/**
 * 第三幕紀念品字卡：書籤在 3D 場景中升到玩家頭頂展示時，
 * 畫面上方同步亮出「獲得三味線書籤／Get sanshin bookmark」。
 *
 * 書籤本身、放大縮小與收進口袋的動畫都在 `InnBookmarkAcquisition`；
 * 時間軸在 `features/okinawa/engine/okinawaInnKeepsake.ts`，本檔只負責字卡。
 */
import { useEffect, useState } from 'react';
import type { ActiveLocale } from '../../../../i18n/types';
import { okinawaInnAct } from '../../../../data/okinawa/shuriInnStay';
import {
  isOkinawaInnKeepsakeCaptionVisible,
  okinawaInnKeepsakePhaseAt,
  type OkinawaInnKeepsakePhase,
} from '../../../../features/okinawa/engine/okinawaInnKeepsake';
import { getOkinawaInnCopy } from './okinawaInnCopy';

const PHASE_POLL_MS = 80;

function SanshinBookmarkIcon() {
  return <svg width="34" height="46" viewBox="0 0 48 64" fill="none" aria-hidden="true">
    <path d="M12 2h24a3 3 0 0 1 3 3v52l-15-6.5L9 57V5a3 3 0 0 1 3-3z" fill="#f6c844" stroke="#c99427" strokeWidth="2" />
    <circle cx="24" cy="31" r="7.6" fill="#e04f33" stroke="#8a3a24" strokeWidth="1.6" />
    <circle cx="24" cy="31" r="3.2" fill="#fff6e2" />
    <path d="M24 23.4V12" stroke="#8a3a24" strokeWidth="3" strokeLinecap="round" />
    <path d="M20.2 23.6 24 12M27.8 23.6 24 12" stroke="#7a3a1e" strokeWidth="1" />
    <path d="M21.4 12h5.2" stroke="#d4af37" strokeWidth="2.6" strokeLinecap="round" />
  </svg>;
}

export default function InnKeepsakeCeremony({
  locale,
  active,
}: {
  locale: ActiveLocale;
  /** 第三幕開始（老闆娘遞出三線書籤）時為 true。 */
  active: boolean;
}) {
  const [phase, setPhase] = useState<OkinawaInnKeepsakePhase>('hidden');

  useEffect(() => {
    if (!active) {
      setPhase('hidden');
      return;
    }
    const startedAt = performance.now();
    setPhase('rising');
    const poll = window.setInterval(() => {
      const next = okinawaInnKeepsakePhaseAt(performance.now() - startedAt);
      setPhase(next);
      if (next === 'done') window.clearInterval(poll);
    }, PHASE_POLL_MS);
    return () => window.clearInterval(poll);
  }, [active]);

  if (!isOkinawaInnKeepsakeCaptionVisible(phase)) return null;

  const copy = getOkinawaInnCopy(locale);
  const reward = okinawaInnAct('farewell').reward;
  return <div className="okinawa-keepsake" data-phase={phase} aria-live="polite">
    <div className="okinawa-keepsake-card" role="status">
      <span className="okinawa-keepsake-icon"><SanshinBookmarkIcon /></span>
      <span className="okinawa-keepsake-text">
        <span className="okinawa-keepsake-title">{copy.keepsakeTitle}</span>
        <span className="okinawa-keepsake-subtitle">{copy.keepsakeSubtitle}</span>
        {reward && <span className="okinawa-keepsake-name">{locale === 'en' ? reward.nameEn : reward.nameZh}</span>}
      </span>
    </div>
  </div>;
}
