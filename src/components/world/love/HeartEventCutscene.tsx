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
import { loveChoiceUnlocksCg } from '../../../features/love/selectors/loveCgGate';
import { loveCgForEvent } from '../../../data/love/loveCgs';
import { isLoveCgUnlocked } from '../../../features/love/persistence/loveCgStorage';
import type { LoveEmotion, LoveIntimacyLevel, LoveTimeOfDay, LovePlayerProfile } from '../../../features/love/types';
import { useI18n } from '../../../i18n';
import LoveCutsceneCgStage from './LoveCutsceneCgStage';
import LoveCutsceneDialog from './LoveCutsceneDialog';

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
  /** 劇場高潮時解鎖對應 CG（僅限選到最心動選項）。 */
  onCgUnlock?: (cgId: string) => void;
  /** 相簿「▶ 播放重溫」：已解鎖的 CG 直接播放，不再重新解鎖。 */
  cgReplay?: boolean;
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
  onSceneChange, onApplyAffection, onMistake, onCgUnlock, cgReplay = false, onComplete,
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
  /**
   * 只有選到該事件的最心動選項（最高好感加成、角色臉紅心動回應）才會在
   * 高潮／收尾段切換全螢幕事件 CG；普通與扣分選項維持 3D 實景＋立繪收尾。
   * 相簿重溫已解鎖的 CG 時（cgReplay）不受選項限制。
   */
  const bestChoice = loveChoiceUnlocksCg(event, chosen?.id);
  const cgVisible = Boolean(cgMeta) && (cgReplay || bestChoice) && (phase === 'reply' || phase === 'closing');
  const [cgOwned] = useState(() => (cgMeta ? isLoveCgUnlocked(cgMeta.id) : false));
  /** 選了普通／扣分選項而錯過 CG 時，收尾輕巧提示可以重新挑戰。 */
  const showCgHint = Boolean(cgMeta) && !cgReplay && !cgOwned && Boolean(chosen) && phase === 'closing' && !cgVisible;
  const playerText = (text: string) => resolveLovePlayerText(text, playerProfile);
  const spokenText = (text: string) => stripLovePlayerName(playerText(text));
  /** 純賞圖：CG 可見且玩家按下「隱藏字幕純賞圖」，左上標籤與底部台詞框一起收起。 */
  const pureView = subtitleHidden && cgVisible;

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

  // 僅在走最心動選項、CG 真的演出時解鎖；相簿重溫不重複解鎖。
  useEffect(() => {
    if (!cgVisible || !cgMeta || cgUnlocked || cgReplay) return;
    setCgUnlocked(true);
    onCgUnlock?.(cgMeta.id);
  }, [cgMeta, cgReplay, cgUnlocked, cgVisible, onCgUnlock]);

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

  const cgHintText = t('選擇最心動的回應即可解鎖專屬事件 CG');

  return <div className="love-heart-event" role="dialog" aria-modal="true" aria-label={t('心動小劇場：{title}', { title: eventTitle })}>
    <div className="love-heart-letterbox is-top" aria-hidden="true" />
    <div className="love-heart-letterbox is-bottom" aria-hidden="true" />

    <div className="love-heart-hud" aria-hidden="true">
      <span className="love-heart-event-badge">
        <GameIcon name="heart" size={11} /> Lv.{event.level}・{eventTitle}
      </span>
      <span className="love-heart-location">
        <GameIcon name={event.timeOfDay === 'night' ? 'moon' : 'sun'} size={11} />
        {locale === 'en' ? event.location.labelEn : event.location.labelZh}
      </span>
    </div>
    {showCgHint && <div className="love-heart-cg-hint" role="status" title={cgHintText} aria-label={cgHintText}>
      <GameIcon name="sparkle" size={13} /><span>CG</span>
    </div>}

    {cgMeta && <LoveCutsceneCgStage
      meta={cgMeta}
      visible={cgVisible}
      subtitleHidden={subtitleHidden}
      justUnlocked={cgUnlocked}
      onToggleSubtitle={() => setSubtitleHidden((value) => !value)}
    />}

    <div className={`love-heart-stage ${leaving ? 'is-leaving' : ''} ${cgVisible ? 'is-cg-visible' : ''} ${pureView ? 'is-cg-pure' : ''}`}>
      <div className="love-heart-portrait" aria-hidden="true">
        <img
          key={portraitSrc}
          className="love-heart-portrait-img"
          src={portraitSrc}
          alt={`${npc.name} ${t(EMOTION_LABEL[activeEmotion])}`}
          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
        />
      </div>

      <LoveCutsceneDialog
        hidden={pureView}
        npc={npc}
        event={event}
        affectionLevel={affectionLevel}
        playerProfile={playerProfile}
        phase={phase}
        lineIndex={lineIndex}
        chosen={chosen}
        activeLine={activeLine}
        localizedLine={localizedLine}
        onAdvance={advance}
      />
    </div>

    {phase === 'choice' && <div className="love-heart-choice-layer">
      <p className="love-heart-choice-title">
        <GameIcon name="heart" size={13} /> {t('選擇你的回應：')}
      </p>
      <div className="love-heart-options" role="group" aria-label={t('選擇你的回應：')}>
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
    </div>}

    <div className={`love-heart-fade ${fade === 'black' ? 'is-black' : ''}`} aria-hidden="true" />
  </div>;
}
