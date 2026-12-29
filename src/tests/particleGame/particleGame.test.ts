import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  PARTICLE_GAME_GROUPS,
  PARTICLE_GAME_QUESTIONS,
  PARTICLE_WHALE_QUESTION_ID,
  getParticleQuestionById,
  type ParticleGameQuestion,
} from '@/data/particleGameQuestions';
import { getGrammarById } from '@/data/grammarRegistry';
import { buildParticleRound } from '@/features/particleGame/engine/roundBuilder';
import {
  isParticleChoiceAccepted,
  recordParticleCorrectAnswer,
  resolveParticleGrammarId,
  scoreParticleAnswer,
} from '@/features/particleGame/engine/scoring';
import {
  buildParticleGrammarHighlights,
  summarizeParticleRound,
} from '@/features/particleGame/engine/roundResult';
import {
  PARTICLE_SCENE_EXPLANATIONS,
  PARTICLE_SCENE_LABELS,
} from '@/components/islands/particle-game/ParticleGameScenes';

/** mulberry32：可重現的亂數來源。 */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function question(id: string): ParticleGameQuestion {
  const found = getParticleQuestionById(id);
  assert.ok(found, `題庫應有 ${id}`);
  return found;
}

describe('助詞小遊戲抽題（buildParticleRound）', () => {
  it('一輪 8 題，四組各 2 題', () => {
    const round = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random: seededRandom(7) });
    assert.equal(round.length, 8);
    for (const group of PARTICLE_GAME_GROUPS) {
      assert.equal(round.filter((item) => item.group === group).length, 2, `${group} 應抽 2 題`);
    }
  });

  it('鯨魚擱淺題（q4）必出', () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      const round = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random: seededRandom(seed) });
      assert.ok(
        round.some((item) => item.id === PARTICLE_WHALE_QUESTION_ID),
        `seed ${seed} 的回合應包含 ${PARTICLE_WHALE_QUESTION_ID}`,
      );
    }
  });

  it('同一輪不重複抽題', () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      const round = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random: seededRandom(seed) });
      assert.equal(new Set(round.map((item) => item.id)).size, 8, `seed ${seed} 不應重複`);
    }
  });

  it('同一 seed 抽題順序可重現，不同 seed 會換題', () => {
    const first = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random: seededRandom(42) });
    const second = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random: seededRandom(42) });
    assert.deepEqual(first.map((item) => item.id), second.map((item) => item.id));

    const rounds = new Set<string>();
    for (let seed = 1; seed <= 6; seed += 1) {
      const round = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random: seededRandom(seed) });
      rounds.add(round.map((item) => item.id).sort().join(','));
    }
    assert.ok(rounds.size > 1, '不同 seed 應抽出不同組合');
  });

  it('題庫缺少鯨魚題時直接拋錯', () => {
    const withoutWhale = PARTICLE_GAME_QUESTIONS.filter((item) => item.id !== PARTICLE_WHALE_QUESTION_ID);
    assert.throws(() => buildParticleRound(withoutWhale, { random: seededRandom(1) }));
  });
});

describe('助詞小遊戲計分（scoring）', () => {
  it('第一次答對 10 分／10 金幣，第二次答對 5 分／5 金幣', () => {
    assert.deepEqual(scoreParticleAnswer(1), { score: 10, coins: 10 });
    assert.deepEqual(scoreParticleAnswer(2), { score: 5, coins: 5 });
  });

  it('答對 は 點亮 particle-1，選錯的 が 不點亮', () => {
    const q1 = question('q1');
    const record = recordParticleCorrectAnswer(q1, 'は', 1);
    assert.equal(record.grammarId, 'particle-1');
    assert.equal(record.score, 10);
    assert.equal(record.coins, 10);
    assert.equal(record.sceneId, 'q1-ok');
    assert.equal(resolveParticleGrammarId(q1, 'が'), null);
  });

  it('第二次答對只給 5 分／5 金幣，但文法照樣點亮', () => {
    const q3 = question('q3');
    const record = recordParticleCorrectAnswer(q3, 'は', 2);
    assert.equal(record.score, 5);
    assert.equal(record.coins, 5);
    assert.equal(record.grammarId, 'particle-1');
  });

  it('を 沒有既有條目：答對只給分數與金幣', () => {
    const q10 = question('q10');
    const record = recordParticleCorrectAnswer(q10, 'を', 1);
    assert.equal(record.grammarId, null);
    assert.equal(record.score, 10);
  });

  it('第 11 題 へ／に 都算答對，兩者都點亮 particle-3', () => {
    const q11 = question('q11');
    assert.ok(isParticleChoiceAccepted(q11, 'へ'));
    assert.ok(isParticleChoiceAccepted(q11, 'に'));
    for (const choice of ['へ', 'に'] as const) {
      const record = recordParticleCorrectAnswer(q11, choice, 1);
      assert.equal(record.score, 10);
      assert.equal(record.grammarId, 'particle-3');
    }
    assert.equal(recordParticleCorrectAnswer(q11, 'へ', 1).sceneId, 'q11-he');
    assert.equal(recordParticleCorrectAnswer(q11, 'に', 1).sceneId, 'q11-ni');
  });

  it('選錯的助詞不會被當成答對', () => {
    for (const item of PARTICLE_GAME_QUESTIONS) {
      for (const choice of item.choices) {
        if (item.acceptedChoices.includes(choice)) continue;
        assert.equal(resolveParticleGrammarId(item, choice), null, `${item.id} 的 ${choice} 不應點亮文法`);
      }
    }
  });
});

