'use client';

import { useEffect, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import {
  LOVE_FORTUNE_BY_ID,
  drawLoveFortuneForDate,
  loveLuckyColorForDate,
} from '../../../data/love/omikuji';
import type { LoveIslandStore } from '../../../features/love/hooks/useLoveIslandState';
import { playDangoChime, playSuzuBell, playUiClick } from '../../../utils/soundEffects';
import { useI18n } from '../../../i18n';

type LoveOmikujiModalProps = {
  night: boolean;
  love: LoveIslandStore;
  onClose: () => void;
  onOpenWardrobe?: () => void;
};

export default function LoveOmikujiModal({ night, love, onClose, onOpenWardrobe }: LoveOmikujiModalProps) {
  const { t, locale } = useI18n();
  const [shaking, setShaking] = useState(false);
  const [revealed, setRevealed] = useState(() => love.state.omikuji?.date === love.today);
  const luckyColor = loveLuckyColorForDate(love.today);
  const drawnFortune = love.state.omikuji?.date === love.today
    ? LOVE_FORTUNE_BY_ID.get(love.state.omikuji.fortuneId) ?? drawLoveFortuneForDate(love.today)
    : null;

  useEffect(() => {
    if (love.state.omikuji?.date === love.today) setRevealed(true);
  }, [love.state.omikuji, love.today]);

  const shakeAndDraw = () => {
    if (revealed) return;
    playUiClick();
    playSuzuBell();
    setShaking(true);
    window.setTimeout(() => {
      love.drawOmikuji();
      setRevealed(true);
      setShaking(false);
      playDangoChime();
    }, 620);
  };

  const fortune = drawnFortune;

  return <div className="love-radar-backdrop" role="presentation" onClick={onClose}>
    <section
      className={`love-omikuji ${night ? 'is-night' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="love-omikuji-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="love-dialog-close" onClick={onClose} aria-label={t('關閉戀愛御神籤')}>×</button>
      <header className="love-radar-head">
        <span className="love-dialog-eyebrow"><GameIcon name="bell" size={14} /> えんむすび おみくじ</span>
        <h3 id="love-omikuji-title">{t('結緣神社・戀愛御神籤')}</h3>
        <p>{t('搖響鈴繩、投下香油錢，抽一支今日的戀愛御神籤。幸運色與穿搭建議每天都會更新。')}</p>
      </header>

      <div className="love-omikuji-stage">
        <div className={`love-bell-rig ${shaking ? 'is-shaking' : ''}`} aria-hidden="true">
          <span className="love-bell-rope" />
          <span className="love-bell-body"><GameIcon name="bell" size={44} /></span>
          <span className="love-saisen-box">{t('賽錢')}</span>
        </div>
        {!revealed && <button type="button" className="love-omikuji-draw" onClick={shakeAndDraw} disabled={shaking}>
          <GameIcon name="bell" size={16} /> {shaking ? t('籤筒搖動中…') : t('搖鈴抽戀愛御神籤')}
        </button>}
      </div>

      {revealed && fortune && <div className={`love-omikuji-result fortune-${fortune.id}`}>
        <div className="love-omikuji-badge" style={{ ['--fortune-color' as string]: fortune.color }}>
          <span lang="ja">{fortune.labelJa}</span>
          <small>{locale === 'en' ? fortune.labelEn : fortune.labelZh}</small>
        </div>
        <p className="love-omikuji-message" lang="ja">{fortune.messageJa}</p>
        <p className="love-omikuji-message-local">{locale === 'en' ? fortune.messageEn : fortune.messageZh}</p>

        <div className="love-omikuji-details">
          <div className="love-lucky-color">
            <span className="love-lucky-swatch" style={{ background: luckyColor.hex }} aria-hidden="true" />
            <span>
              <small>{t('今日幸運色')}</small>
              <b>{locale === 'en' ? luckyColor.nameEn : luckyColor.nameZh}</b>
            </span>
          </div>
          <div className="love-outfit-hint">
            <small>{t('建議穿搭風格')}</small>
            <p>{locale === 'en' ? fortune.outfitEn : fortune.outfitZh}</p>
          </div>
        </div>

        <p className="love-omikuji-outfit-ja" lang="ja">{fortune.outfitJa}</p>
        <p className="love-omikuji-note"><GameIcon name="sparkle" size={13} /> {t('籤詩僅供遊戲內收藏，不宣稱真實運勢。')}</p>
        {onOpenWardrobe && <button type="button" className="love-omikuji-wardrobe" onClick={onOpenWardrobe}>
          <GameIcon name="shirt" size={15} /> {t('去裝扮小人，換上幸運色')}
        </button>}
      </div>}
    </section>
  </div>;
}
