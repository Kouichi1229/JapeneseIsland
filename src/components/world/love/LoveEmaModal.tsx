'use client';

/**
 * 結緣神社「素雅白木繪馬」許願彈窗。
 *
 * 視覺刻意與外部神社島的彩色繪馬區隔：無彩繪的白木原色、頂端一條朱紅
 * 結繩、角落一枚極淡紅結印記，願望牆只留大片留白與簡短心願。
 */
import { useState } from 'react';
import {
  LOVE_EMA_MAX_LENGTH,
  LOVE_EMA_TEMPLATES,
  LOVE_EMA_WALL_CAPACITY,
} from '../../../data/love/ema';
import type { LoveEmaWish } from '../../../features/love/persistence/loveEmaStorage';
import { loveEmaWishSubtitleZh } from '../../../features/love/selectors/loveEmaWishes';
import { useI18n } from '../../../i18n';
import { LoveEmaIcon } from './LoveInteractionIcons';

type LoveEmaModalProps = {
  night: boolean;
  wishes: LoveEmaWish[];
  kotohaWishes: ReadonlyArray<{ id: string; text: string; author: string }>;
  onAddWish: (text: string) => boolean;
  onClose: () => void;
};

export default function LoveEmaModal({ night, wishes, kotohaWishes, onAddWish, onClose }: LoveEmaModalProps) {
  const { t } = useI18n();
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState('');
  const full = wishes.length >= LOVE_EMA_WALL_CAPACITY;

  const fillTemplate = (id: string) => {
    const template = LOVE_EMA_TEMPLATES.find((item) => item.id === id);
    if (!template) return;
    setDraft(template.textJa);
    setNotice('');
  };
  const draftSubtitle = loveEmaWishSubtitleZh(draft);

  const submit = () => {
    if (!draft.trim()) {
      setNotice(t('先在繪馬上寫下一句心願吧。'));
      return;
    }
    if (onAddWish(draft)) {
      setDraft('');
      setNotice(t('已繫上繪馬，願望靜靜掛在結緣神社的繪馬架上了。'));
      return;
    }
    setNotice(full ? t('繪馬架已經掛滿了，先讓風帶走一些舊願望吧。') : t('這面繪馬還沒寫上心願。'));
  };

  return <div className="love-radar-backdrop" role="presentation" onClick={onClose}>
    <section
      className={`love-dialog love-ema-modal ${night ? 'is-night' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="love-ema-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="love-dialog-close" onClick={onClose} aria-label={t('關閉繪馬祈願')}>×</button>
      <header className="love-ema-head">
        <span className="love-dialog-eyebrow"><LoveEmaIcon size={14} /> えま かき</span>
        <h3 id="love-ema-title">{t('結緣神社・白木繪馬祈願')}</h3>
        <p>{t('在素面白木繪馬上寫下心願，繫上朱紅結繩，靜靜掛到神社的繪馬架。')}</p>
      </header>

      <div className="love-ema-body">
        <div className="love-ema-compose">
          <div className="love-ema-preview" aria-hidden="true">
            <span className="love-ema-preview-string" />
            <span className="love-ema-preview-words">
              <span className="love-ema-preview-text" lang="ja">{draft.trim() || t('心願尚未寫下')}</span>
              {draftSubtitle && <span className="love-ema-preview-zh" lang="zh-Hant">{draftSubtitle}</span>}
            </span>
            <span className="love-ema-preview-seal" />
          </div>
          <label className="love-ema-label" htmlFor="love-ema-input">{t('寫下心願')}</label>
          <textarea
            id="love-ema-input"
            className="love-ema-input"
            lang="ja"
            value={draft}
            maxLength={LOVE_EMA_MAX_LENGTH}
            placeholder={t('例：願能與喜歡的人一起看這座島的夕陽。')}
            onChange={(event) => { setDraft(event.target.value); setNotice(''); }}
            rows={3}
          />
          <div className="love-ema-templates">
            {LOVE_EMA_TEMPLATES.map((template) => <button
              key={template.id}
              type="button"
              className="love-ema-chip"
              lang="ja"
              onClick={() => fillTemplate(template.id)}
              title={template.textZh}
            >
              {template.textJa}
            </button>)}
          </div>
          <button type="button" className="love-ema-submit" onClick={submit} disabled={full}>
            <LoveEmaIcon size={16} /> {full ? t('繪馬架已滿') : t('繫上繪馬')}
          </button>
          {notice && <p className="love-ema-notice" role="status">{notice}</p>}
        </div>

        <div className="love-ema-wall">
          <h4>{t('神社的繪馬牆')} <small>{wishes.length + kotohaWishes.length}</small></h4>
          <ul>
            {kotohaWishes.map((wish) => <li key={wish.id} className="love-ema-card is-kotoha">
              <span className="love-ema-card-string" />
              <p lang="ja">{wish.text}</p>
              <small>{wish.author}</small>
              <span className="love-ema-card-seal" />
            </li>)}
            {wishes.map((wish) => {
              const subtitle = loveEmaWishSubtitleZh(wish.text);
              return <li key={wish.id} className="love-ema-card">
                <span className="love-ema-card-string" />
                <p lang="ja">{wish.text}</p>
                {subtitle && <small className="love-ema-card-zh" lang="zh-Hant">{subtitle}</small>}
                <small className="love-ema-card-author">{t('旅人')}</small>
                <span className="love-ema-card-seal" />
              </li>;
            })}
          </ul>
          {!wishes.length && <p className="love-ema-empty">{t('まだ誰も掛けていない。最初の願いを掛けてみよう。')}</p>}
        </div>
      </div>
    </section>
  </div>;
}
