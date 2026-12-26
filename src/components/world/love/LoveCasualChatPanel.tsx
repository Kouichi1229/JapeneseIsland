'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import type { LoveCasualChat, LoveCasualChatSituation } from '../../../data/love/casualChats';
import type { LoveCasualChatHistory, LovePlayerProfile } from '../../../features/love/types';
import {
  createEmptyLoveCasualHistory,
  readLoveCasualHistory,
  recordLoveCasualChatSeen,
  writeLoveCasualHistory,
} from '../../../features/love/persistence/casualChatStorage';
import { loveTodayKey } from '../../../features/love/persistence/loveStorage';
import {
  loveCasualSituationFor,
  pickLoveCasualChat,
} from '../../../features/love/selectors/casualChatSelector';
import { resolveLovePlayerText } from '../../../features/love/persistence/loveProfileStorage';
import type { LoveSpokenLine } from '../../../features/love/selectors/loveReplayVoice';
import { playLoveVoice, stopLoveVoice } from '../../../features/love/audio/loveVoicePlayer';
import { playLoveSe } from '../../../features/love/audio/loveAudioManager';
import type { LoveIslandStore } from '../../../features/love/hooks/useLoveIslandState';
import { useI18n } from '../../../i18n';

type LoveCasualChatPanelProps = {
  npc: LoveNpcSpec;
  love: LoveIslandStore;
  playerProfile?: LovePlayerProfile | null;
  /** 同一場對話剛發生的學習事件。 */
  situationHint?: 'grammar' | 'mistake' | null;
  /** 島上是否已入夜；由沙盒傳入，避免元件自己猜時段。 */
  night?: boolean;
  /** 回報目前顯示的純閒聊台詞，讓對話框的「重聽語音」重播同一句。 */
  onLineShown?: (line: LoveSpokenLine | null) => void;
  /** 由對話框統一分派重聽語音；未提供時面板自行播放當前台詞。 */
  onReplayVoice?: (line: LoveSpokenLine) => void;
};

const SITUATION_LABEL: Record<LoveCasualChatSituation, string> = {
  revisit: '久違回訪',
  streak: '連續登入',
  night: '深夜時光',
  morning: '清晨問候',
  grammar: '剛學完文法',
  mistake: '剛答錯題目',
  rain: '雨天',
};

/** 原創和風圖示：筆記本＋鉛筆，避免使用各平台長相不一的表情符號。 */
function GrammarNoteIcon() {
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    <path d="M6 3.5h9.4L19 7v13.5H6z" fill="#fff8ec" stroke="#4a3525" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M15.2 3.7V7H19" fill="none" stroke="#4a3525" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M8.8 10.6h6.4M8.8 13.5h6.4M8.8 16.4h4" stroke="#d96a5c" strokeWidth="1.3" strokeLinecap="round" />
    <path d="m14.8 19.2 3.9-3.9 1.5 1.5-3.9 3.9-1.9.4z" fill="#f7c6d2" stroke="#4a3525" strokeWidth="1.1" strokeLinejoin="round" />
  </svg>;
}

/**
 * 今日 3 次好感對話用完後的「純閒聊模式」。
 *
 * 無限換話題、不消耗次數、不改變好感度；一次給一句日文＋中譯，
 * 下方固定附上 N5–N3 文法小筆記卡片。抽句規則全部集中在 selector，
 * 輪替紀錄只經由 `casualChatStorage` 寫入獨立 key。
 */