describe('助詞小遊戲結算（roundResult）', () => {
  it('統整答對數、總分、金幣與點亮文法（去重）', () => {
    const records = [
      recordParticleCorrectAnswer(question('q1'), 'は', 1),
      recordParticleCorrectAnswer(question('q3'), 'は', 1),
      recordParticleCorrectAnswer(question('q8'), 'が', 2),
    ];
    const summary = summarizeParticleRound(records, 8);
    assert.equal(summary.correctCount, 3);
    assert.equal(summary.firstTryCorrectCount, 2);
    assert.equal(summary.totalScore, 25);
    assert.equal(summary.coins, 25);
    assert.deepEqual(summary.grammarIds.sort(), ['particle-1', 'particle-2']);
    assert.equal(summary.perfect, false);
  });

  it('8 題全第一次答對才算 perfect', () => {
    const round = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random: seededRandom(3) });
    const perfect = summarizeParticleRound(
      round.map((item) => recordParticleCorrectAnswer(item, item.answer, 1)),
      8,
    );
    assert.equal(perfect.perfect, true);
    assert.equal(perfect.totalScore, 80);
    assert.equal(perfect.coins, 80);

    const withRetry = summarizeParticleRound(
      round.map((item) => recordParticleCorrectAnswer(item, item.answer, item.id === 'q1' ? 2 : 1)),
      8,
    );
    assert.equal(withRetry.perfect, false);
    assert.equal(withRetry.totalScore, 75);
  });

  it('點亮文法比照卡啦 OK 區分新點亮／已點亮', () => {
    const lookup = (id: string) => {
      const grammar = getGrammarById(id);
      return grammar ? { pattern: grammar.pattern, islandId: grammar.islandId, islandName: '助詞航道島' } : undefined;
    };
    const highlights = buildParticleGrammarHighlights(['particle-1', 'particle-2', 'missing'], ['particle-1'], lookup);
    assert.deepEqual(highlights.map((item) => [item.id, item.newlyLit]), [
      ['particle-1', false],
      ['particle-2', true],
    ]);
  });
});

describe('助詞小遊戲題庫完整性', () => {
  it('共 12 題，四組題數符合定版題庫', () => {
    assert.equal(PARTICLE_GAME_QUESTIONS.length, 12);
    const counts = Object.fromEntries(
      PARTICLE_GAME_GROUPS.map((group) => [group, PARTICLE_GAME_QUESTIONS.filter((item) => item.group === group).length]),
    );
    // 站長定版題庫：に／で 4 題（含必出的鯨魚題），其餘組 3／3／2 題。
    assert.deepEqual(counts, { 'wa-ga': 3, 'ni-de': 4, 'wo-ga': 3, 'he-ni': 2 });
    for (const group of PARTICLE_GAME_GROUPS) {
      assert.ok(counts[group] >= 2, `${group} 至少要有 2 題可供抽題`);
    }
  });

  it('每題都有兩個選項、一個挖空以上，正解在選項內', () => {
    for (const item of PARTICLE_GAME_QUESTIONS) {
      assert.equal(item.choices.length, 2, `${item.id} 應有 2 個選項`);
      assert.ok(item.japanese.includes('＿'), `${item.id} 應有挖空`);
      assert.ok(item.acceptedChoices.length >= 1);
      for (const accepted of item.acceptedChoices) {
        assert.ok(item.choices.includes(accepted), `${item.id} 的正解 ${accepted} 應在選項內`);
      }
      assert.ok(item.acceptedChoices.includes(item.answer), `${item.id} 的公布答案應為可接受答案`);
      assert.equal(new Set(item.choices).size, 2);
    }
  });

  it('grammarId 必須存在於 grammarRegistry 且屬於助詞島', () => {
    for (const item of PARTICLE_GAME_QUESTIONS) {
      for (const grammarId of Object.values(item.grammarByChoice)) {
        if (!grammarId) continue;
        const grammar = getGrammarById(grammarId);
        assert.ok(grammar, `${item.id} 的 ${grammarId} 應存在`);
        assert.equal(grammar?.islandId, 'particle-island', `${grammarId} 應屬於助詞島`);
      }
    }
  });

  it('場景 id 都存在於美術模組，答對／選錯場景都有文案', () => {
    for (const item of PARTICLE_GAME_QUESTIONS) {
      const sceneIds = [
        item.idleSceneId,
        ...Object.values(item.correctSceneIds),
        ...(item.wrongSceneId ? [item.wrongSceneId] : []),
      ];
      for (const sceneId of sceneIds) {
        assert.ok(sceneId && sceneId in PARTICLE_SCENE_LABELS, `${item.id} 的 ${sceneId} 應存在`);
        if (sceneId === item.idleSceneId) {
          assert.equal(PARTICLE_SCENE_EXPLANATIONS[sceneId], undefined, `${sceneId} 待選圖不應有文案`);
        } else {
          assert.ok(PARTICLE_SCENE_EXPLANATIONS[sceneId], `${sceneId} 應有模組文案`);
        }
      }
    }
  });

  it('只有第 11 題兩個選項都算對，且它沒有選錯場景', () => {
    for (const item of PARTICLE_GAME_QUESTIONS) {
      if (item.id === 'q11') {
        assert.equal(item.acceptedChoices.length, 2);
        assert.equal(item.wrongSceneId, null);
        assert.ok(item.correctSceneIds['へ'] && item.correctSceneIds['に']);
        continue;
      }
      assert.equal(item.acceptedChoices.length, 1, `${item.id} 應只有一個正解`);
      assert.ok(item.wrongSceneId, `${item.id} 應有選錯場景`);
    }
  });

  it('第 2 題有兩個挖空、兩格同答 が', () => {
    const q2 = question('q2');
    assert.equal(q2.japanese.split('＿').length - 1, 2);
    assert.deepEqual(q2.acceptedChoices, ['が']);
  });

  it('鯨魚題是 q4 且屬 に／で 組', () => {
    const whale = question(PARTICLE_WHALE_QUESTION_ID);
    assert.equal(whale.group, 'ni-de');
    assert.deepEqual(whale.acceptedChoices, ['で']);
  });
});

