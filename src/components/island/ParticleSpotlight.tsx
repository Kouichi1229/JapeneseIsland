'use client';

import { useState } from 'react';
import { useI18n } from '../../i18n';

const PARTICLE_TOKENS = new Set(['は', 'が']);

function patternTokens(pattern: string): string[] {
  return pattern
    .replace(/[（(][^）)]*[）)]/g, ' ')
    .split(/[／/・、\s]+/u)
    .map((token) => token.replace(/[〜~～]/g, '').trim())
    .filter(Boolean);
}

export default function ParticleSpotlight({ pattern }: { pattern: string }) {
  const { t } = useI18n();
  const tokens = patternTokens(pattern);
  const [mode, setMode] = useState<'ha' | 'ga'>(tokens.includes('が') && !tokens.includes('は') ? 'ga' : 'ha');
  const isHa = mode === 'ha';

  return <>
    <div className="particle-toggle" role="group" aria-label={t('切換助詞視角')}>
      <button type="button" className={isHa ? 'is-active' : ''} onClick={() => setMode('ha')} aria-pressed={isHa}>
        <b lang="ja" className="font-jp">は</b><span>{t('主題廣角光')}</span>
      </button>
      <button type="button" className={!isHa ? 'is-active' : ''} onClick={() => setMode('ga')} aria-pressed={!isHa}>
        <b lang="ja" className="font-jp">が</b><span>{t('焦點聚光燈')}</span>
      </button>
    </div>
    <div className={`particle-stage ${isHa ? 'is-ha' : 'is-ga'}`}>
      <span className="particle-glow" aria-hidden="true" />
      <span className="particle-cone" aria-hidden="true" />
      <svg className="particle-figure" viewBox="0 0 64 84" aria-hidden="true" focusable="false">
        <circle cx="32" cy="17" r="11" fill="currentColor" />
        <path d="M12 80c1-17 9-28 20-28s19 11 20 28z" fill="currentColor" opacity=".85" />
        <circle cx="27.5" cy="16" r="1.7" fill="#0f172a" />
        <circle cx="36.5" cy="16" r="1.7" fill="#0f172a" />
      </svg>
      <div className="particle-stage-copy">
        <p className="particle-sentence font-jp" lang="ja">田中さん<span>{isHa ? 'は' : 'が'}</span>先生です。</p>
        <span className="particle-light-label">{isHa ? t('廣角光・照亮整個話題') : t('聚光燈・鎖定新資訊焦點')}</span>
      </div>
    </div>
    <p className="interactive-explain">
      {isHa
        ? t('「は」像廣角光，把雙方已知的話題整片照亮：田中さん是我們正在聊的人，重點在後面的「先生です」。')
        : t('「が」像聚光燈，把新資訊打亮：當老師的人是田中さん，焦點落在「が」前面的名詞，語氣帶有發現或對比感。')}
    </p>
  </>;
}
