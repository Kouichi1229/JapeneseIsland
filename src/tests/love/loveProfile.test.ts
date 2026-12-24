import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  LOVE_PROFILE_STORAGE_KEY,
  clearLovePlayerProfile,
  createLovePlayerProfile,
  formatLovePlayerName,
  normalizeLovePlayerProfile,
  readLovePlayerProfile,
  resolveLovePlayerText,
  writeLovePlayerProfile,
  type LoveProfileStorageLike,
} from '@/features/love/persistence/loveProfileStorage';
import { LOVE_FBX_CHARACTERS } from '@/data/love/fbxActions';
import { LOVE_VOICE_CREDITS, LOVE_VOICE_PROFILES } from '@/data/love/voiceCredits';
import { LOVE_SCENARIOS } from '@/data/love/dialogues';
import { LOVE_NPC_IDS } from '@/features/love/types';

class MemoryStorage implements LoveProfileStorageLike {
  readonly map = new Map<string, string>();
  failWrites = false;

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    if (this.failWrites) throw new Error('quota exceeded');
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }
}

describe('戀愛心動島主人翁名片', () => {
  it('名字＋後綴會組成對話稱呼，並替換 {playerName}', () => {
    const profile = createLovePlayerProfile('コウイチ', 'くん');
    assert.equal(formatLovePlayerName(profile), 'コウイチくん');
    assert.equal(resolveLovePlayerText('{playerName}、ようこそ！', profile), 'コウイチくん、ようこそ！');
    assert.equal(resolveLovePlayerText('{playerName}、{playerName}！', profile), 'コウイチくん、コウイチくん！');
  });

  it('沒有名片時使用安全預設稱呼', () => {
    assert.equal(formatLovePlayerName(null), '旅人さん');
  });

  it('讀寫使用獨立的 love_island_player_profile 鍵，且壞資料回退 null', () => {
    const storage = new MemoryStorage();
    const profile = createLovePlayerProfile('  小春  ', 'ちゃん');
    assert.equal(writeLovePlayerProfile(profile, storage), true);
    assert.ok(storage.getItem(LOVE_PROFILE_STORAGE_KEY));
    assert.equal(readLovePlayerProfile(storage)?.name, '小春');
    assert.equal(readLovePlayerProfile(storage)?.suffix, 'ちゃん');

    storage.setItem(LOVE_PROFILE_STORAGE_KEY, '{broken json');
    assert.equal(readLovePlayerProfile(storage), null);
    storage.setItem(LOVE_PROFILE_STORAGE_KEY, JSON.stringify({ name: '   ', suffix: 'さん' }));
    assert.equal(readLovePlayerProfile(storage), null);

    clearLovePlayerProfile(storage);
    assert.equal(readLovePlayerProfile(storage), null);
  });

  it('非法後綴會回退為 さん，名字超過 16 字會截斷', () => {
    const normalized = normalizeLovePlayerProfile({ name: 'あ'.repeat(30), suffix: '殿' });
    assert.equal(normalized?.suffix, 'さん');
    assert.equal(normalized?.name.length, 16);
  });
});

describe('戀愛島 FBX 動作清單與 VOICEVOX 設定', () => {
  it('五位 FBX 角色都有基礎模型與揮手動作，且檔案實際存在', () => {
    const modelDir = path.resolve(process.cwd(), 'public/models/love');
    for (const npcId of ['haru', 'momo', 'ren', 'shion', 'reina'] as const) {
      const spec = LOVE_FBX_CHARACTERS[npcId];
      assert.ok(spec, `${npcId} 應有 FBX 清單`);
      assert.ok(fs.existsSync(path.join(modelDir, spec.baseFile)), `${spec.baseFile} 應存在`);
      assert.ok(spec.actions.some((action) => action.kind === 'wave'), `${npcId} 應有揮手動作`);
      for (const action of spec.actions) {
        assert.ok(fs.existsSync(path.join(modelDir, action.file)), `${action.file} 應存在`);
      }
    }
    assert.equal(LOVE_FBX_CHARACTERS.kotoha, undefined);
  });

  it('六位角色都有 VOICEVOX pitch / rate，Credit 清單完整', () => {
    for (const npcId of LOVE_NPC_IDS) {
      const voice = LOVE_VOICE_PROFILES[npcId];
      assert.ok(voice.credit.startsWith('VOICEVOX:'));
      assert.ok(voice.pitch > 0.5 && voice.pitch < 1.5);
      assert.ok(voice.rate > 0.5 && voice.rate < 1.5);
    }
    assert.deepEqual([...LOVE_VOICE_CREDITS], [
      'VOICEVOX:雨晴はう',
      'VOICEVOX:玄野武宏',
      'VOICEVOX:冥鳴ひまり',
      'VOICEVOX:剣崎雌雄',
      'VOICEVOX:東北きりたん',
      'VOICEVOX:離途',
    ]);
  });

  it('每個戀愛情境都至少有一句 {playerName} 台詞', () => {
    for (const scenario of LOVE_SCENARIOS) {
      assert.ok(
        scenario.situationJa.kanji.includes('{playerName}'),
        `${scenario.id} 情境應包含 {playerName}`,
      );
    }
  });
});
