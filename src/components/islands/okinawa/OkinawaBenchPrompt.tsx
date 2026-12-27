'use client';

/**
 * 長椅互動提示：靠近長椅時顯示「坐下休息」，
 * 坐下後原地換成「起身繼續觀光」，點一下就能站起來。
 */
import React from 'react';
import { getOkinawaCopy } from './okinawaCopy';
import type { ActiveLocale } from '../../../i18n/types';
import type { OkinawaBenchController } from '../../../features/okinawa/hooks/useOkinawaBenchSitting';

export interface OkinawaBenchPromptProps {
  bench: OkinawaBenchController;
  locale: ActiveLocale;
}

export const OkinawaBenchPrompt: React.FC<OkinawaBenchPromptProps> = ({ bench, locale }) => {
  const copy = getOkinawaCopy(locale);
  const sitting = Boolean(bench.sittingId);
  if (!sitting && !bench.nearBenchId) return null;
  const handleClick = () => {
    if (sitting) {
      bench.stand();
      return;
    }
    if (bench.nearBenchId) bench.sit(bench.nearBenchId);
  };
  return (
    <button
      type="button"
      className={`okinawa-bench-prompt${sitting ? ' is-sitting' : ''}`}
      onClick={handleClick}
      data-bench-sitting={sitting ? 'true' : 'false'}
    >
      <span className="okinawa-bench-prompt-icon" aria-hidden="true">🪑</span>
      {sitting ? copy.hud.benchStand : copy.hud.benchSit}
    </button>
  );
};

export default OkinawaBenchPrompt;
