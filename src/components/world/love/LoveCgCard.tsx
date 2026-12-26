'use client';

/**
 * 相簿的一張 16:9 白框明信片。
 *
 * 已解鎖：顯示事件 CG 與底部深色資訊條，右側藍色「▶」可重播該場心動劇場。
 * 未解鎖：顯示櫻花粉封蠟信封與解鎖條件；若已達成該事件等級，資訊條會出現
 * 「重新挑戰解鎖 CG」，讓玩家再選一次最心動的回應，不會永久錯過。
 */
import { useState, type CSSProperties } from 'react';
import type { LoveCgCharacterMeta, LoveCgMeta } from '../../../data/love/loveCgs';
import { loveLevelMeta } from '../../../features/love/selectors/loveProgress';
import { useI18n } from '../../../i18n';

type LoveCgCardProps = {
  cg: LoveCgMeta;
  character: LoveCgCharacterMeta;
  unlocked: boolean;
  /** 尚未解鎖但玩家已達成事件等級：可重新挑戰。 */
  rechallenge: boolean;
  onOpen: () => void;
  onReplay: () => void;
  onRechallenge: () => void;
};

export default function LoveCgCard({
  cg, character, unlocked, rechallenge, onOpen, onReplay, onRechallenge,
}: LoveCgCardProps) {
  const { t, locale } = useI18n();
  const [failed, setFailed] = useState(false);
  const title = locale === 'en' ? cg.titleEn : cg.titleZh;
  const style = {
    '--love-cg-theme': character.themeColor,
    '--love-cg-soft': character.softColor,
  } as CSSProperties;
  const showImage = unlocked && cg.isAvailable && !failed;
  const heart = loveLevelMeta(cg.heartLevel).heart;

  return <div
    className={`love-cg-card ${showImage ? 'is-unlocked' : 'is-locked'}`}
    style={style}
    role={showImage ? 'button' : undefined}
    tabIndex={showImage ? 0 : undefined}
    onClick={showImage ? onOpen : undefined}
    onKeyDown={showImage ? (event) => { if (event.key === 'Enter' || event.key === ' ') onOpen(); } : undefined}
    aria-label={showImage
      ? t('放大欣賞 {number} {title}', { number: cg.numberLabel, title })
      : t('{number} 尚未解鎖', { number: cg.numberLabel })}
  >
    <div className="love-cg-card-frame">
      <div className="love-cg-card-media">
        {showImage
          ? <img
              src={cg.imageUrl}
              alt={title}
              draggable={false}
              onError={() => setFailed(true)}
            />
          : <div className="love-cg-card-envelope">
              <span className="love-cg-envelope-seal">{heart}</span>
              <span className="love-cg-envelope-icon" aria-hidden="true">✉</span>
              <small className="love-cg-envelope-hint">{t(cg.unlockHint)}</small>
            </div>}
        <span className="love-cg-card-number">{cg.numberLabel}</span>
      </div>
      <div className="love-cg-card-info">
        <span className="love-cg-card-title">
          <b>{cg.numberLabel}</b>
          {title}
        </span>
        {showImage && <button
          type="button"
          className="love-cg-card-play"
          onClick={(event) => { event.stopPropagation(); onReplay(); }}
          aria-label={t('重播 {title}', { title })}
          title={t('播放重溫')}
        >▶</button>}
        {!showImage && rechallenge && <button
          type="button"
          className="love-cg-card-rechallenge"
          onClick={(event) => { event.stopPropagation(); onRechallenge(); }}
          aria-label={t('重新挑戰 {title} 解鎖 CG', { title })}
          title={t('重新挑戰解鎖 CG')}
        >{t('重新挑戰解鎖 CG')}</button>}
      </div>
    </div>
  </div>;
}
