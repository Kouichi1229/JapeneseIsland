'use client';

/**
 * 情境練習面板：三選一互動題、已學習清單與每日一次的好感度規則。
 *
 * 每日只能練一組**新**情境（答完才領好感度）；學過的情境一律進「已學習」
 * 清單，重看無限次但不給好感度；全部學完顯示完成提示。
 * 純邏輯在 `features/love/selectors/loveScenarioPractice.ts`，
 * 存檔在 `features/love/persistence/loveScenarioStorage.ts`。
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import {
  loveScenariosForNpc,
  type LoveScenario,
  type LoveScenarioOption,
} from '../../../data/love/dialogues';
import type { LoveEmotion, LoveNpcId, LovePlayerProfile } from '../../../features/love/types';
import { resolveLovePlayerText } from '../../../features/love/persistence/loveProfileStorage';
import { playLoveSe } from '../../../features/love/audio/loveAudioManager';
import { playLoveVoice, stopLoveVoice } from '../../../features/love/audio/loveVoicePlayer';
import { loveReactionEmotion } from '../../../features/love/selectors/loveEmotion';
import { unlearnedLoveScenarios } from '../../../features/love/selectors/loveScenarioPractice';
import { LOVE_LIVE_LOCK_NOTICE } from '../../../features/love/selectors/loveLiveUnlock';
import { useLoveScenarioPractice } from '../../../features/love/hooks/useLoveScenarioPractice';
import type { LoveIslandStore } from '../../../features/love/hooks/useLoveIslandState';
import { useI18n } from '../../../i18n';
import LoveLiveRequestButton from './LoveLiveRequestButton';
import LoveVoiceCredit from './LoveVoiceCredit';

type LoveScenarioPanelProps = {
  npc: LoveNpcSpec;
  love: LoveIslandStore;
  night?: boolean;
  playerProfile?: LovePlayerProfile | null;
  /** 父層（送禮／除錯工具）目前的通知文字。 */
  notice?: string | null;
  onEmotionChange: (emotion: LoveEmotion) => void;
  /** 回報目前顯示的台詞，讓對話框的「重聽語音」精準重播。 */
  onVoiceLine: (line: { id: string; text: string } | null) => void;
  /** 回報本題的學習結果，供日常閒聊挑情境句。 */
  onOutcomeChange: (hint: 'grammar' | 'mistake' | null) => void;
  onReplayVoice: () => void;
  onMistake: (scenarioId: string) => void;
  onCelebrate?: (npcId: LoveNpcId) => void;
  onOpenWardrobe?: () => void;
  onStartLive?: (npcId: LoveNpcId) => void;
  liveUnlocked?: boolean;
};

type ReplyBlock = {
  ja: string;
  zh: string;
  en: string;
  tone: 'natural' | 'awkward';
  tsukkomiZh?: string;
  tsukkomiEn?: string;
};

type ActiveScenario = { id: string; review: boolean };

