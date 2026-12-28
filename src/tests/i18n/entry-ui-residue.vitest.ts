import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import IslandLandscapeView from '../../components/island/IslandLandscapeView';
import { KNOWLEDGE_CATEGORIES, KNOWLEDGE_MODAL_TITLE } from '../../data/knowledgeGoods';
import { islands } from '../../data/islands';
import { KARUTA_FORMS } from '../../data/verbKarutaQuestions';
import { DOJO_MODE_LABELS } from '../../components/islands/verb-dojo/dojoQuestions';
import { quizzesByIsland } from '../../features/study/catalog';
import { localizeIsland } from '../../i18n/localize';
import { resolveEnglishText, translate } from '../../i18n/translate';
import { parseQuizQuestion } from '../../utils/quizQuestion';

// Components rely on the global React shim when rendered outside the Next runtime.
(globalThis as unknown as { React: typeof React }).React = React;

const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;

/** Mirrors the DOM bridge: each text node is translated on its own. */
function residueInMarkup(html: string): string[] {
  const nodes = html
    .replace(/<[^>]+>/g, '\n')
    .split('\n')
    .map((node) => node.trim())
    .filter(Boolean);
  return [
    ...new Set(
      nodes.filter(
        (node) => HAN.test(node) && !KANA.test(node) && resolveEnglishText(node) === null,
      ),
    ),
  ];
}

function studyFor(islandId: string) {
  return {
    tab: 'learn',
    setTab() {},
    level: 'all',
    setLevel() {},
    deckIndex: 0,
    setDeckIndex() {},
    quizIndex: 0,
    setQuizIndex() {},
    directoryOpen: false,
    setDirectoryOpen() {},
    visible: [],
    quizzes: quizzesByIsland[islandId] ?? [],
    masteredCount: 0,
    practiceKana: null,
    setPracticeKana() {},
    answer() {},
    changeDeck() {},
    changeQuiz() {},
    openKarutaDojo() {},
    onSwipeStart() {},
    onSwipeEnd() {},
  } as never;
}

function renderEntry(islandId: string) {
  const base = islands.find((island) => island.id === islandId);
  if (!base) throw new Error(`Unknown island: ${islandId}`);
  return renderToStaticMarkup(
    React.createElement(IslandLandscapeView, {
      island: localizeIsland(base, 'en'),
      islandId,
      progress: { completedQuizIds: [], completedGrammarIds: [] } as never,
      study: studyFor(islandId),
      lastUnlocked: null,
      clearLastUnlocked() {},
      setAppearance() {},
      purchaseCosmetic: () => true,
      purchaseSouvenir: () => true,
      addCoins() {},
      t: (key: string, vars?: Record<string, string | number>) => translate('en', key, vars),
    }),
  );
}

const DOJO_TIPS = [
  '💡 一段動詞：去掉る＋て',
  '💡 一段動詞：去掉る＋た',
  '💡 一段動詞：去掉る＋ない',
  '💡 一段動詞：去掉る＋ます',
  '💡 一段動詞：去掉る＋られる',
  '💡 一段動詞：去掉る＋よう',
  '💡 う・つ・る 促音變 → って',
  '💡 む・ぶ・ぬ 鼻音變 → んで',
  '💡 く イ音便 → いて（行く例外：行って）',
  '💡 ぐ イ音便 → いで',
  '💡 す → して',
  '💡 う・つ・る 促音變 → った',
  '💡 む・ぶ・ぬ 鼻音變 → んだ',
  '💡 く イ音便 → いた（行く例外：行った）',
  '💡 ぐ イ音便 → いだ',
  '💡 す → した',
  '💡 五段：う → わ＋ない（買う→買わない）',
  '💡 五段：う段 → あ段＋ない',
  '💡 五段：う段 → い段＋ます',
  '💡 五段：う段 → え段＋る',
  '💡 五段：う段 → お段＋う',
];

describe('English island entry surfaces', () => {
  it('renders every island entry without Chinese-only residue', () => {
    const residue = islands.flatMap((island) =>
      residueInMarkup(renderEntry(island.id)).map((text) => `${island.id}: ${text}`),
    );
    expect(residue).toEqual([]);
  });

  it('translates knowledge-island bookshelf copy', () => {
    expect(residueInMarkup(KNOWLEDGE_MODAL_TITLE)).toEqual([]);
    for (const category of KNOWLEDGE_CATEGORIES) {
      expect(residueInMarkup(category.label)).toEqual([]);
      expect(residueInMarkup(category.description)).toEqual([]);
    }
  });

  it('translates paper-plane range labels and verb dojo tips', () => {
    for (const label of Object.values(DOJO_MODE_LABELS)) {
      expect(residueInMarkup(label)).toEqual([]);
    }
    for (const tip of DOJO_TIPS) {
      expect(residueInMarkup(tip)).toEqual([]);
    }
    expect(residueInMarkup('💡 不規則（サ變）：食べる → 食べ')).toEqual([]);
    expect(residueInMarkup('💡 不規則（カ變）：来る → 来い')).toEqual([]);
  });

  it('translates karuta verb-form quiz stems, labels and hints', () => {
    for (const form of Object.values(KARUTA_FORMS)) {
      expect(residueInMarkup(form.label)).toEqual([]);
      expect(residueInMarkup(form.formula)).toEqual([]);
      expect(residueInMarkup(form.targetZh.replace('{meaning}', 'to eat').replace('{negative}', 'not eat')))
        .toEqual([]);
    }
    expect(residueInMarkup('不規則動詞「来る」：来る → 来い')).toEqual([]);
    expect(residueInMarkup('サ變「する」：する → しろ')).toEqual([]);
    expect(residueInMarkup('一段動詞「食べる」：去掉「る」＋「て」→ 食べて')).toEqual([]);
    expect(residueInMarkup('五段動詞「書く」：語尾「く」→「いて」→ 書いて')).toEqual([]);
    expect(residueInMarkup('五段動詞「書く」：語尾「く」→「き」＋ます → 書きます')).toEqual([]);
  });

  it('translates every quiz instruction stem', () => {
    const quizzes = Object.values(quizzesByIsland).flat();
    const residue = quizzes.flatMap((quiz) => {
      const { instruction } = parseQuizQuestion(quiz.question);
      return residueInMarkup(instruction).map((text) => `${quiz.id}: ${text}`);
    });
    expect(residue).toEqual([]);
  });

  it('translates quiz and tab chrome that interpolation used to hide', () => {
    const vars = { n: 1, total: 10, current: 1, done: 2, count: 166 };
    for (const key of [
      '測驗 {n} / {total}',
      '句型字卡 ({current}/{total})',
      '隨堂測驗 ({done}/{total})',
      '動詞活用資料庫（{count} 組・由開源資料轉換）',
    ]) {
      expect(residueInMarkup(translate('en', key, vars))).toEqual([]);
    }
  });
});
