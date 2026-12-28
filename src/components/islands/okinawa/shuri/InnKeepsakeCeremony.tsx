'use client';

/**
 * 第三幕紀念品演出：三線書籤從老闆娘手上飛向玩家、放大停留、收進背包，
 * 並在畫面上方亮出「獲得紀念品」中英字卡。
 *
 * 位置與時間感全由 CSS 依 `data-phase` 切換；時間軸在
 * `features/okinawa/engine/okinawaInnKeepsake.ts`，本檔只負責畫面。
 */
import { useEffect, useState, type CSSProperties } from 'react';
import type { ActiveLocale } from '../../../../i18n/types';
import { okinawaInnAct } from '../../../../data/okinawa/shuriInnStay';
import {
  OKINAWA_INN_KEEPSAKE_TIMELINE,
  isOkinawaInnKeepsakeBagVisible,
  isOkinawaInnKeepsakeCaptionVisible,
  okinawaInnKeepsakePhaseAt,
  type OkinawaInnKeepsakePhase,
} from '../../../../features/okinawa/engine/okinawaInnKeepsake';
import { getOkinawaInnCopy } from './okinawaInnCopy';

const TIMING_STYLE = {
  '--keepsake-fly': `${OKINAWA_INN_KEEPSAKE_TIMELINE.flyMs}ms`,
  '--keepsake-stow': `${OKINAWA_INN_KEEPSAKE_TIMELINE.stowMs}ms`,
} as CSSProperties;

const PHASE_POLL_MS = 80;

function SanshinBookmarkIcon() {
  return <svg width="64" height="64" viewBox="0 0 48 64" fill="none" aria-hidden="true">
    <path d="M12 2h24a3 3 0 0 1 3 3v52l-15-6.5L9 57V5a3 3 0 0 1 3-3z" fill="#f6c844" stroke="#c99427" strokeWidth="2" />
    <circle cx="24" cy="31" r="7.6" fill="#e04f33" stroke="#8a3a24" strokeWidth="1.6" />
    <circle cx="24" cy="31" r="3.2" fill="#fff6e2" />
    <path d="M24 23.4V12" stroke="#8a3a24" strokeWidth="3" strokeLinecap="round" />
    <path d="M20.2 23.6 24 12M27.8 23.6 24 12" stroke="#7a3a1e" strokeWidth="1" />
    <path d="M21.4 12h5.2" stroke="#d4af37" strokeWidth="2.6" strokeLinecap="round" />
  </svg>;
}

function BagIcon() {
  return <svg width="30" height="30" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M7 14h26l-2.4 19a4 4 0 0 1-4 3.6H13.4a4 4 0 0 1-4-3.6L7 14z" fill="#d39a5c" stroke="#8a5a2a" strokeWidth="2" />
    <path d="M14 14v-2.6a6 6 0 0 1 12 0V14" stroke="#8a5a2a" strokeWidth="2" />
    <path d="M13 20h14" stroke="#fff6e2" strokeWidth="2.2" strokeLinecap="round" />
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
    // 先以 spawn 相位掛載在老闆娘身旁，下一幀才切到 flying，CSS 才有起飛距離可過渡。
    setPhase('spawn');
    let startedAt = performance.now();
    const raf = window.requestAnimationFrame(() => {
      startedAt = performance.now();
      setPhase('flying');
    });
    const poll = window.setInterval(() => {
      const next = okinawaInnKeepsakePhaseAt(performance.now() - startedAt);
      setPhase(next);
      if (next === 'done') window.clearInterval(poll);
    }, PHASE_POLL_MS);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(poll);
    };
  }, [active]);

  if (phase === 'hidden' || phase === 'done') return null;

  const copy = getOkinawaInnCopy(locale);
  const reward = okinawaInnAct('farewell').reward;
  const bagVisible = isOkinawaInnKeepsakeBagVisible(phase);

  return <div className="okinawa-keepsake" data-phase={phase} style={TIMING_STYLE} aria-live="polite">
    <div className="okinawa-keepsake-icon"><SanshinBookmarkIcon /></div>
    <div className="okinawa-keepsake-bag" data-visible={bagVisible ? 'true' : 'false'}>
      <BagIcon />
      <span className="okinawa-keepsake-bag-plus" aria-hidden="true">+1</span>
      {bagVisible && <span className="okinawa-keepsake-bag-label">{copy.keepsakeBag}</span>}
    </div>
    {isOkinawaInnKeepsakeCaptionVisible(phase) && <div className="okinawa-keepsake-card" role="status">
      <p className="okinawa-keepsake-title">{copy.keepsakeTitle}</p>
      <p className="okinawa-keepsake-subtitle">{copy.keepsakeSubtitle}</p>
      {reward && <p className="okinawa-keepsake-name">{locale === 'en' ? reward.nameEn : reward.nameZh}</p>}
    </div>}
  </div>;
}
