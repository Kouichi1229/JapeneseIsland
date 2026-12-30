'use client';

import { useEffect, useMemo, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import {
  loveScenariosForNpc,
  type LoveScenario,
  type LoveScenarioOption,
} from '../../../data/love/dialogues';
import {
  LOVE_GIFT_PLAIN_REPLY,
  isLoveGiftPreferred,
  loveGiftAffection,
  loveGiftReply,
  type LoveGift,
} from '../../../data/love/gifts';
import { LOVE_AFFECTION_MAX, type LoveEmotion, type LovePlayerProfile } from '../../../features/love/types';
import { loveLevelMeta } from '../../../features/love/selectors/loveProgress';
import { canSendLoveGift, loveGiftSendStatus } from '../../../features/love/selectors/loveGifts';
import { formatLovePlayerName, resolveLovePlayerText } from '../../../features/love/persistence/loveProfileStorage';
import { playLoveVoice, stopLoveVoice } from '../../../features/love/audio/loveVoicePlayer';
import { playLoveSe } from '../../../features/love/audio/loveAudioManager';
import { loveReactionEmotion } from '../../../features/love/selectors/loveEmotion';
import { LOVE_LIVE_LOCK_NOTICE } from '../../../features/love/selectors/loveLiveUnlock';
import LoveVoiceCredit from './LoveVoiceCredit';
import LoveFirstMeetingPanel from './LoveFirstMeetingPanel';
import LoveDailyChatPanel from './LoveDailyChatPanel';
import LoveDebugPanel from './LoveDebugPanel';
import LoveLiveRequestButton from './LoveLiveRequestButton';
import { useLoveReplayVoice } from '../../../features/love/hooks/useLoveReplayVoice';
import type { LoveIslandStore } from '../../../features/love/hooks/useLoveIslandState';
import type { LoveOpenerSituation } from '../../../data/love/dailyOpeners';
import { useI18n } from '../../../i18n';

type LoveNpcDialogProps = {
  npc: LoveNpcSpec;
  night: boolean;
  love: LoveIslandStore;
  gifts: LoveGift[];
  playerProfile?: LovePlayerProfile | null;
  openerSituation?: LoveOpenerSituation;
  onClose: () => void;
  onMistake: (scenarioId: string) => void;
  onCelebrate?: (npcId: LoveNpcSpec['id']) => void;
  onOpenWardrobe?: () => void;
  /** 夜晚向 Reina 點歌：關閉對話並切換到星光 Live 模式（播放 reina_theme.mp3）。 */
  onStartLive?: (npcId: LoveNpcSpec['id']) => void;
  /** Reina 親密度是否已達 Lv.5：未達門檻前點歌按鈕顯示灰階鎖定樣式。 */
  liveUnlocked?: boolean;
};

type ReplyBlock = { ja: string; zh: string; en: string; tone: 'natural' | 'awkward' | 'gift' | 'preferred'; tsukkomiZh?: string; tsukkomiEn?: string };

const EMOTION_LABEL: Record<LoveEmotion, string> = {
  normal: '微笑',
  blush: '臉紅',
  surprise: '驚訝',
  sad: '失落',
};

export default function LoveNpcDialog({
  npc, night, love, gifts, playerProfile = null, openerSituation = 'morning', onClose, onMistake, onCelebrate, onOpenWardrobe,
  onStartLive, liveUnlocked = false,
}: LoveNpcDialogProps) {
  const { t, locale } = useI18n();
  const scenarios = useMemo(() => loveScenariosForNpc(npc.id), [npc.id]);
  const npcState = love.npcState(npc.id);
  const remaining = love.remainingTalks(npc.id);
  const met = love.hasMet(npc.id);

  const [kana, setKana] = useState(false);
  const [mode, setMode] = useState<'scenario' | 'daily'>(remaining === 0 ? 'daily' : 'scenario');
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [emotion, setEmotion] = useState<LoveEmotion>('normal');
  const [failedPortraits, setFailedPortraits] = useState<string[]>([]);
  const [reply, setReply] = useState<ReplyBlock | null>(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [mistakeLogged, setMistakeLogged] = useState(false);
  const [grammarPracticed, setGrammarPracticed] = useState(false);
  const [voiceLine, setVoiceLine] = useState<{ id: string; text: string } | null>(null);
  const playerName = formatLovePlayerName(playerProfile);
  const playerText = (text: string) => resolveLovePlayerText(text, playerProfile);
  // 今日 3 次好感對話用完時畫面由純閒聊接手，重聽語音必須跟著換成純閒聊台詞。
  const casualMode = mode === 'daily' && remaining === 0;
  const { setCasualLine, setDailyLine, onReplayVoice } = useLoveReplayVoice({
    npcId: npc.id, mode, casualMode, scenarioLine: voiceLine, playerProfile,
  });

  useEffect(() => {
    setKana(false);
    // 今日好感對話用完時直接開在日常閒聊（純閒聊）分頁，不讓對話框停在鎖死狀態。
    setMode(remaining === 0 ? 'daily' : 'scenario');
    setScenarioIndex(0);
    setChosenId(null);
    setEmotion('normal');
    setFailedPortraits([]);
    setReply(null);
    setGiftOpen(false);
    setNotice(null);
    setMistakeLogged(false);
    setGrammarPracticed(false);
    setVoiceLine(null);
  }, [npc.id]);

  const scenario: LoveScenario = scenarios[scenarioIndex] ?? scenarios[0];
  const prompt = kana ? scenario.situationJa.kana : scenario.situationJa.kanji;

  useEffect(() => {
    // 初次見面時的語音由 LoveFirstMeetingPanel 控制，避免兩段台詞互相打斷；
    // 日常／純閒聊模式則由對應面板獨佔播音，父層不得再播情境句。
    if (!met || mode !== 'scenario') return;
    const text = resolveLovePlayerText(scenario.situationJa.kanji, playerProfile);
    setVoiceLine({ id: scenario.id, text });
    playLoveVoice(npc.id, scenario.id, text);
    return () => stopLoveVoice();
  }, [met, mode, npc.id, scenario.id, scenario.situationJa.kanji, playerProfile]);
  const portraitSrc = `/images/love/${npc.id}_${emotion}.png`;
  const portraitFailed = failedPortraits.includes(portraitSrc);
  const localized = (value: { zh: string; en: string }) => (locale === 'en' ? value.en : value.zh);

  const choose = (option: LoveScenarioOption) => {
    if (chosenId) return;
    // 每日三次只計日常對話；情境練習屬場景互動，不消耗次數。
    love.applyAffection(npc.id, option.delta);
    setChosenId(option.id);
    setEmotion(loveReactionEmotion(option.delta, option.emotion));
    setReply({
      ja: option.replyJa,
      zh: option.replyZh,
      en: option.replyEn,
      tone: option.natural ? 'natural' : 'awkward',
      tsukkomiZh: option.tsukkomiZh,
      tsukkomiEn: option.tsukkomiEn,
    });
    const replyText = resolveLovePlayerText(option.replyJa, playerProfile);
    setVoiceLine({ id: option.id, text: replyText });
    playLoveVoice(npc.id, option.id, replyText);
    playLoveSe(option.delta < 0 ? 'heart_down' : option.delta > 0 ? 'heart_up' : 'choice_select');
    if (option.delta > 0) onCelebrate?.(npc.id);
    setGrammarPracticed(option.natural);
    if (!option.natural) {
      onMistake(scenario.id);
      setMistakeLogged(true);
    }
  };

  const nextScenario = () => {
    playLoveSe('dialogue_next');
    setScenarioIndex((index) => (index + 1) % scenarios.length);
    setChosenId(null);
    setEmotion('normal');
    setReply(null);
    setMistakeLogged(false);
    setGrammarPracticed(false);
    setNotice(null);
  };

  const sendGift = (gift: LoveGift) => {
    // 送禮不受心動劇場／Live 的佇列鎖影響，只檢查這件特產是否已送過。
    if (!canSendLoveGift(npcState, gift.id) || !love.recordGift(npc.id, gift.id)) {
      setNotice(t('這件特產已經送給 {name} 過了，換一件試試吧。', { name: npc.name }));
      return;
    }
    const preferred = isLoveGiftPreferred(npc.id, gift);
    love.applyAffection(npc.id, loveGiftAffection(npc.id, gift));
    const thanks = preferred ? loveGiftReply(npc.id) : LOVE_GIFT_PLAIN_REPLY;
    setEmotion('blush');
    setReply({ ja: thanks.ja, zh: thanks.zh, en: thanks.en, tone: preferred ? 'preferred' : 'gift' });
    const thanksText = resolveLovePlayerText(thanks.ja, playerProfile);
    // 感謝台詞只有「偏好／普通」兩種，共用同一組預錄檔，避免為每件特產各存一份 MP3。
    const thanksLineId = preferred ? 'gift-preferred' : 'gift-plain';
    setVoiceLine({ id: thanksLineId, text: thanksText });
    playLoveVoice(npc.id, thanksLineId, thanksText);
    playLoveSe(preferred ? 'heart_up' : 'choice_select');
    if (preferred) onCelebrate?.(npc.id);
    setNotice(preferred
      ? t('{name} 超喜歡這件特產！好感度大幅上升。', { name: npc.name })
      : t('{name} 收下了伴手禮，好感度上升。', { name: npc.name }));
    setGiftOpen(false);
  };

  const affectionPercent = Math.round((npcState.affection / LOVE_AFFECTION_MAX) * 100);

  return <div className="love-dialog-backdrop" role="presentation" onClick={onClose}>
    <section
      className={`love-dialog ${night ? 'is-night' : ''} ${!met ? 'is-first-meeting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="love-dialog-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="love-dialog-close" onClick={onClose} aria-label={t('關閉對話')}>×</button>
      <header className="love-dialog-head">
        <span className="love-dialog-eyebrow"><GameIcon name="heart" size={14} /> ときめきトーク</span>
        <h3 id="love-dialog-title">{npc.name} <small>{npc.kana}</small></h3>
        <span className="love-dialog-role">
          {t(npc.role)}・{npc.schedule === 'day' ? t('晴朗白天') : t('夜海時段')}
          {met ? `・${t('日文程度 {level}', { level: scenario.level })}` : ''}
        </span>
        <span className="love-dialog-player">呼び名：{playerName}</span>
      </header>

      <div className="love-affection-bar">
        <span className="love-affection-level">{t('親密度 Lv.{level}', { level: npcState.level })}</span>
        <span className="love-affection-hearts" title={loveLevelMeta(npcState.level).labelZh}>
          {loveLevelMeta(npcState.level).heart}
        </span>
        <span className="love-affection-meter" aria-label={t('好感度 {value} / {max}', { value: npcState.affection, max: LOVE_AFFECTION_MAX })}>
          <i style={{ width: `${affectionPercent}%` }} />
        </span>
        <b>{npcState.affection}<small>/{LOVE_AFFECTION_MAX}</small></b>
        <span className={`love-talk-counter ${remaining === 0 ? 'is-empty' : ''}`}>
          <GameIcon name="heart" size={12} /> {t('今日剩餘對話 {remaining}/3', { remaining })}
        </span>
        <LoveDebugPanel
          npcState={npcState}
          night={night}
          onSetLevel={(level) => {
            love.setAffectionLevel(npc.id, level);
            setNotice(t('已將親密度設為 Lv.{level}（測試用）。', { level }));
          }}
          onResetDailyTalks={() => { love.resetDailyTalks(); setNotice(t('已重置今日對話次數（測試用）。')); }}
          onResetProgress={() => {
            love.resetNpcProgress(npc.id);
            setScenarioIndex(0);
            setChosenId(null);
            setReply(null);
            setVoiceLine(null);
            setEmotion('normal');
            setNotice(t('已重置 {name} 的進度，可以從 1 心重新驗收。', { name: npc.name }));
          }}
        />
        <button
          type="button"
          className={`love-gift-toggle love-gift-entry ${giftOpen ? 'active' : ''}`}
          disabled={!met}
          onClick={() => { setGiftOpen((value) => !value); setNotice(null); }}
        >
          <GameIcon name="gift" size={13} /> {t('送禮')}
        </button>
      </div>

      <div className="love-dialog-body">
        <div className="love-portrait" style={{ ['--npc-primary' as string]: npc.palette.primary, ['--npc-accent' as string]: npc.palette.accent }}>
          {!portraitFailed
            ? <img
                key={portraitSrc}
                className="love-portrait-img"
                src={portraitSrc}
                alt={t('{name} 的{emotion}立繪', { name: npc.name, emotion: t(EMOTION_LABEL[emotion]) })}
                onError={() => setFailedPortraits((list) => [...list, portraitSrc])}
              />
            : <div className="love-portrait-fallback" aria-label={t('立繪預留框')}>
                <span className="love-portrait-initial">{npc.name.slice(0, 1)}</span>
                <span className="love-portrait-note">{t('立繪預留')}<br />{portraitSrc}</span>
              </div>}
          <span className={`love-emotion-chip emotion-${emotion}`}>{t(EMOTION_LABEL[emotion])}</span>
          <span className="love-portrait-tag">{t(npc.tagline)}</span>
        </div>

        <div className="love-dialog-text">
          {!met ? <LoveFirstMeetingPanel
            npcId={npc.id}
            playerProfile={playerProfile}
            onEmotionChange={setEmotion}
            onComplete={() => { love.completeFirstMeeting(npc.id); setEmotion('normal'); }}
          /> : <>
          <div className="love-dialog-mode-tabs">
            <button
              type="button"
              className={mode === 'daily' ? 'active' : ''}
              onClick={() => { playLoveSe('dialogue_open'); setMode('daily'); }}
            >
              <GameIcon name="heart" size={12} /> {t('日常閒聊')}
            </button>
            <button
              type="button"
              className={mode === 'scenario' ? 'active' : ''}
              onClick={() => { playLoveSe('dialogue_open'); setMode('scenario'); }}
            >
              <GameIcon name="book" size={12} /> {t('情境練習')}
            </button>
          </div>
          {mode === 'daily'
            ? <LoveDailyChatPanel
                key={`${npc.id}-${npcState.level}`}
                npc={npc}
                love={love}
                playerProfile={playerProfile}
                openerSituation={openerSituation}
                night={night}
                situationHint={mistakeLogged ? 'mistake' : grammarPracticed ? 'grammar' : null}
                onLineShown={setDailyLine}
                onCasualLineShown={setCasualLine}
                onReplayVoice={onReplayVoice}
              />
            : <>
          <div className="love-dialog-toolbar">
            <span className="love-scenario-chip">{scenario.level}・{t(scenario.titleZh)}</span>
            <div className="love-dialog-tools">
              <button type="button" className={`love-kana-toggle ${kana ? 'active' : ''}`} onClick={() => setKana((value) => !value)}>
                {kana ? 'かな' : t('漢字')}
              </button>
              <button
                type="button"
                className="love-voice-replay"
                disabled={!voiceLine}
                onClick={() => onReplayVoice()}
              >
                <GameIcon name="sound" size={13} /> {t('重聽語音')}
              </button>
            </div>
          </div>

          <p className="love-dialog-line" lang="ja">{playerText(prompt)}</p>
          <p className="love-dialog-hint-line"><GameIcon name="bulb" size={12} /> {playerText(locale === 'en' ? scenario.hintEn : scenario.hintZh)}</p>

          {reply && <div className={`love-dialog-reply tone-${reply.tone}`}>
            <p lang="ja">{playerText(reply.ja)}</p>
            <small>{playerText(localized(reply))}</small>
            {reply.tone === 'awkward' && (locale === 'en' ? reply.tsukkomiEn : reply.tsukkomiZh) &&
              <p className="love-dialog-tsukkomi">
                <GameIcon name="sparkle" size={12} /> {playerText(locale === 'en' ? reply.tsukkomiEn ?? '' : reply.tsukkomiZh ?? '')}
              </p>}
          </div>}

          <div className="love-dialog-options">
            {scenario.options.map((option, index) => {
              const isChosen = chosenId === option.id;
              return <button
                key={option.id}
                type="button"
                className={`love-option ${isChosen ? 'active' : ''} ${chosenId && !option.natural ? 'is-awkward' : ''}`}
                disabled={chosenId !== null || remaining === 0}
                onClick={() => choose(option)}
              >
                <span>{index + 1}</span>
                <span className="love-option-body">
                  <span lang="ja">{playerText(kana ? option.labelJa.kana : option.labelJa.kanji)}</span>
                  {chosenId && <small>{playerText(locale === 'en' ? option.grammarNoteEn : option.grammarNoteZh)}</small>}
                </span>
              </button>;
            })}
          </div>

          {remaining === 0 && !chosenId && <p className="love-dialog-hint"><GameIcon name="sparkle" size={13} /> {t('今日對話次數已用完，切到「日常閒聊」分頁就能無限純閒聊。')}</p>}
          {mistakeLogged && <p className="love-dialog-hint is-mistake"><GameIcon name="book" size={13} /> {t('這個回應不太自然，已收入錯題複習本（來源：戀愛心動島）。')}</p>}
          {notice && <p className="love-dialog-notice"><GameIcon name="sparkle" size={13} /> {notice}</p>}

          <LoveVoiceCredit compact />

          <div className="love-dialog-footer">
            {npc.id === 'reina' && night && onStartLive && <LoveLiveRequestButton
              unlocked={liveUnlocked}
              onStartLive={() => { playLoveSe('dialogue_open'); onStartLive(npc.id); }}
              onLocked={() => { playLoveSe('choice_select'); setNotice(t(LOVE_LIVE_LOCK_NOTICE)); }}
            />}
            <button type="button" className="love-next-scenario" onClick={nextScenario}>
              <GameIcon name="arrowRight" size={13} /> {t('下一組情境')}
            </button>
            {onOpenWardrobe && <button type="button" className="love-wardrobe-link" onClick={onOpenWardrobe}>
              <GameIcon name="shirt" size={13} /> {t('去裝扮小人')}
            </button>}
          </div>
          </>}

          {giftOpen && <div className="love-gift-panel">
            <h4><GameIcon name="gift" size={14} /> {t('已解鎖的日本特產')}</h4>
            {gifts.length === 0 && <p className="love-gift-empty">{t('目前還沒有已解鎖的特產。到各座島嶼的伴手禮店逛逛，或挑戰沖繩旅行島吧！')}</p>}
            <ul className="love-gift-list">
              {gifts.map((gift) => {
                const given = loveGiftSendStatus(npcState, gift.id) === 'given';
                const preferred = isLoveGiftPreferred(npc.id, gift);
                return <li key={gift.id}>
                  <button type="button" className={`love-gift-item ${given ? 'is-given' : ''}`} disabled={given} onClick={() => sendGift(gift)}>
                    <span aria-hidden="true">{gift.emoji}</span>
                    <span className="love-gift-text">
                      <b>{locale === 'en' ? gift.nameEn : gift.nameZh}</b>
                      <small>{locale === 'en' ? gift.prefectureEn : gift.prefecture}{given ? `・${t('已贈送')}` : ''}</small>
                    </span>
                    {preferred && <span className="love-gift-preferred" title={t('偏好特產')}>★</span>}
                    {given ? <span className="love-gift-check"><GameIcon name="check" size={13} /></span> : <span className="love-gift-heart">♥</span>}
                  </button>
                </li>;
              })}
            </ul>
          </div>}
          </>}
        </div>
      </div>
    </section>
  </div>;
}
