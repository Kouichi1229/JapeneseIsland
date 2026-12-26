import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LOVE_FIRST_MEETINGS,
  loveFirstMeetingFor,
} from '@/data/love/firstMeetings';
import { buildLoveVoiceManifest } from '@/data/love/voiceLines';
import {
  LOVE_STORAGE_KEY,
  createDefaultLoveState,
  normalizeLoveState,
  readLoveState,
  writeLoveState,
  type LoveStorageLike,
} from '@/features/love/persistence/loveStorage';
import {
  hasLoveMetCharacter,
  withLoveAffection,
  withLoveFirstMet,
} from '@/features/love/selectors/loveProgress';
import { LOVE_FIRST_MEETING_BONUS, LOVE_NPC_IDS } from '@/features/love/types';

const TODAY = '2026-05-20';
const EMOTIONS = new Set(['normal', 'blush', 'surprise']);

class MemoryStorage implements LoveStorageLike {
  readonly map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }
}

describe('初次見面自我介紹資料', () => {
  it('六位角色各有 4 句台詞，表情與中英翻譯齊全', () => {
    for (const npcId of LOVE_NPC_IDS) {
      const lines = loveFirstMeetingFor(npcId);
      assert.equal(lines.length, 4, `${npcId} 初次見面不是 4 句`);
      assert.equal(LOVE_FIRST_MEETINGS[npcId].length, 4);
      const ids = new Set(lines.map((line) => line.id));
      assert.equal(ids.size, 4, `${npcId} 初次見面 lineId 重複`);
      for (const line of lines) {
        assert.ok(EMOTIONS.has(line.emotion), `${npcId}/${line.id} 表情不合法`);
        assert.ok(line.ja.length > 0, `${npcId}/${line.id} 缺少日文`);
        assert.ok(line.zh.length > 0, `${npcId}/${line.id} 缺少中文翻譯`);
        assert.ok(line.en.length > 0, `${npcId}/${line.id} 缺少英文翻譯`);
      }
    }
  });

  it('每句初次見面台詞都註冊進語音清單', () => {
    const manifest = buildLoveVoiceManifest();
    for (const npcId of LOVE_NPC_IDS) {
      for (const line of loveFirstMeetingFor(npcId)) {
        const entry = manifest.find((item) => item.npcId === npcId && item.lineId === line.id);
        assert.ok(entry, `${npcId}/${line.id} 不在語音清單`);
        assert.ok(!entry.text.includes('{playerName}'), `${npcId}/${line.id} 仍有佔位符`);
      }
    }
  });
});

describe('初次見面狀態與好感度', () => {
  it('預設存檔中六位角色都尚未見面', () => {
    const state = createDefaultLoveState(TODAY);
    for (const npcId of LOVE_NPC_IDS) {
      assert.equal(state.metCharacters[npcId], false);
      assert.equal(hasLoveMetCharacter(state, npcId), false);
    }
  });

  it('首次完成自我介紹會標記 metCharacters 並加初識好感度', () => {
    const state = createDefaultLoveState(TODAY);
    const met = withLoveFirstMet(state, 'kotoha');
    assert.equal(hasLoveMetCharacter(met, 'kotoha'), true);
    assert.equal(met.npcs.kotoha.affection, LOVE_FIRST_MEETING_BONUS);
    assert.equal(met.npcs.kotoha.level, 1);
    // 其他角色與原有欄位不受影響。
    assert.equal(hasLoveMetCharacter(met, 'haru'), false);
    assert.equal(met.npcs.haru.affection, 0);
    assert.equal(met.date, state.date);
  });

  it('已見過面的角色不會重複加分，且不影響親密度換算', () => {
    let state = withLoveAffection(createDefaultLoveState(TODAY), 'haru', 120);
    state = withLoveFirstMet(state, 'haru');
    assert.equal(state.npcs.haru.affection, 120 + LOVE_FIRST_MEETING_BONUS);
    assert.equal(state.npcs.haru.level, 2);
    const again = withLoveFirstMet(state, 'haru');
    assert.equal(again, state);
    assert.equal(again.npcs.haru.affection, 130);
  });

  it('初識加分不會超過好感度上限 500', () => {
    const nearMax = withLoveAffection(createDefaultLoveState(TODAY), 'reina', 495);
    const met = withLoveFirstMet(nearMax, 'reina');
    assert.equal(met.npcs.reina.affection, 500);
    assert.equal(met.npcs.reina.level, 5);
    assert.equal(hasLoveMetCharacter(met, 'reina'), true);
  });
});

describe('舊版存檔沒有 metCharacters 的向下相容', () => {
  it('正規化舊存檔時補上全 false，並保留好感度、送禮與收藏', () => {
    const legacy = normalizeLoveState({
      version: 1,
      date: TODAY,
      npcs: {
        haru: { affection: 42, giftedSouvenirIds: ['souvenir:uji-gyokuro'], talksUsedToday: 2 },
        kotoha: { affection: 10 },
      },
      collectedBottleIds: ['bottle-1'],
      omikuji: null,
    }, TODAY);

    assert.equal(legacy.npcs.haru.affection, 42);
    assert.equal(legacy.npcs.haru.level, 1);
    assert.equal(legacy.npcs.haru.talksUsedToday, 2);
    assert.deepEqual(legacy.npcs.haru.giftedSouvenirIds, ['souvenir:uji-gyokuro']);
    assert.deepEqual(legacy.collectedBottleIds, ['bottle-1']);
    for (const npcId of LOVE_NPC_IDS) {
      assert.equal(legacy.metCharacters[npcId], false, `${npcId} 應補 false`);
    }
  });

  it('只接受已知角色的 true，其餘一律視為未見面', () => {
    const normalized = normalizeLoveState({
      version: 1,
      date: TODAY,
      metCharacters: { haru: true, momo: 'true', ghost: true, ren: 1 },
    }, TODAY);
    assert.equal(normalized.metCharacters.haru, true);
    assert.equal(normalized.metCharacters.momo, false);
    assert.equal(normalized.metCharacters.ren, false);
    assert.equal('ghost' in normalized.metCharacters, false);
  });

  it('讀寫一輪後 metCharacters 仍正確保存', () => {
    const storage = new MemoryStorage();
    const met = withLoveFirstMet(createDefaultLoveState(TODAY), 'shion');
    assert.equal(writeLoveState(met, storage, TODAY), true);
    const raw = storage.map.get(LOVE_STORAGE_KEY);
    assert.ok(raw && raw.includes('"metCharacters"'));
    const loaded = readLoveState(storage, TODAY);
    assert.equal(loaded.metCharacters.shion, true);
    assert.equal(loaded.metCharacters.haru, false);
    assert.equal(loaded.npcs.shion.affection, LOVE_FIRST_MEETING_BONUS);
  });
});
