'use client';

import { useEffect, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import { loveFirstMeetingFor } from '../../../data/love/firstMeetings';
import { resolveLovePlayerText } from '../../../features/love/persistence/loveProfileStorage';
import { playLoveVoice, stopLoveVoice } from '../../../features/love/audio/loveVoicePlayer';
import { playLoveSe } from '../../../features/love/audio/loveAudioManager';
import type { LoveEmotion, LoveNpcId, LovePlayerProfile } from '../../../features/love/types';
import { useI18n } from '../../../i18n';

type LoveFirstMeetingPanelProps = {
  npcId: LoveNpcId;
  playerProfile?: LovePlayerProfile | null;
  onEmotionChange: (emotion: LoveEmotion) => void;
  onComplete: () => void;
};

/** 初次見面自我介紹：逐句播放日文台詞與中文翻譯，最後一句按下即完成儀式。 */
export default function LoveFirstMeetingPanel({
  npcId, playerProfile = null, onEmotionChange, onComplete,
}: LoveFirstMeetingPanelProps) {
  const { t, locale } = useI18n();
  const lines = loveFirstMeetingFor(npcId);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
  }, [npcId]);

  const line = lines[Math.min(step, Math.max(0, lines.length - 1))];
  const isLast = step >= lines.length - 1;

  useEffect(() => {
    if (!line) return;
    onEmotionChange(line.emotion);
    playLoveVoice(npcId, line.id, resolveLovePlayerText(line.ja, playerProfile));
    return () => stopLoveVoice();
    // 台詞物件在資料層是常數，只用 id／npc 判斷是否換句。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [npcId, line?.id]);

  if (!line) return null;

  const advance = () => {
    if (isLast) {
      playLoveSe('heart_up');
      onComplete();
      return;
    }
    playLoveSe('dialogue_next');
    setStep((value) => value + 1);
  };

  return <div className="love-intro">
    <div className="love-intro-head">
      <span className="love-intro-chip"><GameIcon name="heart" size={12} /> {t('初次見面')}</span>
      <span className="love-intro-step">{t('自我介紹 {current}/{total}', { current: step + 1, total: lines.length })}</span>
    </div>
    <p className="love-dialog-line" lang="ja">{resolveLovePlayerText(line.ja, playerProfile)}</p>
    <p className="love-intro-translation">{resolveLovePlayerText(locale === 'en' ? line.en : line.zh, playerProfile)}</p>
    <div className="love-intro-footer">
      <button type="button" className="love-intro-next" onClick={advance}>
        <GameIcon name={isLast ? 'sparkle' : 'arrowRight'} size={13} />
        {isLast ? t('完成自我介紹') : t('繼續聽')}
      </button>
    </div>
  </div>;
}
