'use client';

/**
 * 海風語錄漂流瓶的閱讀卡：日文、假名、中英翻譯與文化防翻車吐槽。
 * 從 LoveIslandSandbox 抽出的純顯示元件，避免沙盒主檔超過 400 行。
 */
import type { LoveBottleQuote } from '../../../data/love/island';
import { GameIcon } from '../../ui/GameIcons';
import { useI18n } from '../../../i18n';

type LoveBottleCardProps = {
  bottle: LoveBottleQuote;
  index: number;
  collected: boolean;
  onClose: () => void;
  onCollect: () => void;
};

export default function LoveBottleCard({ bottle, index, collected, onClose, onCollect }: LoveBottleCardProps) {
  const { t, locale } = useI18n();
  return <div className="love-radar-backdrop" role="presentation" onClick={onClose}>
    <section className="love-bottle-card" role="dialog" aria-modal="true" aria-labelledby="love-bottle-title" onClick={(event) => event.stopPropagation()}>
      <button type="button" className="love-dialog-close" onClick={onClose} aria-label={t('關閉語錄漂流瓶')}>×</button>
      <header className="love-radar-head">
        <span className="love-dialog-eyebrow"><GameIcon name="bottle" size={14} /> ことばの びん</span>
        <h3 id="love-bottle-title">{t('海風語錄漂流瓶 {index}/5', { index: index + 1 })}</h3>
      </header>
      <p className="love-bottle-ja" lang="ja">{bottle.ja}</p>
      <p className="love-bottle-kana" lang="ja">{bottle.kana}</p>
      <p className="love-bottle-local">{locale === 'en' ? bottle.en : bottle.zh}</p>
      <div className="love-bottle-note">
        <h4><GameIcon name="bulb" size={13} /> {t('文化防翻車吐槽')}</h4>
        <p>{locale === 'en' ? bottle.cultureNoteEn : bottle.cultureNoteZh}</p>
      </div>
      <div className="love-bottle-actions">
        <button type="button" className={`love-bottle-collect ${collected ? 'is-collected' : ''}`} disabled={collected} onClick={onCollect}>
          <GameIcon name="heart" size={14} /> {collected ? t('已收藏') : t('一鍵收藏')}
        </button>
        <button type="button" className="love-bottle-close" onClick={onClose}>{t('放回海裡')}</button>
      </div>
    </section>
  </div>;
}
