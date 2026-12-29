import { describe, expect, it } from 'vitest';
import { allGrammars } from '../../data/grammarRegistry';
import { islands } from '../../data/islands';
import type { GrammarItem } from '../../types';
import { buildGrammarQuiz } from '../../features/grammar/engine/grammarQuiz';
import { worldContextLabel } from '../../features/world/engine/worldContextLabels';
import { localizeGrammar, localizeIsland } from '../../i18n/localize';
import { grammarCardsEn } from '../../i18n/content/grammarCards.en';
import { openJlptEn } from '../../i18n/content/openjlpt.en';
import { karaokeTitle } from '../../features/karaoke/engine/karaokeAwards';
import { GOSHUIN_GATE_MESSAGES_ZH, SHAMUSHO_GATE_MESSAGES_ZH } from '../../features/culture/shrineRitualGate';
import { resolveEnglishText } from '../../i18n/translate';

const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;

function chineseDataSourceFields(item: GrammarItem): string[] {
  return [
    item.explanationZh,
    item.comparisonNote,
    ...item.examples.map((example) => example.chinese),
    item.quickCheck?.question ?? '',
    ...(item.quickCheck?.options ?? []),
    item.quickCheck?.hint ?? '',
  ].filter((value) => value.length > 2 && HAN.test(value) && !KANA.test(value));
}

function assertNoHan(value: string, label: string) {
  expect(HAN.test(value), `${label}: ${value}`).toBe(false);
}

describe('English mode leaves no Chinese data fields on HUD or grammar quiz surfaces', () => {
  it('roaming context labels and island names/landmarks are English', () => {
    for (const island of islands) {
      const english = localizeIsland(island, 'en');
      assertNoHan(english.name, `${island.id}.name`);
      assertNoHan(english.landmarkName, `${island.id}.landmarkName`);
      assertNoHan(english.prefecture, `${island.id}.prefecture`);
      for (const target of ['portal', 'shop', 'npc', 'enter'] as const) {
        assertNoHan(worldContextLabel(target, 'en', island), `${island.id}.${target}`);
      }
      expect(worldContextLabel('enter', 'zh-TW', island)).toBe(`進入 ${island.name}`);
    }
  });

  it('translated and untranslated grammar cards build English Quick Check prompts', () => {
    const translated = allGrammars.filter((item) => grammarCardsEn[item.id] || openJlptEn[item.id]);
    const untranslated = allGrammars.filter((item) => !grammarCardsEn[item.id] && !openJlptEn[item.id]);
    expect(translated.length).toBeGreaterThan(0);
    expect(untranslated.length).toBeGreaterThan(0);

    const byIsland = new Map<string, GrammarItem[]>();
    for (const item of allGrammars) {
      byIsland.set(item.islandId, [...(byIsland.get(item.islandId) ?? []), item]);
    }
    for (const source of [...translated, ...untranslated]) {
      const grammar = localizeGrammar(source, 'en');
      const siblings = (byIsland.get(source.islandId) ?? []).map((item) => localizeGrammar(item, 'en'));
      const quiz = buildGrammarQuiz(grammar, siblings, 'en');
      const output = [quiz.question, ...quiz.options, quiz.hint ?? ''].join('\n');
      for (const field of chineseDataSourceFields(source)) {
        expect(output, `${source.id} leaked ${field}`).not.toContain(field);
      }
    }
  });

  it('shrine gate messages, canal conditions and karaoke titles resolve to English', () => {
    const raw = [
      ...Object.values(GOSHUIN_GATE_MESSAGES_ZH),
      ...Object.values(SHAMUSHO_GATE_MESSAGES_ZH),
      '答對 5 題測驗', '或完成 1 次每日漂流瓶', '打卡 3 個縣市景點',
      '登島漫遊靠近景點光圈即可', '購買 1 件特產', '名產圖鑑或限定裝扮皆可',
    ];
    for (const value of raw) {
      const english = resolveEnglishText(value);
      expect(english, value).not.toBeNull();
      assertNoHan(english ?? '', value);
    }
    for (const accuracy of [100, 80, 70, 50, 10]) {
      assertNoHan(karaokeTitle(accuracy, 2024, 'en'), `karaoke ${accuracy}`);
    }
    expect(karaokeTitle(100, 2024)).toBe('令和 J-POP 歌姬／歌王');
  });

  it('a hand-written quickCheck with no English review falls back instead of leaking Chinese', () => {
    const source: GrammarItem = {
      id: 'qa-quickcheck-zh',
      islandId: 'particle-island',
      pattern: '〜は',
      jlptLevel: 'N5',
      connection: '名詞＋は',
      nuanceTags: ['主題'],
      explanationZh: '提示句子的主題。',
      comparisonNote: 'は提示主題，が提示主語。',
      examples: [{ japanese: '私は学生です。', chinese: '我是學生。', context: '' }],
      relatedIds: [],
      quickCheck: {
        question: '哪一個助詞用來提示主題？',
        options: ['は', 'が'],
        correctIndex: 0,
        hint: '主題助詞會把話題拉到前面。',
      },
    };
    const grammar = localizeGrammar(source, 'en');
    const quiz = buildGrammarQuiz(grammar, [grammar], 'en');
    const text = JSON.stringify(quiz);
    expect(text).not.toContain('哪一個助詞');
    expect(text).not.toContain('主題助詞');
    expect(text).not.toContain('我是學生');
    expect(quiz.question).toContain('Example cloze');
  });

  it('reviewed quickCheck copy is translated and kept', () => {
    const source: GrammarItem = {
      id: 'qa-quickcheck-en',
      islandId: 'particle-island',
      pattern: '〜は',
      jlptLevel: 'N5',
      connection: '名詞＋は',
      nuanceTags: ['Topic marking'],
      explanationZh: 'Marks the topic.',
      comparisonNote: 'は marks the topic; が marks the subject.',
      examples: [{ japanese: '私は学生です。', chinese: 'I am a student.', context: '' }],
      relatedIds: [],
      quickCheck: {
        question: '例句填空：「私は学生です。」空格中應填入哪個句型？',
        options: ['〜は', '〜が'],
        correctIndex: 0,
        hint: '例句中譯：I am a student.',
      },
    };
    const quiz = buildGrammarQuiz(source, [source], 'en');
    expect(quiz.question).toBe('Fill the example: which pattern belongs in the blank in “私は学生です。”?');
    expect(quiz.options).toEqual(['〜は', '〜が']);
    expect(quiz.hint).toBe('Example meaning: I am a student.');
  });
});
