import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { KEIGO_ACTS, KEIGO_COACHING, KEIGO_TOTAL_QUESTIONS } from '@/data/keigo';
import {
  keigoActionCue,
  keigoCoaching,
  keigoCoachingReady,
  resolveKeigoName,
  splitFormulaHighlight,
} from '@/features/keigo/engine/keigoCoaching';

const ROOT = join(__dirname, '../../..');
const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;

/** 與 `en-residue` 同一把尺：整段只有漢字、沒有假名，才算中文殘留（日文詞彙本身可留）。 */
const hasChineseResidue = (text: string) => HAN.test(text) && !KANA.test(text);
const allQuestions = () => KEIGO_ACTS.flatMap((act) => act.questions);

/** 任務 B 指定的實境動作題：端試吃盤、接抹茶碗、第五幕三句蓋印貼公告。 */
const ACTION_QUESTION_IDS = ['keigo-1-2', 'keigo-2-1', 'keigo-5-1', 'keigo-5-2', 'keigo-5-3'];

function lineCount(path: string): number {
  return readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length;
}

describe('金澤敬語・學習輔助資料', () => {
  it('11 題每題都有情境標籤與句型公式，沒有多餘或漏掉的條目', () => {
    const questions = allQuestions();
    assert.equal(questions.length, KEIGO_TOTAL_QUESTIONS);
    assert.equal(KEIGO_COACHING.length, KEIGO_TOTAL_QUESTIONS);
    const ids = questions.map((question) => question.id);
    assert.deepEqual(KEIGO_COACHING.map((entry) => entry.questionId), ids);
    for (const id of ids) {
      assert.ok(keigoCoachingReady(id), `${id} 缺情境標籤或公式`);
    }
  });

  it('情境標籤同時寫出對話對象與溝通目標，英文欄位沒有中文殘留', () => {
    for (const entry of KEIGO_COACHING) {
      const { context, formula } = entry;
      assert.ok(context.partnerZh && context.goalZh, `${entry.questionId} 缺繁中情境`);
      assert.ok(context.partnerEn && context.goalEn, `${entry.questionId} 缺英文情境`);
      assert.equal(hasChineseResidue(context.partnerEn + context.goalEn), false, `${entry.questionId} 英文情境殘留中文`);
      assert.equal(hasChineseResidue(formula.exampleEn + formula.patternEn), false, `${entry.questionId} 英文公式殘留中文`);
      assert.ok(formula.patternZh.startsWith('公式：'), `${entry.questionId} 繁中公式缺少「公式：」前綴`);
    }
  });

  it('公式例句用【】標出關鍵敬語詞彙，切分後不留標記', () => {
    const first = keigoCoaching('keigo-1-1')!;
    const segments = splitFormulaHighlight(first.formula.exampleJa);
    assert.deepEqual(segments.filter((segment) => segment.highlighted).map((segment) => segment.text), ['になります']);
    assert.equal(segments.map((segment) => segment.text).join(''), first.formula.exampleJa.replace(/[【】]/g, ''));

    const intro = keigoCoaching('keigo-3-1')!;
    const highlights = splitFormulaHighlight(intro.formula.exampleJa).filter((segment) => segment.highlighted);
    assert.deepEqual(highlights.map((segment) => segment.text), ['参りました', '申します']);

    for (const entry of KEIGO_COACHING) {
      const joined = splitFormulaHighlight(entry.formula.exampleJa).map((segment) => segment.text).join('');
      assert.equal(/[【】]/.test(joined), false, `${entry.questionId} 切分後仍留【】`);
      assert.equal(splitFormulaHighlight('').length, 0);
    }
  });

  it('例句的 {name} 會換成玩家角色名', () => {
    const intro = keigoCoaching('keigo-3-1')!;
    assert.ok(intro.formula.exampleJa.includes('{name}'));
    assert.equal(resolveKeigoName('{name}と申します。', '昱辰'), '昱辰と申します。');
    assert.equal(resolveKeigoName('海外から参りました。', '昱辰'), '海外から参りました。');
  });

  it('實境動作徽章只掛在端菓子、接茶碗與蓋印貼公告這五題', () => {
    const withAction = KEIGO_COACHING.filter((entry) => entry.action).map((entry) => entry.questionId);
    assert.deepEqual(withAction, ACTION_QUESTION_IDS);
    for (const id of ACTION_QUESTION_IDS) {
      const action = keigoCoaching(id)!.action!;
      assert.ok(action.emoji && action.labelZh && action.labelEn, `${id} 動作徽章資料不完整`);
      assert.equal(hasChineseResidue(action.labelEn), false, `${id} 動作徽章英文殘留中文`);
    }
  });

  it('只有答對或走知識點分支才演動作，選錯停在原地不給獎勵', () => {
    assert.equal(keigoActionCue('keigo-2-1', 'correct')?.emoji, '🍵');
    assert.equal(keigoActionCue('keigo-5-1', 'knowledge')?.emoji, '📜');
    assert.equal(keigoActionCue('keigo-2-1', 'wrong'), null);
    assert.equal(keigoActionCue('keigo-2-1', null), null);
    assert.equal(keigoActionCue('keigo-2-2', 'correct'), null);
    assert.equal(keigoCoaching('keigo-9-9'), null);
  });
});

