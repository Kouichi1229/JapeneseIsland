import { describe, expect, it } from 'vitest';
import {
  applyAdminUnlock,
  isAdminUnlocked,
  lockAdminState,
  matchesAdminCode,
  matchesPreviewQuery,
  readAdminUnlock,
  resolveAdminUnlock,
  type VocabRpgStorageLike,
} from '../../utils/vocabRpg/adminLock';
import { VOCAB_RPG_ADMIN_KEY, VOCAB_RPG_ADMIN_SAVE_CODE, VOCAB_RPG_PREVIEW_CODE } from '../../utils/vocabRpg/constants';

function memoryStorage(initial: Record<string, string> = {}): VocabRpgStorageLike & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => { data[key] = value; },
    removeItem: (key) => { delete data[key]; },
  };
}

describe('站長預覽鎖（預設完全封鎖）', () => {
  it('沒有任何憑證時維持上鎖', () => {
    expect(isAdminUnlocked(null)).toBe(false);
    expect(isAdminUnlocked('1')).toBe(false);
    expect(isAdminUnlocked('TRUE')).toBe(false);
    expect(resolveAdminUnlock({}).unlocked).toBe(false);
  });

  it('只有 localStorage 為 "true" 才算解鎖', () => {
    expect(isAdminUnlocked('true')).toBe(true);
    expect(resolveAdminUnlock({ stored: 'true' }).unlocked).toBe(true);
  });

  it('網址 ?rpg_preview=KOUICHI2026 可解鎖', () => {
    expect(matchesPreviewQuery(`?rpg_preview=${VOCAB_RPG_PREVIEW_CODE}`)).toBe(true);
    expect(matchesPreviewQuery(`lang=en&rpg_preview=${VOCAB_RPG_PREVIEW_CODE}`)).toBe(true);
    expect(matchesPreviewQuery('?rpg_preview=WRONG')).toBe(false);
    expect(matchesPreviewQuery('?lang=en')).toBe(false);
    expect(matchesPreviewQuery('')).toBe(false);
    expect(matchesPreviewQuery(null)).toBe(false);
  });

  it('通行碼 JLI-ADMIN-RPG 可解鎖（忽略大小寫與空白）', () => {
    expect(matchesAdminCode(VOCAB_RPG_ADMIN_SAVE_CODE)).toBe(true);
    expect(matchesAdminCode('  jli-admin-rpg ')).toBe(true);
    expect(matchesAdminCode('JLI1-ABCDE')).toBe(false);
    expect(matchesAdminCode(null)).toBe(false);
    const result = resolveAdminUnlock({ code: VOCAB_RPG_ADMIN_SAVE_CODE });
    expect(result).toEqual({ unlocked: true, unlockedByQuery: false, unlockedByCode: true });
  });

  it('解鎖後寫入 jli_vocab_rpg_admin_unlocked = "true"，重新上鎖會移除', () => {
    const storage = memoryStorage();
    const result = resolveAdminUnlock({ search: `?rpg_preview=${VOCAB_RPG_PREVIEW_CODE}` });
    expect(applyAdminUnlock(result, storage)).toBe(true);
    expect(storage.data[VOCAB_RPG_ADMIN_KEY]).toBe('true');
    expect(readAdminUnlock(storage)).toBe(true);

    expect(lockAdminState(storage)).toBe(true);
    expect(storage.data[VOCAB_RPG_ADMIN_KEY]).toBeUndefined();
    expect(readAdminUnlock(storage)).toBe(false);
  });

  it('未解鎖時不會寫入任何 storage 鍵', () => {
    const storage = memoryStorage();
    expect(applyAdminUnlock(resolveAdminUnlock({ search: '?rpg_preview=NOPE' }), storage)).toBe(false);
    expect(storage.data).toEqual({});
  });

  it('沒有 storage 時解鎖流程不會拋出例外', () => {
    const result = resolveAdminUnlock({ code: VOCAB_RPG_ADMIN_SAVE_CODE });
    expect(applyAdminUnlock(result, null)).toBe(false);
    expect(lockAdminState(null)).toBe(false);
    expect(readAdminUnlock(null)).toBe(false);
  });

  it('解鎖鍵與遊戲存檔鍵彼此獨立', () => {
    expect(VOCAB_RPG_ADMIN_KEY).not.toBe('jli_vocab_rpg_v1');
    expect(VOCAB_RPG_ADMIN_KEY).toBe('jli_vocab_rpg_admin_unlocked');
  });
});