export default function LoveScenarioPanel({
  npc, love, night = false, playerProfile = null, notice = null,
  onEmotionChange, onVoiceLine, onOutcomeChange, onReplayVoice, onMistake, onCelebrate,
  onOpenWardrobe, onStartLive, liveUnlocked = false,
}: LoveScenarioPanelProps) {
  const { t, locale } = useI18n();
  const scenarios = useMemo(() => loveScenariosForNpc(npc.id), [npc.id]);
  const practice = useLoveScenarioPractice(npc.id);
  const [kana, setKana] = useState(false);
  const [active, setActive] = useState<ActiveScenario | null>(null);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [reply, setReply] = useState<ReplyBlock | null>(null);
  const [panelNotice, setPanelNotice] = useState<string | null>(null);

  const playerText = (text: string) => resolveLovePlayerText(text, playerProfile);
  // 存檔還沒讀完（伺服器渲染／首次 hydration）時先預覽下一組未學情境，
  // 讓畫面不會先閃一句「今天已練完」；此時選項一律鎖住，避免寫錯進度。
  const previewScenario = !active && !practice.loaded ? practice.nextScenario : null;
  const scenario = active ? scenarios.find((item) => item.id === active.id) ?? null : previewScenario;
  const prompt = scenario ? (kana ? scenario.situationJa.kana : scenario.situationJa.kanji) : '';
  const learnedScenarios = practice.learnedIds
    .map((id) => scenarios.find((item) => item.id === id))
    .filter((item): item is LoveScenario => Boolean(item));
  const grantsAffection = Boolean(scenario) && !active?.review && practice.canPracticeNew;

  const speakScenario = useCallback((target: LoveScenario) => {
    const text = resolveLovePlayerText(target.situationJa.kanji, playerProfile);
    onVoiceLine({ id: target.id, text });
    playLoveVoice(npc.id, target.id, text);
  }, [npc.id, onVoiceLine, playerProfile]);

  const resetAnswer = useCallback(() => {
    setChosenId(null);
    setReply(null);
    setPanelNotice(null);
    onOutcomeChange(null);
    onEmotionChange('normal');
  }, [onEmotionChange, onOutcomeChange]);

  const selectScenario = useCallback((target: LoveScenario) => {
    setActive({ id: target.id, review: practice.isLearned(target.id) || !practice.canPracticeNew });
    resetAnswer();
    speakScenario(target);
  }, [practice, resetAnswer, speakScenario]);

  useEffect(() => {
    setKana(false);
    setActive(null);
    resetAnswer();
    onVoiceLine(null);
  }, [npc.id, onVoiceLine, resetAnswer]);

  useEffect(() => {
    // 進到分頁且今天還能練時自動帶出下一組未學情境；練完或全部學完就停在清單。
    if (active || !practice.loaded || !practice.canPracticeNew || !practice.nextScenario) return;
    selectScenario(practice.nextScenario);
  }, [active, practice.loaded, practice.canPracticeNew, practice.nextScenario, selectScenario]);

  useEffect(() => () => stopLoveVoice(), []);

  const choose = (option: LoveScenarioOption) => {
    if (!scenario || chosenId) return;
    const give = grantsAffection;
    if (give) {
      love.applyAffection(npc.id, option.delta);
      practice.learn(scenario.id);
      if (option.delta > 0) onCelebrate?.(npc.id);
    }
    setChosenId(option.id);
    onEmotionChange(loveReactionEmotion(option.delta, option.emotion));
    setReply({
      ja: option.replyJa,
      zh: option.replyZh,
      en: option.replyEn,
      tone: option.natural ? 'natural' : 'awkward',
      tsukkomiZh: option.tsukkomiZh,
      tsukkomiEn: option.tsukkomiEn,
    });
    const replyText = resolveLovePlayerText(option.replyJa, playerProfile);
    onVoiceLine({ id: option.id, text: replyText });
    playLoveVoice(npc.id, option.id, replyText);
    playLoveSe(give && option.delta !== 0 ? (option.delta < 0 ? 'heart_down' : 'heart_up') : 'choice_select');
    onOutcomeChange(option.natural ? 'grammar' : 'mistake');
    if (!option.natural) onMistake(scenario.id);
    setPanelNotice(give
      ? t('已學會這組情境（+{value} 好感度），明天可以再練下一組。', { value: option.delta })
      : t('複習模式：重看已學過的情境不給好感度。'));
  };

  const nextScenario = () => {
    playLoveSe('dialogue_next');
    const candidates = practice.canPracticeNew
      ? unlearnedLoveScenarios(practice.progress, npc.id)
      : learnedScenarios;
    if (candidates.length === 0) {
      setActive(null);
      resetAnswer();
      return;
    }
    const index = scenario ? candidates.findIndex((item) => item.id === scenario.id) : -1;
    selectScenario(candidates[(index + 1) % candidates.length]);
  };

  const localized = (value: { zh: string; en: string }) => (locale === 'en' ? value.en : value.zh);

  return <div className="love-scenario">
    <div className="love-dialog-toolbar">
      <span className="love-scenario-chip">
        <GameIcon name="book" size={12} /> {scenario
          ? `${scenario.level}・${t(scenario.titleZh)}`
          : t('情境練習・已學習 {learned}/{total}', { learned: practice.summary.learnedCount, total: practice.summary.total })}
      </span>
      <div className="love-dialog-tools">
        {scenario && <button type="button" className={`love-kana-toggle ${kana ? 'active' : ''}`} onClick={() => setKana((value) => !value)}>
          {kana ? 'かな' : t('漢字')}
        </button>}
        {scenario && <button type="button" className="love-voice-replay" onClick={onReplayVoice}>
          <GameIcon name="sound" size={13} /> {t('重聽語音')}
        </button>}
      </div>
    </div>

    {!scenario && <div className="love-scenario-status">
      {practice.summary.complete
        ? <p className="love-dialog-notice is-complete">
            <GameIcon name="sparkle" size={13} /> {t('{name} 的 {total} 組情境全部學完了！隨時可以回來複習。', { name: npc.name, total: practice.summary.total })}
          </p>
        : <p className="love-dialog-hint">
            <GameIcon name="bulb" size={12} /> {t('今天的情境練習已完成，明天再來學下一組。')}
          </p>}
    </div>}

    {scenario && <>
      {active?.review && <p className="love-scenario-mode"><GameIcon name="book" size={12} /> {t('複習模式・不給好感度')}</p>}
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
            disabled={chosenId !== null || !practice.loaded}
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
    </>}

    {learnedScenarios.length > 0 && <section className="love-scenario-learned" aria-label={t('已學習情境')}>
      <p className="love-scenario-learned-head">
        <GameIcon name="book" size={12} /> {t('已學習情境')}
        <small>{t('{learned}/{total} 組', { learned: practice.summary.learnedCount, total: practice.summary.total })}</small>
      </p>
      <div className="love-scenario-learned-list">
        {learnedScenarios.map((item) => <button
          key={item.id}
          type="button"
          className={`love-scenario-learned-chip ${item.id === scenario?.id ? 'active' : ''}`}
          aria-pressed={item.id === scenario?.id}
          onClick={() => selectScenario(item)}
        >{t(item.titleZh)}</button>)}
      </div>
      <p className="love-scenario-learned-hint">{t('重看已學過的情境不給好感度，可以無限複習。')}</p>
    </section>}

    {panelNotice && <p className="love-dialog-notice"><GameIcon name="sparkle" size={13} /> {panelNotice}</p>}
    {notice && <p className="love-dialog-notice"><GameIcon name="sparkle" size={13} /> {notice}</p>}

    <LoveVoiceCredit compact />

    <div className="love-dialog-footer">
      {npc.id === 'reina' && night && onStartLive && <LoveLiveRequestButton
        unlocked={liveUnlocked}
        onStartLive={() => { playLoveSe('dialogue_open'); onStartLive(npc.id); }}
        onLocked={() => { playLoveSe('choice_select'); setPanelNotice(t(LOVE_LIVE_LOCK_NOTICE)); }}
      />}
      <button type="button" className="love-next-scenario" onClick={nextScenario}>
        <GameIcon name="arrowRight" size={13} /> {t('下一組情境')}
      </button>
      {onOpenWardrobe && <button type="button" className="love-wardrobe-link" onClick={onOpenWardrobe}>
        <GameIcon name="shirt" size={13} /> {t('去裝扮小人')}
      </button>}
    </div>
  </div>;
}
