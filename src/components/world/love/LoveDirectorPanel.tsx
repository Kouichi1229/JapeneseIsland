'use client';

/**
 * 🎬 劇本重播器（QA 導演模式）。
 *
 * 自由選擇角色與 Lv.1～Lv.5，直接重播任意一場心動劇場；不檢查好感度，
 * 也不檢查該事件是否已在正式存檔中看過。播放期間不寫入正式進度。
 */
import { useState } from 'react';
import { LOVE_NPCS } from '../../../data/love/npcs';
import { LOVE_LEVEL_META, type LoveIntimacyLevel, type LoveNpcId } from '../../../features/love/types';
import { LOVE_DIRECTOR_LEVELS, loveDirectorEvent } from '../../../features/love/selectors/loveDirector';
import { GameIcon } from '../../ui/GameIcons';
import { useI18n } from '../../../i18n';

type LoveDirectorPanelProps = {
  onPlay: (npcId: LoveNpcId, level: LoveIntimacyLevel) => void;
  onClose: () => void;
};

const LEVEL_EMOJI: Record<LoveIntimacyLevel, string> = {
  1: '🤍', 2: '🩷', 3: '💕', 4: '💖', 5: '❤️‍🔥',
};

export default function LoveDirectorPanel({ onPlay, onClose }: LoveDirectorPanelProps) {
  const { t, locale } = useI18n();
  const [npcId, setNpcId] = useState<LoveNpcId>('haru');
  const [level, setLevel] = useState<LoveIntimacyLevel>(1);
  const event = loveDirectorEvent(npcId, level);

  return <div className="love-director-backdrop" role="presentation" onClick={onClose}>
    <section
      className="love-director"
      role="dialog"
      aria-modal="true"
      aria-labelledby="love-director-title"
      onClick={(clickEvent) => clickEvent.stopPropagation()}
    >
      <button type="button" className="love-dialog-close" onClick={onClose} aria-label={t('關閉劇本重播器')}>×</button>
      <header className="love-director-head">
        <span className="love-director-eyebrow"><GameIcon name="heart" size={14} /> QA DIRECTOR MODE</span>
        <h3 id="love-director-title">🎬 {t('劇本重播器')}</h3>
        <p>{t('無視好感度與已觀看紀錄，立即重播指定心動劇場。測試不寫入正式存檔。')}</p>
      </header>

      <div className="love-director-group">
        <span className="love-director-label">{t('選擇角色')}</span>
        <div className="love-director-characters">
          {LOVE_NPCS.map((npc) => <button
            key={npc.id}
            type="button"
            className={`love-director-character ${npcId === npc.id ? 'active' : ''}`}
            style={{ ['--npc-accent' as string]: npc.palette.accent }}
            onClick={() => setNpcId(npc.id)}
          >
            {locale === 'en' ? npc.nameEn : npc.name}
          </button>)}
        </div>
      </div>

      <div className="love-director-group">
        <span className="love-director-label">{t('選擇心動階段')}</span>
        <div className="love-director-levels">
          {LOVE_DIRECTOR_LEVELS.map((value) => <button
            key={value}
            type="button"
            className={`love-director-level ${level === value ? 'active' : ''}`}
            onClick={() => setLevel(value)}
          >
            <b>{LEVEL_EMOJI[value]} Lv.{value}</b>
            <small>{t(LOVE_LEVEL_META[value - 1].labelZh)}</small>
          </button>)}
        </div>
      </div>

      <div className="love-director-preview">
        {event
          ? <>
              <span className="love-director-preview-title">{locale === 'en' ? event.titleEn : event.titleZh}</span>
              <small>{locale === 'en' ? event.location.labelEn : event.location.labelZh}・{event.lines.length} {t('句')}</small>
            </>
          : <small>{t('此組合沒有可播放的劇場資料。')}</small>}
      </div>

      <div className="love-director-actions">
        <button type="button" className="love-director-play" disabled={!event} onClick={() => onPlay(npcId, level)}>
          <GameIcon name="arrowRight" size={14} /> {t('播放劇場')}
        </button>
        <button type="button" className="love-director-cancel" onClick={onClose}>{t('取消')}</button>
      </div>
    </section>
  </div>;
}