describe('助詞小遊戲再來一輪（不重複）', () => {
  const roundIds = (round: readonly { id: string }[]) => round.map((item) => item.id);

  it('連續兩輪至少換掉 2 題，且出題順序不同', () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const random = seededRandom(seed);
      const first = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random });
      const second = buildParticleRound(PARTICLE_GAME_QUESTIONS, {
        random,
        previousQuestionIds: roundIds(first),
      });

      const firstIds = new Set(roundIds(first));
      const replaced = roundIds(second).filter((id) => !firstIds.has(id));
      assert.ok(replaced.length >= 2, `seed ${seed} 只換掉 ${replaced.length} 題`);
      assert.notDeepEqual(roundIds(second), roundIds(first), `seed ${seed} 的出題順序不應相同`);
      assert.equal(second.length, 8);
      assert.equal(new Set(roundIds(second)).size, 8);
      assert.ok(second.some((item) => item.id === PARTICLE_WHALE_QUESTION_ID));

      const counts = Object.fromEntries(
        PARTICLE_GAME_GROUPS.map((group) => [group, second.filter((item) => item.group === group).length]),
      );
      assert.deepEqual(counts, { 'wa-ga': 2, 'ni-de': 2, 'wo-ga': 2, 'he-ni': 2 });
    }
  });

  it('一路再玩 5 輪，每一輪都與前一輪不同', () => {
    const random = seededRandom(2026);
    let previous = roundIds(buildParticleRound(PARTICLE_GAME_QUESTIONS, { random }));
    for (let roundIndex = 2; roundIndex <= 6; roundIndex += 1) {
      const next = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random, previousQuestionIds: previous });
      const previousSet = new Set(previous);
      const replaced = roundIds(next).filter((id) => !previousSet.has(id));
      assert.ok(replaced.length >= 2, `第 ${roundIndex} 輪只換掉 ${replaced.length} 題`);
      assert.notDeepEqual(roundIds(next), previous, `第 ${roundIndex} 輪的出題順序不應相同`);
      previous = roundIds(next);
    }
  });

  it('每題選項順序都會打亂，內容與題庫一致', () => {
    let reshuffled = 0;
    for (let seed = 1; seed <= 30; seed += 1) {
      const round = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random: seededRandom(seed) });
      for (const item of round) {
        assert.deepEqual([...item.displayChoices].sort(), [...item.choices].sort(), `${item.id} 選項內容不應改變`);
        assert.equal(item.displayChoices.length, item.choices.length);
        if (item.displayChoices.some((choice, index) => choice !== item.choices[index])) reshuffled += 1;
      }
    }
    assert.ok(reshuffled > 0, '至少要有一題的選項順序被洗牌');
  });

  it('同一個 seed 的選項順序可重現，換 seed 會換排列', () => {
    const first = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random: seededRandom(17) });
    const same = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random: seededRandom(17) });
    assert.deepEqual(
      first.map((item) => item.displayChoices),
      same.map((item) => item.displayChoices),
    );

    const other = buildParticleRound(PARTICLE_GAME_QUESTIONS, { random: seededRandom(18) });
    assert.notDeepEqual(
      first.map((item) => `${item.id}:${item.displayChoices.join('')}`),
      other.map((item) => `${item.id}:${item.displayChoices.join('')}`),
    );
  });
});
