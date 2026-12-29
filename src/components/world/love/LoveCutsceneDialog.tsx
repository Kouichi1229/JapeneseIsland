'use client';

/**
 * 心動劇場底部台詞框：只保留名字與台詞。
 *
 * 親密度、進度與繼續鈕壓成同一列的小圖示；選項改由 HeartEventCutscene
 * 以中央毛玻璃浮層呈現，不再塞進對話框。`hidden` 由純賞圖狀態直接驅動；
 * 純賞圖時整個對話框不渲染，只留下 16:9 CG 插畫與右下角「顯示字幕」按鈕。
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
  onAdvance: () => void;
};

export default function LoveCutsceneDialog({
  hidden, npc, event, affectionLevel, playerProfile = null,
  phase, lineIndex, chosen, activeLine, localizedLine, onAdvance,
}: LoveCutsceneDialogProps) {
  const { t, locale } = useI18n();
  if (hidden) return null;
  const playerText = (text: string) => resolveLovePlayerText(text, playerProfile);
  const tier = loveLevelMeta(affectionLevel);
  const nextLabel = phase === 'closing'
    ? t('結束劇場')
    : phase === 'lines' && lineIndex >= event.lines.length - 1
      ? t('選擇回應')
      : t('繼續');
  const tsukkomi = locale === 'en' ? chosen?.tsukkomiEn : chosen?.tsukkomiZh;

  return <div className="love-heart-script">
    <header className="love-heart-head">
      <span className="love-heart-name">{npc.name} <small>{npc.kana}</small></span>
      {phase === 'reply' && <span className={`love-heart-delta ${chosen && chosen.delta < 0 ? 'is-down' : ''}`}>
        {chosen && chosen.delta > 0 ? `♥ +${chosen.delta}` : `♥ ${chosen?.delta ?? 0}`}
      </span>}
      <span className="love-heart-tier">
        <GameIcon name="heart" size={12} /> Lv.{affectionLevel}・{tier.labelZh}
      </span>
      <span className="love-heart-step">
        {phase === 'lines' ? `${lineIndex + 1} / ${event.lines.length}` : t('心動時刻')}
      </span>
      {phase !== 'choice' && <button
        type="button"
        className="love-heart-next-icon"
        onClick={onAdvance}
        aria-label={nextLabel}
        title={nextLabel}
      >
        <GameIcon name="arrowRight" size={16} />
      </button>}
    </header>

    <div className="love-heart-lines">
      <p className="love-heart-line" lang="ja">{playerText(activeLine?.ja ?? '')}</p>
      {localizedLine && <p className="love-heart-translation">{playerText(localizedLine)}</p>}
      {phase === 'reply' && chosen?.delta === -10 && tsukkomi &&
        <p className="love-heart-tsukkomi">
          <GameIcon name="sparkle" size={12} /> {playerText(tsukkomi)}
        </p>}
    </div>
  </div>;
}
