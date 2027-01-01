import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  LOVE_CASUAL_CHATS,
  LOVE_CASUAL_SITUATIONS,
  loveCasualChatsFor,
} from '@/data/love/casualChats';
import { LOVE_NPC_IDS, type LoveIntimacyLevel } from '@/features/love/types';
import {
  LOVE_CASUAL_RARE_CHANCE,
  LOVE_CASUAL_STREAK_DAYS,
  loveCasualDayDiff,
  loveCasualSituationFor,
  loveCasualTierForLevel,
  pickLoveCasualChat,
} from '@/features/love/selectors/casualChatSelector';
import {
  LOVE_CASUAL_STORAGE_KEY,
  createEmptyLoveCasualHistory,
  normalizeLoveCasualHistory,
  readLoveCasualHistory,
  recordLoveCasualChatSeen,
  writeLoveCasualHistory,
  type LoveCasualStorageLike,
} from '@/features/love/persistence/casualChatStorage';
import {
  createLovePlayerProfile,
  formatLovePlayerName,
  resolveLovePlayerText,
} from '@/features/love/persistence/loveProfileStorage';

const ROOT = join(__dirname, '../../..');
const DAY1 = '2026-05-20';
const DAY2 = '2026-05-21';
const LEVELS: LoveIntimacyLevel[] = [1, 2, 3, 4, 5];

class MemoryStorage implements LoveCasualStorageLike {
  readonly map = new Map<string, string>();
  getItem(key: string): string | null { return this.map.get(key) ?? null; }
  setItem(key: string, value: string): void { this.map.set(key, value); }
  removeItem(key: string): void { this.map.delete(key); }
}

/** 固定序列亂數，讓抽句測試可重現。 */
function seeded(seed = 1): () => number {
  let value = seed;
  return () => {
    value = (value * 1103515245 + 12345) % 2147483648;
    return value / 2147483648;
  };
}

function tierIds(npcId: (typeof LOVE_NPC_IDS)[number], tier: 1 | 2 | 3 | 4): string[] {
  return loveCasualChatsFor(npcId)
    .filter((chat) => chat.kind === 'tier' && chat.tier === tier)
    .map((chat) => chat.id);
}

describe('純閒聊台詞資料完整性', () => {
  it('六位角色各 32 句，全島共 192 句且 ID 不重複', () => {
    assert.equal(LOVE_CASUAL_CHATS.length, 192);
    const ids = new Set(LOVE_CASUAL_CHATS.map((chat) => chat.id));
    assert.equal(ids.size, 192);
    for (const npcId of LOVE_NPC_IDS) {
      assert.equal(loveCasualChatsFor(npcId).length, 32, `${npcId} 不是 32 句`);
    }
  });

  it('每位角色四層各 6 句、7 句情境句、1 句稀有句', () => {
    for (const npcId of LOVE_NPC_IDS) {
      const chats = loveCasualChatsFor(npcId);
      for (const tier of [1, 2, 3, 4] as const) {
        assert.equal(tierIds(npcId, tier).length, 6, `${npcId} 第 ${tier} 層不是 6 句`);
      }
      for (const situation of LOVE_CASUAL_SITUATIONS) {
        const matches = chats.filter((chat) => chat.kind === 'situation' && chat.situation === situation);
        assert.equal(matches.length, 1, `${npcId} 缺少 ${situation} 情境句`);
      }
      assert.equal(chats.filter((chat) => chat.kind === 'rare').length, 1, `${npcId} 稀有句不是 1 句`);
      assert.equal(chats.filter((chat) => chat.kind === 'tier').length, 24);
    }
  });

  it('每句都有日文台詞、中文翻譯與文法小筆記，且同角色不重複', () => {
    for (const chat of LOVE_CASUAL_CHATS) {
      assert.match(chat.lineJa, /[\u3040-\u30ff]/, `${chat.id} 缺少假名`);
      assert.match(chat.lineZh, /[\u3400-\u9fff]/, `${chat.id} 缺少中文`);
      assert.ok(chat.grammarZh.length >= 4, `${chat.id} 文法小筆記太短`);
      assert.ok(chat.grammarZh.length <= 60, `${chat.id} 文法小筆記過長`);
    }
    for (const npcId of LOVE_NPC_IDS) {
      const lines = loveCasualChatsFor(npcId).map((chat) => chat.lineJa);
      assert.equal(new Set(lines).size, lines.length, `${npcId} 有重複台詞`);
    }
  });

  it('{playerName} 佔位符由名片正確替換', () => {
    const withName = LOVE_CASUAL_CHATS.filter((chat) => chat.lineJa.includes('{playerName}'));
    assert.ok(withName.length >= 12, '帶玩家稱呼的台詞太少');
    const profile = createLovePlayerProfile('小春', 'ちゃん');
    for (const chat of withName) {
      const resolved = resolveLovePlayerText(chat.lineJa, profile);
      assert.ok(!resolved.includes('{playerName}'), `${chat.id} 未替換稱呼`);
      assert.ok(resolved.includes(formatLovePlayerName(profile)));
    }
  });

  it('純閒聊顯示與換話題都會透過 loveVoicePlayer 播放 chat.id', () => {
    const source = readFileSync(join(ROOT, 'src/components/world/love/LoveCasualChatPanel.tsx'), 'utf8');
    assert.match(source, /playLoveVoice\(npc\.id, chat\.id, resolveLovePlayerText\(chat\.lineJa, playerProfile\)\)/);
    assert.match(source, /const \[chatSeq, setChatSeq\] = useState\(0\);/);
    assert.match(source, /setChatSeq\(\(seq\) => seq \+ 1\);/);
    assert.match(source, /return \(\) => stopLoveVoice\(\);/);
    assert.match(source, /\[npc\.id, chat, playerProfile, chatSeq\]/);
  });

  it('新增與修改的檔案都維持在 400 行以內', () => {
    const files = [
      'src/data/love/casualChats.ts',
      ...LOVE_NPC_IDS.map((npcId) => `src/data/love/casualChats/${npcId}.ts`),
      'src/features/love/selectors/casualChatSelector.ts',
      'src/features/love/persistence/casualChatStorage.ts',
      'src/components/world/love/LoveCasualChatPanel.tsx',
      'src/components/world/love/LoveDailyChatPanel.tsx',
      'src/components/world/love/LoveNpcDialog.tsx',
      'src/styles/loveCasual.css',
      'src/app/globals.css',
    ];
    for (const file of files) {
      const lines = readFileSync(join(ROOT, file), 'utf8').split('\n').length;
      assert.ok(lines <= 400, `${file} 有 ${lines} 行，超過 400 行上限`);
    }
  });
});

