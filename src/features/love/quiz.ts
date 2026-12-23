/**
 * 把戀愛心動島的情境對話轉成「錯題複習本」可讀的題目。
 *
 * 對話框選到不自然選項時會以 `love:{scenarioId}` 寫入 `incorrectQuizIds`；
 * 這裡用同一個 ID 產生題目，複習本就能顯示原文、正解與語氣解析。
 */

import { LOVE_SCENARIOS, loveScenarioQuizId, type LoveScenario, type LoveScenarioLevel } from '../../data/love/dialogues';
import type { QuizItem } from '../quiz/types';
import type { JLPTLevel } from '../../types/language';

const LEVEL_MAP: Record<LoveScenarioLevel, JLPTLevel> = {
  N5: 'N5',
  N4: 'N4',
  N3: 'N3',
  N2: 'N2',
};

function buildExplanation(scenario: LoveScenario): string {
  const natural = scenario.options.filter((option) => option.natural);
  const unnatural = scenario.options.filter((option) => !option.natural);
  const lines = [
    `【${scenario.titleZh}】${scenario.hintZh}`,
    ...natural.map((option) => `① 自然回應：「${option.labelJa.kanji}」${option.grammarNoteZh}`),
    ...unnatural.map((option) => `② 不自然選項：「${option.labelJa.kanji}」${option.grammarNoteZh}`),
  ];
  return lines.join('\n');
}

export function buildLoveQuizItems(): QuizItem[] {
  return LOVE_SCENARIOS.map((scenario) => ({
    id: loveScenarioQuizId(scenario.id),
    islandId: 'love-island',
    grammarId: loveScenarioQuizId(scenario.id),
    type: 'multiple-choice',
    question: [
      '【戀愛心動島・情境對話】',
      `中文句意：${scenario.situationZh}`,
      `日文語境：${scenario.situationJa.kanji}`,
      '請選出最自然、最有禮貌的回應。',
    ].join('\n'),
    options: scenario.options.map((option) => option.labelJa.kanji),
    correctAnswers: scenario.options.filter((option) => option.natural).map((option) => option.labelJa.kanji),
    explanation: buildExplanation(scenario),
    jlptLevel: LEVEL_MAP[scenario.level],
  }));
}

export const LOVE_QUIZ_ITEMS: QuizItem[] = buildLoveQuizItems();
