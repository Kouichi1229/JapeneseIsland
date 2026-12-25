'use client';

import { useEffect, useRef, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import type { LoveHeartEvent, LoveHeartEventOption } from '../../../data/love/heartEvents';
import { stripLovePlayerName } from '../../../data/love/voiceLines';
import { resolveLovePlayerText } from '../../../features/love/persistence/loveProfileStorage';
import { playLoveVoice, stopLoveVoice } from '../../../features/love/audio/loveVoicePlayer';
import { playLoveSe, startLoveEventBgm, stopLoveEventBgm } from '../../../features/love/audio/loveAudioManager';
import { loveReactionEmotion } from '../../../features/love/selectors/loveEmotion';
import { loveHeartEventScene } from '../../../features/love/selectors/loveHeartEvents';
import { loveLevelMeta } from '../../../features/love/selectors/loveProgress';
import { loveCgForEvent } from '../../../data/love/loveCgs';
import type { LoveEmotion, LoveIntimacyLevel, LoveTimeOfDay, LovePlayerProfile } from '../../../features/love/types';
import { useI18n } from '../../../i18n';
import LoveCutsceneCgStage from './LoveCutsceneCgStage';

type HeartEventCutsceneProps = {
  event: LoveHeartEvent;
  npc: LoveNpcSpec;
  playerProfile?: LovePlayerProfile | null;
  /** 目前好感階級；底部對話框顯示 Lv. 與愛心名稱。 */
  affectionLevel?: LoveIntimacyLevel;
  /** 黑幕全暗時切換天色與傳送到約會地點。 */
  onSceneChange: (timeOfDay: LoveTimeOfDay, x: number, z: number, label: string) => void;
  onApplyAffection: (delta: number) => void;
  onMistake?: () => void;
  /** 劇場高潮時解鎖對應 CG（含劇本重播器重溫）。 */
  onCgUnlock?: (cgId: string) => void;
  /** 淡出完成後才呼叫；父層負責還原天色、位置與記錄已觀看。 */
  onComplete: () => void;
};

/** 轉場黑幕只在切換瞬間蓋住畫面，劇場全程保持 3D 實景清晰可見。 */
const FADE_MS = 400;

const EMOTION_LABEL: Record<LoveEmotion, string> = {
  normal: '微笑',
  blush: '臉紅',
  surprise: '驚訝',
  sad: '失落',
};

/**
 * 心動小劇場演出層：0.4s 黑幕轉場 → 專屬地點與晝夜光影 → 電影感 Letterbox →
 * 3D 實景全景 ＋ 左下透明立繪 ＋ 底部毛玻璃對話框 → 逐句語音 → 3 選 1。
 */
export default function HeartEventCutscene({
  event, npc, playerProfile = null, affectionLevel = 1,
  onSceneChange, onApplyAffection, onMistake, onCgUnlock, onComplete,
}: HeartEventCutsceneProps) {
  const { t, locale } = useI18n();
  const [entered, setEntered] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [fade, setFade] = useState<'showing' | 'black' | 'clear'>('showing');
  const [lineIndex, setLineIndex] = useState(0);
  const [phase, setPhase] = useState<'lines' | 'choice' | 'reply' | 'closing'>('lines');
  const [chosen, setChosen] = useState<LoveHeartEventOption | null>(null);
  const [subtitleHidden, setSubtitleHidden] = useState(false);
  const [cgUnlocked, setCgUnlocked] = useState(false);
  const completed = useRef(false);
  const cgMeta = loveCgForEvent(npc.id, event.level);
  const cgVisible = Boolean(cgMeta) && (phase === 'reply' || phase === 'closing');
  const playerText = (text: string) => resolveLovePlayerText(text, playerProfile);
  const spokenText = (text: string) => stripLovePlayerName(playerText(text));
  const tier = loveLevelMeta(affectionLevel);

  useEffect(() => {
    startLoveEventBgm();
    return () => stopLoveEventBgm();
  }, []);

  useEffect(() => {
    // 先讓畫面從透明轉黑（400ms），全暗後才傳送與切換晝夜，再淡回 3D 實景。
    let secondFrame = 0;
    let timer = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        setFade('black');
        timer = window.setTimeout(() => {
          const scene = loveHeartEventScene(event);
          onSceneChange(scene.theme, scene.x, scene.z, scene.label);
          setEntered(true);
          setFade('clear');
        }, FADE_MS);
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.clearTimeout(timer);
    };
    // 每場事件只轉場一次。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id]);

  const activeLine = phase === 'reply'
    ? { id: chosen?.id ?? '', emotion: chosen?.emotion ?? event.lines[0].emotion, ja: chosen?.replyJa ?? '' }
    : phase === 'closing'
      ? { id: `${event.id}-close`, emotion: chosen?.emotion ?? 'blush', ja: event.closing.ja }
      : event.lines[lineIndex];

  const fallbackEmotion = activeLine?.emotion ?? 'normal';
  const activeEmotion = loveReactionEmotion(chosen?.delta ?? 0, fallbackEmotion);

  useEffect(() => {
    if (!entered || !activeLine?.id) return;
    playLoveVoice(npc.id, activeLine.id, spokenText(activeLine.ja));
    return () => stopLoveVoice();
  }, [entered, npc.id, activeLine?.id, playerProfile]);

  useEffect(() => () => stopLoveVoice(), []);

  // 選完互動選項進入臉紅回應／收尾句時解鎖 CG；重播器重溫同樣會補收藏。
  useEffect(() => {
    if (!cgVisible || !cgMeta || cgUnlocked) return;
    setCgUnlocked(true);
    onCgUnlock?.(cgMeta.id);
  }, [cgMeta, cgUnlocked, cgVisible, onCgUnlock]);

  const startExit = () => {
    if (completed.current) return;
    setLeaving(true);
    setFade('black');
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
    playLoveSe(option.delta < 0 ? 'heart_down' : option.delta > 0 ? 'heart_up' : 'choice_select');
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

    {cgMeta && <LoveCutsceneCgStage
      meta={cgMeta}
      visible={cgVisible}
      subtitleHidden={subtitleHidden}
      justUnlocked={cgUnlocked}
      onToggleSubtitle={() => setSubtitleHidden((value) => !value)}
    />}

    <div className={`love-heart-stage ${leaving ? 'is-leaving' : ''} ${cgVisible ? 'is-cg-visible' : ''} ${subtitleHidden && cgVisible ? 'is-cg-pure' : ''}`}>
      <div className="love-heart-portrait" aria-hidden="true">
        <img
          key={portraitSrc}
          className="love-heart-portrait-img"
          src={portraitSrc}
          alt={`${npc.name} ${t(EMOTION_LABEL[activeEmotion])}`}
          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
        />
      </div>

      <div className="love-heart-script">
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
          <span className="love-heart-event-badge"><GameIcon name="heart" size={11} /> Lv.{event.level}・{eventTitle}</span>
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

    <div className={`love-heart-fade ${fade === 'black' ? 'is-black' : ''}`} aria-hidden="true" />
  </div>;
}
