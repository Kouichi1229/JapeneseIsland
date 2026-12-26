'use client';

/**
 * 心動劇場底部台詞對話框（角色名、日中文台詞、選項與繼續鈕）。
 *
 * `hidden` 由純賞圖狀態（隱藏字幕）直接驅動；純賞圖時整個對話框不渲染，
 * 只留下 16:9 CG 插畫與右下角「顯示字幕」按鈕。
 */
import { GameIcon } from '../../ui/GameIcons';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import type { LoveHeartEvent, LoveHeartEventOption } from '../../../data/love/heartEvents';
import { resolveLovePlayerText } from '../../../features/love/persistence/loveProfileStorage';
import { loveLevelMeta } from '../../../features/love/selectors/loveProgress';
import type { LoveIntimacyLevel, LovePlayerProfile } from '../../../features/love/types';
import { useI18n } from '../../../i18n';

export type LoveCutscenePhase = 'lines' | 'choice' | 'reply' | 'closing';

type LoveCutsceneDialogProps = {
  hidden: boolean;
  npc: LoveNpcSpec;
  event: LoveHeartEvent;
  affectionLevel: LoveIntimacyLevel;
  playerProfile?: LovePlayerProfile | null;
  phase: LoveCutscenePhase;
  lineIndex: number;
  chosen: LoveHeartEventOption | null;
  activeLine: { ja?: string } | null;
  localizedLine?: string;
  /** 錯過 CG 時的解鎖提示；由劇場層判斷時機後傳入，排在操作列按鈕右側。 */
  cgHint?: string | null;
  onChoose: (option: LoveHeartEventOption) => void;
  onAdvance: () => void;
};

export default function LoveCutsceneDialog({
  hidden, npc, event, affectionLevel, playerProfile = null,
  phase, lineIndex, chosen, activeLine, localizedLine, cgHint = null, onChoose, onAdvance,
}: LoveCutsceneDialogProps) {
  const { t, locale } = useI18n();
  if (hidden) return null;
  const playerText = (text: string) => resolveLovePlayerText(text, playerProfile);
  const tier = loveLevelMeta(affectionLevel);

  return <div className="love-heart-script">
    <header className="love-heart-head">
      <span className="love-heart-name">{npc.name} <small>{npc.kana}</small></span>
      <span className="love-heart-tier">
        <GameIcon name="heart" size={12} /> Lv.{affectionLevel}・{tier.heart} {tier.labelZh}
      </span>
      <span className="love-heart-step">
        {phase === 'lines' ? `${lineIndex + 1} / ${event.lines.length}` : t('心動時刻')}
      </span>
    </header>
    <div className="love-heart-meta">
      <span className="love-heart-event-badge">
        <GameIcon name="heart" size={11} /> Lv.{event.level}・{locale === 'en' ? event.titleEn : event.titleZh}
      </span>
      <span className="love-heart-location">
        <GameIcon name={event.timeOfDay === 'night' ? 'moon' : 'sun'} size={11} />
        {locale === 'en' ? event.location.labelEn : event.location.labelZh}
      </span>
    </div>

    {phase === 'choice'
      ? <>
          <p className="love-heart-prompt">{t('選擇你的回應：')}</p>
          <div className="love-heart-options">
            {event.options.map((option, index) => <button
              key={option.id}
              type="button"
              className="love-heart-option"
              onClick={() => onChoose(option)}
            >
              <span className="love-heart-option-index">{index + 1}</span>
              <span>
                <b lang="ja">{playerText(option.labelJa)}</b>
                <small>{playerText(locale === 'en' ? option.labelEn : option.labelZh)}</small>
              </span>
            </button>)}
          </div>
        </>
      : <div className="love-heart-lines">
          <p className="love-heart-line" lang="ja">{playerText(activeLine?.ja ?? '')}</p>
          {localizedLine && <p className="love-heart-translation">{playerText(localizedLine)}</p>}
          {phase === 'reply' && chosen?.delta === -10 && (locale === 'en' ? chosen.tsukkomiEn : chosen.tsukkomiZh) &&
            <p className="love-heart-tsukkomi">
              <GameIcon name="sparkle" size={12} /> {playerText(locale === 'en' ? chosen.tsukkomiEn ?? '' : chosen.tsukkomiZh ?? '')}
            </p>}
          <div className="love-heart-actions">
            {phase === 'reply' && <span className={`love-heart-delta ${chosen && chosen.delta < 0 ? 'is-down' : ''}`}>
              {chosen && chosen.delta > 0 ? `♥ +${chosen.delta}` : `♥ ${chosen?.delta ?? 0}`}
            </span>}
            <div className="love-heart-actions-main">
              <button type="button" className="love-heart-next" onClick={onAdvance}>
                <GameIcon name="arrowRight" size={13} />
                {phase === 'closing' ? t('結束劇場') : phase === 'lines' && lineIndex >= event.lines.length - 1 ? t('選擇回應') : t('繼續')}
              </button>
              {cgHint && <p className="love-cg-hint" role="status">{cgHint}</p>}
            </div>
          </div>
        </div>}
  </div>;
}
