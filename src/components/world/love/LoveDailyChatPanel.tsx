'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import type { LoveDailyChat, LoveDailyChatOption } from '../../../data/love/dailyChats';
import { resolveLovePlayerText } from '../../../features/love/persistence/loveProfileStorage';
import {
  loveRecentDailyChatIds,
  pickLoveDailyChat,
  shuffleLoveChatOptions,
} from '../../../features/love/selectors/loveDailyChats';
import { playLoveVoice, stopLoveVoice } from '../../../features/love/audio/loveVoicePlayer';
import { playLoveSe } from '../../../features/love/audio/loveAudioManager';
import { loveReactionEmotion } from '../../../features/love/selectors/loveEmotion';
import type { LoveIslandStore } from '../../../features/love/hooks/useLoveIslandState';
import type { LovePlayerProfile } from '../../../features/love/types';
import type { LoveSpokenLine } from '../../../features/love/selectors/loveReplayVoice';
import { pickLoveDailyOpener } from '../../../features/love/selectors/loveDailyOpeners';
import { LOVE_OPENER_LABEL_KEYS, type LoveOpenerSituation } from '../../../data/love/dailyOpeners';
import { useI18n } from '../../../i18n';
import LoveCasualChatPanel from './LoveCasualChatPanel';

type LoveDailyChatPanelProps = {
  npc: LoveNpcSpec;
  love: LoveIslandStore;
  playerProfile?: LovePlayerProfile | null;
  /** 本場登島的開場白情境（久未回來／隔天／早上／白天／晚上／深夜）。 */
  openerSituation?: LoveOpenerSituation;
  /** 同一場對話剛發生的學習事件：交給純閒聊模式挑情境句。 */
  situationHint?: 'grammar' | 'mistake' | null;
  night?: boolean;
  /** 回報目前顯示的日常台詞，讓對話框的「重聽語音」精準重播這一句。 */
  onLineShown?: (line: LoveSpokenLine | null) => void;
  /** 換到純閒聊模式後，回報目前顯示的純閒聊台詞。 */
  onCasualLineShown?: (line: LoveSpokenLine | null) => void;
  /** 由對話框統一分派重聽語音，面板不自行猜測台詞 ID。 */
  onReplayVoice?: (line: LoveSpokenLine) => void;
};

/**
 * 分階日常閒聊：不重複輪播、3 選 1（+15／+5／-5）與角色專屬吐槽。
 * 今日 3 次用完後不再鎖死對話框，改由 `LoveCasualChatPanel` 接手無限純閒聊。
 */
