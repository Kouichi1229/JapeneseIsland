/**
 * 島嶼學習頁的文法與隨堂測驗索引（純資料組裝，不引入 React）。
 *
 * 原本寫在 `app/island/[islandId]/page.tsx` 的靜態註冊表搬到這裡，
 * 讓頁面只負責狀態與畫面組裝。
 */
import kana from '../../data/grammars/kana-island';
import particle from '../../data/grammars/particle-island';
import verb from '../../data/grammars/verb-island';
import adjective from '../../data/grammars/adjective-island';
import reason from '../../data/grammars/reason-island';
import contrast from '../../data/grammars/contrast-island';
import time from '../../data/grammars/time-island';
import condition from '../../data/grammars/condition-island';
import conjecture from '../../data/grammars/conjecture-island';
import extent from '../../data/grammars/extent-island';
import voice from '../../data/grammars/voice-island';
import onoma from '../../data/grammars/onomatopoeia-island';
import keigo from '../../data/grammars/keigo-island';
import challenge from '../../data/grammars/n1-challenge-island';
import qkana from '../../data/quizzes/kana-island';
import qparticle from '../../data/quizzes/particle-island';
import qverb from '../../data/quizzes/verb-island';
import qadjective from '../../data/quizzes/adjective-island';
import qreason from '../../data/quizzes/reason-island';
import qcontrast from '../../data/quizzes/contrast-island';
import qtime from '../../data/quizzes/time-island';
import qcondition from '../../data/quizzes/condition-island';
import qconjecture from '../../data/quizzes/conjecture-island';
import qextent from '../../data/quizzes/extent-island';
import qvoice from '../../data/quizzes/voice-island';
import qonoma from '../../data/quizzes/onomatopoeia-island';
import qkeigo from '../../data/quizzes/keigo-island';
import qchallenge from '../../data/quizzes/n1-challenge-island';
import type { GrammarItem, QuizItem } from '../../types';

export const grammarByIsland: Record<string, GrammarItem[]> = {
  'kana-island': kana.grammars, 'particle-island': particle.grammars, 'verb-island': verb.grammars, 'adjective-island': adjective.grammars,
  'reason-island': reason.grammars, 'contrast-island': contrast.grammars, 'time-island': time.grammars, 'condition-island': condition.grammars,
  'conjecture-island': conjecture.grammars, 'extent-island': extent.grammars, 'voice-island': voice.grammars, 'onomatopoeia-island': onoma.grammars,
  'keigo-island': keigo.grammars, 'n1-challenge-island': challenge.grammars,
};

export const quizzesByIsland: Record<string, QuizItem[]> = {
  'kana-island': qkana.quizzes, 'particle-island': qparticle.quizzes, 'verb-island': qverb.quizzes, 'adjective-island': qadjective.quizzes,
  'reason-island': qreason.quizzes, 'contrast-island': qcontrast.quizzes, 'time-island': qtime.quizzes, 'condition-island': qcondition.quizzes,
  'conjecture-island': qconjecture.quizzes, 'extent-island': qextent.quizzes, 'voice-island': qvoice.quizzes, 'onomatopoeia-island': qonoma.quizzes,
  'keigo-island': qkeigo.quizzes, 'n1-challenge-island': qchallenge.quizzes,
};

export const allGrammarItems = Object.values(grammarByIsland).flat();

export const JLPT_TONE: Record<string, string> = { 'pre-jlpt': 'pre', N5: 'n5', N4: 'n4', N3: 'n3', N2: 'n2', N1: 'n1' };

export const LANDSCAPE_LEVELS: [string, string][] = [['all', '全部程度'], ['base', '基礎 N5–N4'], ['mid', '進階 N3–N2'], ['N1', '衝刺 N1']];

export function grammarsForIsland(islandId: string): GrammarItem[] {
  return (grammarByIsland[islandId] || []).filter((item) => item.islandId === islandId);
}

export function quizzesForIsland(islandId: string): QuizItem[] {
  return (quizzesByIsland[islandId] || []).filter((item) => item.islandId === islandId);
}

/** `level` 為 `all`／`base`／`mid`／`N1`，與橫向模式的四段篩選一致。 */
export function filterGrammarByLevel(items: GrammarItem[], level: string): GrammarItem[] {
  if (level === 'base') return items.filter((item) => ['pre-jlpt', 'N5', 'N4'].includes(item.jlptLevel));
  if (level === 'mid') return items.filter((item) => ['N3', 'N2'].includes(item.jlptLevel));
  if (level === 'N1') return items.filter((item) => item.jlptLevel === 'N1');
  return items;
}
