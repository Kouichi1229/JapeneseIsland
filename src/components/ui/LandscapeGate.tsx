'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { GameIcon } from './GameIcons';
import { LanguageSwitcher, useI18n } from '../../i18n';

const PORTRAIT_PHONE_QUERY = '(orientation: portrait) and (max-width: 767px)';

/**
 * 手機直向時的統一遊玩姿勢引導：提示玩家橫放手機進入掌上遊戲機視野。
 * 「暫時維持直向」只關閉本次提示，轉回橫向再轉直向時會重新提醒。
 * 單字冒險島的戰鬥已改為直向單欄作答，不再以遮罩阻擋直向玩家。
 */
export default function LandscapeGate() {
  const { t } = useI18n();
  const pathname = usePathname();
  const [portraitPhone, setPortraitPhone] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(PORTRAIT_PHONE_QUERY);
    const update = () => {
      setPortraitPhone(media.matches);
      if (!media.matches) setDismissed(false);
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  if (pathname?.startsWith('/vocab-rpg')) return null;
  if (!portraitPhone || dismissed) return null;

  return <div className="landscape-gate" role="dialog" aria-modal="true" aria-labelledby="landscape-gate-title">
    <div className="landscape-gate-card">
      <div className="landscape-gate-icon" aria-hidden="true">
        <span className="landscape-gate-phone"><GameIcon name="phone" size={54} /></span>
        <span className="landscape-gate-rotate"><GameIcon name="rotate" size={28} /></span>
      </div>
      <p className="landscape-gate-kicker">LANDSCAPE GAME MODE</p>
      <h2 id="landscape-gate-title">{t('請將手機橫放')}</h2>
      <p className="landscape-gate-copy">
        {t('體驗《太陽島ポカポカ》最佳 3D 掌上遊戲機視野：左手搖桿移動、右手滑動轉鏡頭。')}
      </p>
      <LanguageSwitcher compact />
      <button type="button" className="landscape-gate-dismiss" onClick={() => setDismissed(true)}>
        {t('暫時維持直向')}
      </button>
    </div>
  </div>;
}