export default function LoveDailyChatPanel({
  npc, love, playerProfile = null, openerSituation = 'morning', situationHint = null, night = false,
  onLineShown, onCasualLineShown, onReplayVoice,
}: LoveDailyChatPanelProps) {
  const { t, locale } = useI18n();
  const npcState = love.npcState(npc.id);
  const [chat, setChat] = useState<LoveDailyChat | null>(() => (
    love.remainingTalks(npc.id) === 0
      ? null
      : pickLoveDailyChat(npc.id, npcState.level, loveRecentDailyChatIds(love.state, npc.id))
  ));
  const [chosen, setChosen] = useState<LoveDailyChatOption | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const remaining = love.remainingTalks(npc.id);
  /** 追蹤今日次數的變化，才知道是不是從「純閒聊」被除錯工具補回 3/3。 */
  const previousRemainingRef = useRef(remaining);
  const playerText = (text: string) => resolveLovePlayerText(text, playerProfile);
  const opener = useMemo(
    () => pickLoveDailyOpener(npc.id, openerSituation),
    [npc.id, openerSituation],
  );
  const openerLabel = t(LOVE_OPENER_LABEL_KEYS[opener?.situation ?? openerSituation]);
  const emotion = loveReactionEmotion(chosen?.delta ?? 0, chosen?.emotion ?? chat?.emotion ?? 'normal');
  const portraitSrc = `/images/love/${npc.id}_${emotion}.png`;

  useEffect(() => {
    if (remaining === 0) return;
    const next = pickLoveDailyChat(npc.id, npcState.level, loveRecentDailyChatIds(love.state, npc.id));
    setChat(next);
    setChosen(null);
    setNotice(null);
    if (next) love.recordDailyChatSeen(npc.id, next.id);
    // 換角色才重新抽題；好感度與最近紀錄在選擇後由 nextChat 控制。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [npc.id]);

  useEffect(() => {
    onLineShown?.(chat ? { id: chat.id, lineJa: chat.lineJa } : null);
  }, [chat, onLineShown]);

  useEffect(() => {
    // 除錯工具把今日次數從 0 補回 3/3（重置次數或歸零重測）時，
    // 面板是從純閒聊回來的空狀態，必須補抽一句日常聊天才不會一片空白。
    const previous = previousRemainingRef.current;
    previousRemainingRef.current = remaining;
    if (previous > 0 || remaining === 0 || chat) return;
    const next = pickLoveDailyChat(npc.id, npcState.level, loveRecentDailyChatIds(love.state, npc.id));
    setChat(next);
    if (next) love.recordDailyChatSeen(npc.id, next.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, chat]);

  useEffect(() => {
    // 次數用完後改由 LoveCasualChatPanel 單獨播音，父層面板不得再播日常句。
    if (!chat || remaining === 0) return;
    playLoveVoice(npc.id, chat.id, resolveLovePlayerText(chat.lineJa, playerProfile));
    return () => stopLoveVoice();
    // remaining 只在抽新題時一起判斷，避免用完次數的瞬間停掉剛播的選項回覆。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [npc.id, chat?.id, playerProfile]);

  const reply = chosen?.replyJa ?? null;
  // 選項順序必須在「次數用完」的提前回傳之前算好：提前回傳會少呼叫一個 Hook，
  // React 會判定 Hook 數量不一致並丟出 #300（整頁 Application error）。
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const options = useMemo(() => shuffleLoveChatOptions(chat?.options ?? []), [chat?.id]);

  if (remaining === 0 && !chosen) {
    return <LoveCasualChatPanel
      key={npc.id}
      npc={npc}
      love={love}
      playerProfile={playerProfile}
      situationHint={situationHint}
      night={night}
      onLineShown={onCasualLineShown}
      onReplayVoice={onReplayVoice}
    />;
  }
  if (!chat) return null;

  const choose = (option: LoveDailyChatOption) => {
    if (chosen) return;
    if (!love.recordTalk(npc.id)) {
      setNotice(t('今天的對話次數用完了，明天再來找 {name} 吧。', { name: npc.name }));
      return;
    }
    love.applyAffection(npc.id, option.delta);
    setChosen(option);
    setNotice(null);
    playLoveVoice(npc.id, option.id, resolveLovePlayerText(option.replyJa, playerProfile));
    playLoveSe(option.delta < 0 ? 'heart_down' : option.delta > 0 ? 'heart_up' : 'choice_select');
  };

  const nextChat = () => {
    playLoveSe('dialogue_next');
    if (remaining === 0) {
      setChosen(null);
      setNotice(null);
      return;
    }
    const next = pickLoveDailyChat(npc.id, npcState.level, loveRecentDailyChatIds(love.state, npc.id));
    setChat(next);
    setChosen(null);
    setNotice(null);
    if (next) love.recordDailyChatSeen(npc.id, next.id);
  };

  return <div className="love-daily-chat">
    <div className="love-dialog-toolbar">
      <span className="love-scenario-chip">
        <GameIcon name="heart" size={12} /> {t('日常閒聊・Lv.{level}', { level: npcState.level })}
      </span>
      <span className="love-daily-topic">{locale === 'en' ? chat.topicEn : chat.topicZh}</span>
      <div className="love-dialog-tools">
        <button
          type="button"
          className="love-voice-replay"
          onClick={() => (onReplayVoice
            ? onReplayVoice({ id: chat.id, lineJa: chat.lineJa })
            : playLoveVoice(npc.id, chat.id, resolveLovePlayerText(chat.lineJa, playerProfile)))}
        >
          <GameIcon name="sound" size={13} /> {t('重聽語音')}
        </button>
      </div>
    </div>

    <div className="love-daily-body">
      <div className="love-daily-portrait" aria-hidden="true">
        <img
          className="love-portrait-img"
          src={portraitSrc}
          alt={t('{name} 的日常立繪', { name: npc.name })}
          onError={(event) => { event.currentTarget.style.display = 'none'; }}
        />
      </div>
      <div className="love-daily-script">
        {opener && <div className="love-daily-opener">
          <span className="love-daily-opener-badge">{t('開場白')}・{openerLabel}</span>
          <p className="love-daily-opener-ja" lang="ja">{playerText(opener.lineJa)}</p>
          <p className="love-intro-translation">{playerText(locale === 'en' ? opener.lineEn : opener.lineZh)}</p>
        </div>}
        <p className="love-dialog-line" lang="ja">{playerText(chat.lineJa)}</p>
        <p className="love-intro-translation">{playerText(locale === 'en' ? chat.lineEn : chat.lineZh)}</p>

        {reply && <div className={`love-dialog-reply tone-${chosen?.delta === -5 ? 'awkward' : 'natural'}`}>
          <p lang="ja">{playerText(reply)}</p>
          <small>{playerText(locale === 'en' ? chosen?.replyEn ?? '' : chosen?.replyZh ?? '')}</small>
        </div>}

        {chosen?.kind === 'blunder' && (locale === 'en' ? chosen.tsukkomiEn : chosen.tsukkomiZh) &&
          <p className="love-daily-tsukkomi">
            <GameIcon name="sparkle" size={12} /> {playerText(locale === 'en' ? chosen.tsukkomiEn ?? '' : chosen.tsukkomiZh ?? '')}
          </p>}

        <div className="love-dialog-options">
          {options.map((option, index) => {
            const isChosen = chosen?.id === option.id;
            return <button
              key={option.id}
              type="button"
              className={`love-option ${isChosen ? 'active' : ''} ${chosen && option.kind === 'blunder' ? 'is-awkward' : ''}`}
              disabled={chosen !== null || remaining === 0}
              onClick={() => choose(option)}
            >
              <span>{index + 1}</span>
              <span className="love-option-body">
                <span lang="ja">{playerText(option.labelJa)}</span>
                <small>{playerText(locale === 'en' ? option.labelEn : option.labelZh)}</small>
              </span>
            </button>;
          })}
        </div>

        {chosen && <p className={`love-dialog-hint ${chosen.delta < 0 ? 'is-mistake' : ''}`}>
          <GameIcon name="heart" size={12} /> {chosen.delta > 0
            ? t('好感度上升 +{value}！', { value: chosen.delta })
            : t('好感度下降 {value}…', { value: chosen.delta })}
        </p>}

        {remaining === 0 && chosen && <p className="love-dialog-hint">
          <GameIcon name="sparkle" size={13} /> {t('純閒聊模式已解鎖：點「換個話題」繼續無限聊天，不消耗次數。')}
        </p>}
        {notice && <p className="love-dialog-notice"><GameIcon name="sparkle" size={13} /> {notice}</p>}

        <div className="love-dialog-footer">
          <button type="button" className="love-next-scenario" onClick={nextChat}>
            <GameIcon name="arrowRight" size={13} /> {t('換個話題')}
          </button>
          <span className="love-talk-counter ${remaining === 0 ? 'is-empty' : ''}">
            <GameIcon name="heart" size={12} /> {t('今日剩餘對話 {remaining}/3', { remaining })}
          </span>
        </div>
      </div>
    </div>
  </div>;
}
