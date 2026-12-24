'use client';

import { LOVE_VOICE_BUNDLED_ENGINE_NOTE, LOVE_VOICE_CREDITS } from '../../../data/love/voiceCredits';
import { useI18n } from '../../../i18n';

/** VOICEVOX 官方利用規約要求的 Credit 標示區塊。 */
export default function LoveVoiceCredit({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  if (compact) {
    return <p className="love-voice-credit-compact" aria-label={t('VOICEVOX 語音版權聲明')}>
      <span>Voice Credit</span>
      {LOVE_VOICE_CREDITS.join(' / ')}
    </p>;
  }
  return <section className="love-voice-credit" aria-label={t('VOICEVOX 語音版權聲明')}>
    <header>
      <span className="love-voice-credit-eyebrow">VOICE CREDIT</span>
      <h4>{t('VOICEVOX 語音版權聲明')}</h4>
    </header>
    <p className="love-voice-credit-lead">
      {t('本作部分角色日文語音使用免費開源語音合成軟體 VOICEVOX 製作，依官方利用規約標示如下：')}
    </p>
    <ul className="love-voice-credit-list">
      {LOVE_VOICE_CREDITS.map((credit) => <li key={credit}>{credit}</li>)}
    </ul>
    <p className="love-voice-credit-note">
      {t('各聲源庫（雨晴はう、玄野武宏、冥鳴ひまり、剣崎雌雄、東北きりたん、離途）之利用規約與 VOICEVOX 官方規範均嚴格遵守。')}
    </p>
    <p className="love-voice-credit-engine">{t(LOVE_VOICE_BUNDLED_ENGINE_NOTE)}</p>
  </section>;
}