export default function LoveCasualChatPanel({
  npc,
  love,
  playerProfile = null,
  situationHint = null,
  night = false,
  onLineShown,
  onReplayVoice,
}: LoveCasualChatPanelProps) {
  const { t } = useI18n();
  const level = love.npcState(npc.id).level;
  const [today] = useState(() => loveTodayKey());
  const historyRef = useRef<LoveCasualChatHistory>(createEmptyLoveCasualHistory(today));
  const [history, setHistory] = useState<LoveCasualChatHistory>(historyRef.current);
  // 初始值必須與伺服器端一致（不讀亂數），實際抽句在使用者端 effect 內完成。
  const [chat, setChat] = useState<LoveCasualChat | null>(() => (
    pickLoveCasualChat({ npcId: npc.id, level }, () => 0.5)
  ));
  /** 每次顯示台詞（即使換話題後抽中同一句）都遞增，確保重新觸發語音。 */
  const [chatSeq, setChatSeq] = useState(0);

  const showChat = useCallback((entry: LoveCasualChat | null) => {
    if (!entry) return;
    setChat(entry);
    setChatSeq((seq) => seq + 1);
    // 同步回報這一句，讓對話框的「重聽語音」不會停留在上一句（含舊 dailyChats）ID。
    onLineShown?.({ id: entry.id, lineJa: entry.lineJa });
    const next = recordLoveCasualChatSeen(historyRef.current, npc.id, entry.id, today);
    historyRef.current = next;
    setHistory(next);
    writeLoveCasualHistory(next);
  }, [npc.id, onLineShown, today]);

  useEffect(() => () => onLineShown?.(null), [onLineShown]);

  useEffect(() => {
    const stored = readLoveCasualHistory(undefined, today);
    historyRef.current = stored;
    setHistory(stored);
    const situation = loveCasualSituationFor({
      today,
      hour: new Date().getHours(),
      history: stored.npcs[npc.id],
      hint: situationHint,
    });
    showChat(pickLoveCasualChat({ npcId: npc.id, level, situation, history: stored.npcs[npc.id] }));
    // 只在換角色時重新開場；好感度升級或紀錄更新不該突然換台詞。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [npc.id]);

  useEffect(() => {
    if (!chat) return;
    playLoveVoice(npc.id, chat.id, resolveLovePlayerText(chat.lineJa, playerProfile));
    return () => stopLoveVoice();
  }, [npc.id, chat, playerProfile, chatSeq]);

  const playerText = (text: string) => resolveLovePlayerText(text, playerProfile);
  const switchTopic = () => {
    playLoveSe('dialogue_next');
    showChat(pickLoveCasualChat({
      npcId: npc.id,
      level,
      situation: null,
      history: historyRef.current.npcs[npc.id],
    }));
  };

  if (!chat) return null;

  const portraitSrc = `/images/love/${npc.id}_normal.png`;
  const topicLabel = chat.kind === 'situation' && chat.situation
    ? t(SITUATION_LABEL[chat.situation])
    : chat.kind === 'rare'
      ? t('稀有台詞')
      : t('好感度第 {tier} 層', { tier: chat.tier ?? 1 });
  const chattedToday = history.npcs[npc.id]?.todayIds.length ?? 0;

  return <div className="love-casual-chat">
    <div className="love-dialog-toolbar">
      <span className="love-scenario-chip">
        <GameIcon name="sparkle" size={12} /> {t('純閒聊・無限')}
      </span>
      <span className="love-casual-topic">{topicLabel}</span>
      <div className="love-dialog-tools">
        <button
          type="button"
          className="love-voice-replay"
          onClick={() => (onReplayVoice
            ? onReplayVoice({ id: chat.id, lineJa: chat.lineJa })
            : playLoveVoice(npc.id, chat.id, playerText(chat.lineJa)))}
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
      <div className="love-casual-script">
        <p className="love-dialog-line" lang="ja">{playerText(chat.lineJa)}</p>
        <p className="love-intro-translation">{playerText(chat.lineZh)}</p>

        <aside className={`love-grammar-note ${night ? 'is-night' : ''}`} aria-label={t('文法小筆記')}>
          <span className="love-grammar-note-icon"><GrammarNoteIcon /></span>
          <div className="love-grammar-note-text">
            <p className="love-grammar-note-title">
              {t('文法小筆記')}
              <small>{t('N5–N3・日常會話複習')}</small>
            </p>
            <p className="love-grammar-note-body" lang="ja">{playerText(chat.grammarZh)}</p>
          </div>
        </aside>

        <div className="love-dialog-footer">
          <button type="button" className="love-next-scenario" onClick={switchTopic}>
            <GameIcon name="arrowRight" size={13} /> {t('換個話題')}
          </button>
          <span className="love-casual-count">
            <GameIcon name="heart" size={12} /> {t('今天已聊 {count} 個話題', { count: chattedToday })}
          </span>
        </div>

        <p className="love-casual-hint">
          <GameIcon name="bulb" size={12} /> {t('純閒聊不消耗今日對話次數，也不會改變好感度。')}
        </p>
      </div>
    </div>
  </div>;
}