describe('純閒聊抽句引擎', () => {
  it('好感度四層對應：Lv.1→1、Lv.2→2、Lv.3→3、Lv.4～5→4', () => {
    assert.equal(loveCasualTierForLevel(1), 1);
    assert.equal(loveCasualTierForLevel(2), 2);
    assert.equal(loveCasualTierForLevel(3), 3);
    assert.equal(loveCasualTierForLevel(4), 4);
    assert.equal(loveCasualTierForLevel(5), 4);
  });

  it('情境句優先於稀有句與分層輪替', () => {
    for (const npcId of LOVE_NPC_IDS) {
      for (const situation of LOVE_CASUAL_SITUATIONS) {
        // random 固定回 0 會觸發稀有句；情境句仍必須優先。
        const chat = pickLoveCasualChat({ npcId, level: 1, situation }, () => 0);
        assert.ok(chat, `${npcId}/${situation} 沒有抽到台詞`);
        assert.equal(chat?.kind, 'situation');
        assert.equal(chat?.situation, situation);
      }
    }
  });

  it('沒有情境時 5% 機率抽稀有句，其餘落在好感度層級', () => {
    assert.equal(LOVE_CASUAL_RARE_CHANCE, 0.05);
    const rare = pickLoveCasualChat({ npcId: 'haru', level: 1 }, () => 0);
    assert.equal(rare?.kind, 'rare');
    const tierChat = pickLoveCasualChat({ npcId: 'haru', level: 3 }, () => 0.5);
    assert.equal(tierChat?.kind, 'tier');
    assert.equal(tierChat?.tier, 3);
  });

  it('嚴格排除昨日出現句與上一句', () => {
    for (const npcId of LOVE_NPC_IDS) {
      for (const level of LEVELS) {
        const tier = loveCasualTierForLevel(level);
        const ids = tierIds(npcId, tier);
        const remainingId = ids[ids.length - 1];
        const history = {
          lastId: ids[0],
          todayIds: [],
          yesterdayIds: ids.slice(0, ids.length - 1),
          streak: 1,
          lastSeenDate: DAY1,
        };
        const chat = pickLoveCasualChat({ npcId, level, history }, () => 0.5);
        assert.equal(chat?.id, remainingId, `${npcId} Lv.${level} 沒有避開昨日句`);
      }
    }
  });

  it('昨天聊掉五句後，今天一定先講唯一沒講過的那句，並把昨日句搬進排除清單', () => {
    for (const npcId of LOVE_NPC_IDS) {
      for (const level of LEVELS) {
        const tier = loveCasualTierForLevel(level);
        const ids = tierIds(npcId, tier);
        let history = createEmptyLoveCasualHistory(DAY1);
        for (const id of ids.slice(0, 5)) history = recordLoveCasualChatSeen(history, npcId, id, DAY1);
        const chat = pickLoveCasualChat({ npcId, level, history: history.npcs[npcId] }, () => 0.99);
        assert.equal(chat?.id, ids[5], `${npcId} Lv.${level} 跨日輪替不正確`);
        const rolled = recordLoveCasualChatSeen(history, npcId, chat!.id, DAY2);
        assert.deepEqual(
          new Set(rolled.npcs[npcId]?.yesterdayIds),
          new Set(ids.slice(0, 5)),
          `${npcId} Lv.${level} 昨日排除清單不完整`,
        );
      }
    }
  });

  it('同一天連續換話題不會連續抽到同一句', () => {
    for (const npcId of LOVE_NPC_IDS) {
      let history = createEmptyLoveCasualHistory(DAY1);
      const random = seeded(11);
      let previous = '';
      for (let index = 0; index < 30; index += 1) {
        const chat = pickLoveCasualChat({ npcId, level: 4, history: history.npcs[npcId] }, random);
        assert.ok(chat, `${npcId} 第 ${index} 次沒有抽到台詞`);
        assert.notEqual(chat?.id, previous, `${npcId} 連續兩次抽到 ${chat?.id}`);
        previous = chat!.id;
        history = recordLoveCasualChatSeen(history, npcId, chat!.id, DAY1);
      }
    }
  });

  it('同一天第二次進對話，情境句不會連續兩次一模一樣', () => {
    const history = recordLoveCasualChatSeen(
      createEmptyLoveCasualHistory(DAY1), 'kotoha', 'kotoha-casual-night', DAY1,
    );
    const chat = pickLoveCasualChat({
      npcId: 'kotoha',
      level: 2,
      situation: 'night',
      history: history.npcs.kotoha,
    }, () => 0.5);
    assert.ok(chat);
    assert.notEqual(chat?.id, 'kotoha-casual-night');
    assert.equal(chat?.kind, 'tier');
  });
});

