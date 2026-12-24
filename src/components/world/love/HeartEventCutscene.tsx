'use client';

import { useEffect, useRef, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import type { LoveHeartEvent, LoveHeartEventOption } from '../../../data/love/heartEvents';
import { stripLovePlayerName } from '../../../data/love/voiceLines';
import { resolveLovePlayerText } from '../../../features/love/persistence/loveProfileStorage';
import { playLoveVoice, stopLoveVoice } from '../../../features/love/audio/loveVoicePlayer';
import { playLoveSe } from '../../../features/love/audio/loveAudioManager';
import type { LoveTimeOfDay, LovePlayerProfile } from '../../../features/love/types';
import { useI18n } from '../../../i18n';

type HeartEventCutsceneProps = {
  event: LoveHeartEvent;
  npc: LoveNpcSpec;
  playerProfile?: LovePlayerProfile | null;
  /** 黑幕全暗時切換天色與傳送到約會地點。 */
  onSceneChange: (timeOfDay: LoveTimeOfDay, x: number, z: number, label: string) => void;
  onApplyAffection: (delta: number) => void;
  onMistake?: () => void;
  /** 淡出完成後才呼叫；父層負責還原天色、位置與記錄已觀看。 */
  onComplete: () => void;
};

const FADE_MS = 650;

/**
 * 心動小劇場演出層：黑幕轉場 → 專屬地點與晝夜光影 → 電影感 Letterbox →
 * 逐句立繪／語音 → 3 選 1（+15／+5／-10）→ 淡出後還原玩家狀態。
 */
export default function HeartEventCutscene({
  event, npc, playerProfile = null, onSceneChange, onApplyAffection, onMistake, onComplete,
}: HeartEventCutsceneProps) {
  const { t, locale } = useI18n();
  const [entered, setEntered] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [lineIndex, setLineIndex] = useState(0);
  const [phase, setPhase] = useState<'lines' | 'choice' | 'reply' | 'closing'>('lines');
  const [chosen, setChosen] = useState<LoveHeartEventOption | null>(null);
  const completed = useRef(false);
  const playerText = (text: string) => resolveLovePlayerText(text, playerProfile);
  const spokenText = (text: string) => stripLovePlayerName(playerText(text));

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onSceneChange(event.timeOfDay, event.location.x, event.location.z, event.location.label);
      setEntered(true);
    }, FADE_MS);
    return () => window.clearTimeout(timer);
    // 每場事件只轉場一次。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id]);

  const activeLine = phase === 'reply'
    ? { id: chosen?.id ?? '', emotion: chosen?.emotion ?? event.lines[0].emotion, ja: chosen?.replyJa ?? '' }
    : phase === 'closing'
      ? { id: `${event.id}-close`, emotion: chosen?.emotion ?? 'blush', ja: event.closing.ja }
      : event.lines[lineIndex];

  const activeEmotion = activeLine?.emotion ?? 'normal';

  useEffect(() => {
    if (!entered || !activeLine?.id) return;
    playLoveVoice(npc.id, activeLine.id, spokenText(activeLine.ja));
    return () => stopLoveVoice();
  }, [entered, npc.id, activeLine?.id, playerProfile]);

  useEffect(() => () => stopLoveVoice(), []);

  const startExit = () => {
    if (completed.current) return;
    setLeaving(true);
    window.setTimeout(() => {
      if (completed.current) return;
      completed.current = true;
      onComplete();
    }, FADE_MS);
  };

  const advance = () => {
    playLoveSe('dialogue_next');
    if (phase === 'lines') {
      if (lineIndex < event.lines.length - 1) setLineIndex((index) => index + 1);
      else setPhase('choice');
      return;
    }
    if (phase === 'reply') {
      setPhase('closing');
      return;
    }
    startExit();
  };

  const choose = (option: LoveHeartEventOption) => {
    if (chosen) return;
    setChosen(option);
    onApplyAffection(option.delta);
    if (option.delta < 0) onMistake?.();
    playLoveSe(option.delta > 0 ? 'heart_up' : 'choice_select');
    setPhase('reply');
  };

  const eventTitle = locale === 'en' ? event.titleEn : event.titleZh;
  const portraitSrc = `/images/love/${npc.id}_${activeEmotion}.png`;
  const localizedLine = activeLine && (locale === 'en'
    ? (phase === 'reply' ? chosen?.replyEn : phase === 'closing' ? event.closing.en : event.lines[lineIndex]?.en)
    : (phase === 'reply' ? chosen?.replyZh : phase === 'closing' ? event.closing.zh : event.lines[lineIndex]?.zh));

  return <div className="love-heart-event" role="dialog" aria-modal="true" aria-label={t('心動小劇場：{title}', { title: eventTitle })}>
    <div className="love-heart-letterbox is-top" aria-hidden="true" />
    <div className="love-heart-letterbox is-bottom" aria-hidden="true" />

    <div className={`love-heart-stage ${leaving ? 'is-leaving' : ''}`}>
      <div className="love-heart-portrait" style={{ ['--npc-primary' as string]: npc.palette.primary, ['--npc-accent' as string]: npc.palette.accent }}>
        <img
          key={portraitSrc}
          className="love-heart-portrait-img"
          src={portraitSrc}
          alt={`${npc.name} ${activeEmotion}`}
          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
        />
        <span className="love-heart-event-badge">
          <GameIcon name="heart" size={12} /> Lv.{event.level}・{eventTitle}
        </span>
        <span className="love-heart-location">
          <GameIcon name={event.timeOfDay === 'night' ? 'moon' : 'sun'} size={12} />
          {locale === 'en' ? event.location.labelEn : event.location.labelZh}
        </span>
      </div>

      <div className="love-heart-script">
        <header className="love-heart-head">
          <span className="love-heart-name">{npc.name} <small>{npc.kana}</small></span>
          <span className="love-heart-step">
            {phase === 'lines' ? `${lineIndex + 1} / ${event.lines.length}` : t('心動時刻')}
          </span>
        </header>

        {phase === 'choice'
          ? <>
              <p className="love-heart-prompt">{t('選擇你的回應：')}</p>
              <div className="love-heart-options">
                {event.options.map((option, index) => <button
                  key={option.id}
                  type="button"
                  className="love-heart-option"
                  onClick={() => choose(option)}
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
                <button type="button" className="love-heart-next" onClick={advance}>
                  <GameIcon name="arrowRight" size={13} />
                  {phase === 'closing' ? t('結束劇場') : phase === 'lines' && lineIndex >= event.lines.length - 1 ? t('選擇回應') : t('繼續')}
                </button>
              </div>
            </div>}
      </div>
    </div>

    <div className={`love-heart-fade ${!entered || leaving ? 'is-black' : ''}`} aria-hidden="true" />
  </div>;
}
