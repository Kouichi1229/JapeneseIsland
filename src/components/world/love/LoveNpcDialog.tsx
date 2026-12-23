'use client';

import { useEffect, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import { useI18n } from '../../../i18n';

type LoveNpcDialogProps = {
  npc: LoveNpcSpec;
  night: boolean;
  onClose: () => void;
};

export default function LoveNpcDialog({ npc, night, onClose }: LoveNpcDialogProps) {
  const { t } = useI18n();
  const [kana, setKana] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [affection, setAffection] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);

  useEffect(() => {
    setKana(false);
    setPortraitFailed(false);
    setAffection(0);
    setChosen(null);
  }, [npc.id]);

  const line = kana ? npc.lineKana : npc.lineKanji;
  const reply = chosen === null ? null : npc.options[chosen]?.reply;

  const choose = (index: number) => {
    if (chosen !== null) return;
    setChosen(index);
    setAffection((value) => Math.min(5, value + (npc.options[index]?.affection ?? 0)));
  };

  return <div className="love-dialog-backdrop" role="presentation" onClick={onClose}>
    <section
      className={`love-dialog ${night ? 'is-night' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="love-dialog-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="love-dialog-close" onClick={onClose} aria-label={t('關閉對話')}>×</button>
      <header className="love-dialog-head">
        <span className="love-dialog-eyebrow"><GameIcon name="heart" size={14} /> ときめきトーク</span>
        <h3 id="love-dialog-title">{npc.name} <small>{npc.kana}</small></h3>
        <span className="love-dialog-role">{t(npc.role)}・{npc.schedule === 'day' ? t('晴朗白天') : t('夜海時段')}</span>
      </header>

      <div className="love-dialog-body">
        <div className="love-portrait" style={{ ['--npc-primary' as string]: npc.palette.primary, ['--npc-accent' as string]: npc.palette.accent }}>
          {!portraitFailed
            ? <img
                src={`/images/love/${npc.id}_normal.png`}
                alt={t('{name} 立繪', { name: npc.name })}
                onError={() => setPortraitFailed(true)}
              />
            : <div className="love-portrait-fallback" aria-label={t('立繪預留框')}>
                <span className="love-portrait-initial">{npc.name.slice(0, 1)}</span>
                <span className="love-portrait-note">{t('立繪預留')}<br />/images/love/{npc.id}_normal.png</span>
              </div>}
          <span className="love-portrait-tag">{t(npc.tagline)}</span>
        </div>

        <div className="love-dialog-text">
          <div className="love-dialog-toolbar">
            <span className="love-affection" aria-label={t('好感度 {value} / 5', { value: affection })}>
              {Array.from({ length: 5 }, (_, index) => <i key={index} className={index < affection ? 'filled' : ''}>♥</i>)}
            </span>
            <button type="button" className={`love-kana-toggle ${kana ? 'active' : ''}`} onClick={() => setKana((value) => !value)}>
              {kana ? 'かな' : t('漢字')}
            </button>
          </div>
          <p className="love-dialog-line" lang="ja">{line}</p>
          {reply && <p className="love-dialog-reply" lang="ja">{reply}</p>}
          <div className="love-dialog-options">
            {npc.options.map((option, index) => <button
              key={option.label}
              type="button"
              className={`love-option ${chosen === index ? 'active' : ''}`}
              disabled={chosen !== null}
              onClick={() => choose(index)}
            >
              <span>{index + 1}</span>{option.label}
            </button>)}
          </div>
          {chosen !== null && <p className="love-dialog-hint"><GameIcon name="sparkle" size={13} /> {t('這是對話框 UI 雛形：之後會接上正式好感度與劇情分支。')}</p>}
        </div>
      </div>
    </section>
  </div>;
}