describe('純閒聊情境判定', () => {
  it('學習事件最即時，其次是久違回訪、連續登入與時段', () => {
    assert.equal(loveCasualSituationFor({ today: DAY2, hour: 12, hint: 'mistake' }), 'mistake');
    assert.equal(loveCasualSituationFor({ today: DAY2, hour: 12, hint: 'grammar' }), 'grammar');
    assert.equal(
      loveCasualSituationFor({ today: DAY2, hour: 12, history: { lastId: '', todayIds: [], yesterdayIds: [], streak: 1, lastSeenDate: '2026-05-18' } }),
      'revisit',
    );
    assert.equal(
      loveCasualSituationFor({ today: DAY2, hour: 12, history: { lastId: '', todayIds: [], yesterdayIds: [], streak: 2, lastSeenDate: DAY1 } }),
      'streak',
    );
    assert.equal(loveCasualSituationFor({ today: DAY2, hour: 12 }), null);
    assert.equal(loveCasualSituationFor({ today: DAY2, hour: 23 }), 'night');
    assert.equal(loveCasualSituationFor({ today: DAY2, hour: 3 }), 'night');
    assert.equal(loveCasualSituationFor({ today: DAY2, hour: 7 }), 'morning');
  });

  it('連續登入門檻為三天，且日期差以本地日曆計算', () => {
    assert.equal(LOVE_CASUAL_STREAK_DAYS, 3);
    assert.equal(loveCasualDayDiff(DAY1, DAY2), 1);
    assert.equal(loveCasualDayDiff('2026-05-31', '2026-06-01'), 1);
    assert.equal(loveCasualDayDiff(DAY2, DAY1), -1);
    assert.ok(Number.isNaN(loveCasualDayDiff('2026/05/20', DAY1)));
  });
});

