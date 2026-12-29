import type { QuizItem } from '../types';
import { parseQuizQuestion } from '../utils/quizQuestion';
import { quizEnglish } from './content/quiz.en';
import { quizOptionsEn } from './content/quizOptions.en';
import type { ActiveLocale } from './types';
import { translate } from './translate';

function buildEnglishQuestion(quiz: QuizItem, content: (typeof quizEnglish)[string]): string {
  const parts = parseQuizQuestion(quiz.question);
  const instruction = parts.instruction ? translate('en', parts.instruction) : '';
  return [
    `【${content.header}】`,
    `中文句意：${content.meaning}`,
    `情境：${content.situation}`,
    parts.jaSentence ? `日文克漏句：\n${parts.jaSentence}` : '',
    instruction,
  ].filter(Boolean).join('\n');
}

/**
 * Swap a quiz's Chinese teaching text for reviewed English. Only the display
 * copy changes: ids, Japanese sentences and answer checking keep working.
 */
export function localizeQuizOption(option: string, locale: ActiveLocale): string {
  return locale === 'en' ? quizOptionsEn[option] ?? option : option;
}

export function localizeQuiz(quiz: QuizItem, locale: ActiveLocale): QuizItem {
  if (locale !== 'en') return quiz;
  const content = quizEnglish[quiz.id];
  if (!content) return quiz;
  return {
    ...quiz,
    question: buildEnglishQuestion(quiz, content),
    explanation: content.explanation,
    options: quiz.options?.map((option) => localizeQuizOption(option, locale)),
    correctAnswers: quiz.correctAnswers.map((answer) => localizeQuizOption(answer, locale)),
  };
}