describe('金澤敬語・選項文案清洗', () => {
  it('11 題的中英選項都不得夾帶括號劇透註解', () => {
    const offenders: string[] = [];
    for (const question of allQuestions()) {
      for (const option of question.options) {
        for (const text of [option.labelZh, option.labelEn]) {
          if (/[（(）)]/.test(text)) offenders.push(`${option.id}: ${text}`);
        }
      }
    }
    assert.deepEqual(offenders, []);
  });

  it('方向反了的錯因改由 NPC 提示框說明，選項只留角色說出口的話', () => {
    const option = allQuestions()
      .flatMap((question) => question.options)
      .find((entry) => entry.id === 'keigo-2-1-c')!;
    assert.equal(option.labelZh, '謝謝我把茶送給您。');
    assert.equal(option.labelEn, 'Thank you for the tea I gave you.');
    assert.ok(option.hintZh?.includes('あげる'), '選錯提示仍要說明「あげる」方向反了');
    assert.ok(option.hintEn?.includes('あげる'));
  });
});

describe('金澤敬語・本單動到的檔案行數', () => {
  it('所有新增或修改的檔案都在 400 行以內', () => {
    const files = [
      'src/data/keigo/coaching.ts',
      'src/data/keigo/types.ts',
      'src/data/keigo/ui.ts',
      'src/data/keigo/friendLook.ts',
      'src/data/keigo/acts/act2.ts',
      'src/data/keigo/acts/act5.ts',
      'src/features/keigo/engine/keigoCoaching.ts',
      'src/components/world/tea-street/KeigoDialogueOverlay.tsx',
      'src/components/world/tea-street/KeigoContextPill.tsx',
      'src/components/world/tea-street/KeigoFormulaCard.tsx',
      'src/components/world/tea-street/KeigoActionBadge.tsx',
      'src/components/world/tea-street/KeigoFriendAvatar.tsx',
      'src/components/world/tea-street/KeigoNoticeBoard.tsx',
      'src/components/world/tea-street/KanazawaTeaStreetSandbox.tsx',
      'src/tests/keigo/keigoCoaching.test.ts',
      'src/tests/keigo/keigoOverlayUi.vitest.ts',
    ];
    const over = files
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('學習輔助的純邏輯留在 features/keigo/engine，不引入 three 或 React', () => {
    const code = readFileSync(join(ROOT, 'src/features/keigo/engine/keigoCoaching.ts'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '');
    assert.equal(/from\s+['"]three['"]|from\s+['"]react['"]|@react-three/.test(code), false);
    assert.equal(/localStorage/.test(code), false);
  });
});