describe('純閒聊持久化', () => {
  it('使用獨立 key，且不寫進既有 jli-love-island 存檔', () => {
    assert.equal(LOVE_CASUAL_STORAGE_KEY, 'jli_love_casual_chat_history_v1');
    const storage = new MemoryStorage();
    const history = recordLoveCasualChatSeen(createEmptyLoveCasualHistory(DAY1), 'haru', 'haru-casual-lv1-1', DAY1);
    assert.equal(writeLoveCasualHistory(history, storage), true);
    assert.deepEqual([...storage.map.keys()], [LOVE_CASUAL_STORAGE_KEY]);
  });

  it('跨日把今日句搬到昨日排除清單，隔兩天以上則清空', () => {
    let history = createEmptyLoveCasualHistory(DAY1);
    history = recordLoveCasualChatSeen(history, 'momo', 'momo-casual-lv1-1', DAY1);
    history = recordLoveCasualChatSeen(history, 'momo', 'momo-casual-lv1-2', DAY1);
    history = recordLoveCasualChatSeen(history, 'momo', 'momo-casual-lv1-3', DAY2);
    const momo = history.npcs.momo;
    assert.equal(history.date, DAY2);
    assert.deepEqual(momo?.todayIds, ['momo-casual-lv1-3']);
    assert.deepEqual(momo?.yesterdayIds, ['momo-casual-lv1-2', 'momo-casual-lv1-1']);

    const muchLater = recordLoveCasualChatSeen(history, 'momo', 'momo-casual-lv1-4', '2026-05-25');
    assert.deepEqual(muchLater.npcs.momo?.yesterdayIds, []);
    assert.deepEqual(muchLater.npcs.momo?.todayIds, ['momo-casual-lv1-4']);
  });

  it('連續登入天數：同日不累加、隔天 +1、斷線歸 1', () => {
    let history = createEmptyLoveCasualHistory(DAY1);
    history = recordLoveCasualChatSeen(history, 'ren', 'ren-casual-lv1-1', DAY1);
    history = recordLoveCasualChatSeen(history, 'ren', 'ren-casual-lv1-2', DAY1);
    assert.equal(history.npcs.ren?.streak, 1);
    history = recordLoveCasualChatSeen(history, 'ren', 'ren-casual-lv1-3', DAY2);
    assert.equal(history.npcs.ren?.streak, 2);
    history = recordLoveCasualChatSeen(history, 'ren', 'ren-casual-lv1-4', '2026-05-22');
    assert.equal(history.npcs.ren?.streak, 3);
    history = recordLoveCasualChatSeen(history, 'ren', 'ren-casual-lv1-5', '2026-05-26');
    assert.equal(history.npcs.ren?.streak, 1);
  });

  it('壞資料與未知角色一律回退安全預設值', () => {
    const fallback = normalizeLoveCasualHistory(null, DAY2);
    assert.deepEqual(fallback, { version: 1, date: DAY2, npcs: {} });

    const sanitized = normalizeLoveCasualHistory({
      version: 1,
      date: 'not-a-date',
      npcs: {
        haru: { lastId: 'haru-casual-lv1-1', todayIds: ['haru-casual-lv1-1', 7], yesterdayIds: 'oops', streak: -3, lastSeenDate: '20/05/2026' },
        ghost: { lastId: 'ghost-casual-1', todayIds: [], yesterdayIds: [], streak: 1, lastSeenDate: DAY1 },
      },
    }, DAY2);
    assert.equal(sanitized.date, DAY2);
    assert.deepEqual(sanitized.npcs.haru, {
      lastId: 'haru-casual-lv1-1',
      todayIds: ['haru-casual-lv1-1'],
      yesterdayIds: [],
      streak: 0,
      lastSeenDate: '',
    });
    assert.equal('ghost' in sanitized.npcs, false);
  });

  it('讀寫往返一致，壞 JSON 與無儲存體都回安全值', () => {
    const storage = new MemoryStorage();
    const empty = readLoveCasualHistory(storage, DAY1);
    assert.deepEqual(empty, createEmptyLoveCasualHistory(DAY1));

    const history = recordLoveCasualChatSeen(empty, 'shion', 'shion-casual-lv2-1', DAY1);
    writeLoveCasualHistory(history, storage);
    assert.deepEqual(readLoveCasualHistory(storage, DAY1), history);

    storage.setItem(LOVE_CASUAL_STORAGE_KEY, '{broken json');
    assert.deepEqual(readLoveCasualHistory(storage, DAY1), createEmptyLoveCasualHistory(DAY1));
    assert.equal(writeLoveCasualHistory(history, null), false);
    assert.deepEqual(readLoveCasualHistory(null, DAY1), createEmptyLoveCasualHistory(DAY1));
  });

  it('對話框不露出內部機制小字：好感度分層與不消耗次數提示都不顯示', () => {
    const panel = readFileSync(
      join(__dirname, '../../../src/components/world/love/LoveCasualChatPanel.tsx'),
      'utf8',
    );
    assert.doesNotMatch(panel, /好感度第|純閒聊不消耗|love-casual-hint/);
  });
});
