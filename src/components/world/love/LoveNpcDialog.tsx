'use client';

import { useEffect, useMemo, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import { loveScenariosForNpc, type LoveScenarioLevel } from '../../../data/love/dialogues';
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
import { playLoveVoice } from '../../../features/love/audio/loveVoicePlayer';
import { playLoveSe } from '../../../features/love/audio/loveAudioManager';
import { resetLoveScenarioProgressForNpc } from '../../../features/love/persistence/loveScenarioStorage';
import LoveFirstMeetingPanel from './LoveFirstMeetingPanel';
import LoveDailyChatPanel from './LoveDailyChatPanel';
import LoveDebugPanel from './LoveDebugPanel';
import LoveScenarioPanel from './LoveScenarioPanel';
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
  /** 角色卡上的日文程度範圍，由題庫自動推導，不再跟著單一題目跳動。 */
  const scenarioLevels = useMemo<LoveScenarioLevel[]>(() => {
    const order: LoveScenarioLevel[] = ['N5', 'N4', 'N3', 'N2'];
    const picked = scenarios.map((item) => item.level).sort((a, b) => order.indexOf(a) - order.indexOf(b));
    return picked;
  }, [scenarios]);
  const levelRange = scenarioLevels.length > 0
    ? (scenarioLevels[0] === scenarioLevels[scenarioLevels.length - 1]
        ? scenarioLevels[0]
        : `${scenarioLevels[0]}〜${scenarioLevels[scenarioLevels.length - 1]}`)
    : 'N5';
  const npcState = love.npcState(npc.id);
  const remaining = love.remainingTalks(npc.id);
  const met = love.hasMet(npc.id);

  const [mode, setMode] = useState<'scenario' | 'daily'>(remaining === 0 ? 'daily' : 'scenario');
  const [emotion, setEmotion] = useState<LoveEmotion>('normal');
  const [failedPortraits, setFailedPortraits] = useState<string[]>([]);
  const [reply, setReply] = useState<ReplyBlock | null>(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [situationHint, setSituationHint] = useState<'grammar' | 'mistake' | null>(null);
  const [scenarioResetKey, setScenarioResetKey] = useState(0);
  const [voiceLine, setVoiceLine] = useState<{ id: string; text: string } | null>(null);
  const playerName = formatLovePlayerName(playerProfile);
  const playerText = (text: string) => resolveLovePlayerText(text, playerProfile);
  // 今日 3 次好感對話用完時畫面由純閒聊接手，重聽語音必須跟著換成純閒聊台詞。
  const casualMode = mode === 'daily' && remaining === 0;
  const { setCasualLine, setDailyLine, onReplayVoice } = useLoveReplayVoice({
    npcId: npc.id, mode, casualMode, scenarioLine: voiceLine, playerProfile,
  });

  useEffect(() => {
    // 今日好感對話用完時直接開在日常閒聊（純閒聊）分頁，不讓對話框停在鎖死狀態。
    setMode(remaining === 0 ? 'daily' : 'scenario');
    setEmotion('normal');
    setFailedPortraits([]);
    setReply(null);
    setGiftOpen(false);
    setNotice(null);
    setSituationHint(null);
    setScenarioResetKey(0);
    setVoiceLine(null);
  }, [npc.id]);

  const portraitSrc = `/images/love/${npc.id}_${emotion}.png`;
  const portraitFailed = failedPortraits.includes(portraitSrc);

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
          {met ? `・${t('日文程度 {level}', { level: levelRange })}` : ''}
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
            resetLoveScenarioProgressForNpc(npc.id);
            setScenarioResetKey((key) => key + 1);
            setSituationHint(null);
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
                situationHint={situationHint}
                onLineShown={setDailyLine}
                onCasualLineShown={setCasualLine}
                onReplayVoice={onReplayVoice}
              />
            : <LoveScenarioPanel
                key={`${npc.id}-${scenarioResetKey}`}
                npc={npc}
                love={love}
                night={night}
                playerProfile={playerProfile}
                notice={notice}
                onEmotionChange={setEmotion}
                onVoiceLine={setVoiceLine}
                onOutcomeChange={setSituationHint}
                onReplayVoice={onReplayVoice}
                onMistake={onMistake}
                onCelebrate={onCelebrate}
                onOpenWardrobe={onOpenWardrobe}
                onStartLive={onStartLive}
                liveUnlocked={liveUnlocked}
              />}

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

          {reply && <div className={`love-dialog-reply tone-${reply.tone === 'awkward' ? 'awkward' : 'natural'}`}>
            <p lang="ja">{playerText(reply.ja)}</p>
            <small>{locale === 'en' ? reply.en : reply.zh}</small>
          </div>}
          </>}
        </div>
      </div>
    </section>
  </div>;
}
