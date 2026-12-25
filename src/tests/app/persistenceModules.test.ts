import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BGM_ENABLED_STORAGE_KEY,
  BGM_VOLUME_STORAGE_KEY,
  SFX_ENABLED_STORAGE_KEY,
  readBgmEnabled,
  readBgmVolume,
  readSfxEnabled,
  writeBgmEnabled,
  writeBgmVolume,
  writeSfxEnabled,
} from "@/features/audio/persistence/audioPreferencesStorage";
import {
  SITE_THEME_STORAGE_KEY,
  normalizeSiteTheme,
  readSiteTheme,
  writeSiteTheme,
} from "@/features/theme/persistence/siteThemeStorage";
import {
  KANA_WRITING_STORAGE_KEY,
  addKanaWritingDone,
  readKanaWritingDone,
} from "@/features/writing/persistence/kanaWritingStorage";
import {
  STAGE_THEME_STORAGE_KEY,
  readStageTheme,
  writeStageTheme,
} from "@/features/wardrobe/persistence/stageThemeStorage";

class MemoryStorage {
  private readonly map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  raw(key: string): string | null {
    return this.map.get(key) ?? null;
  }
}

describe("全站主題 jli-site-theme", () => {
  it("沿用既有 key，未知值回退奶茶米", () => {
    assert.equal(SITE_THEME_STORAGE_KEY, "jli-site-theme");
    const storage = new MemoryStorage();
    assert.equal(readSiteTheme(storage), "milk-tea");
    storage.setItem(SITE_THEME_STORAGE_KEY, "night-sea");
    assert.equal(readSiteTheme(storage), "night-sea");
    storage.setItem(SITE_THEME_STORAGE_KEY, "rainbow");
    assert.equal(readSiteTheme(storage), "milk-tea");
    assert.equal(normalizeSiteTheme(undefined), "milk-tea");
  });

  it("寫入後可原樣讀回", () => {
    const storage = new MemoryStorage();
    writeSiteTheme("night-sea", storage);
    assert.equal(storage.raw(SITE_THEME_STORAGE_KEY), "night-sea");
  });
});

describe("音訊偏好 jli-bgm-on／jli-sfx-on／jli-bgm-volume-v2", () => {
  it("key 與舊格式（1／0）保持不變", () => {
    assert.equal(BGM_ENABLED_STORAGE_KEY, "jli-bgm-on");
    assert.equal(SFX_ENABLED_STORAGE_KEY, "jli-sfx-on");
    assert.equal(BGM_VOLUME_STORAGE_KEY, "jli-bgm-volume-v2");

    const storage = new MemoryStorage();
    storage.setItem(BGM_ENABLED_STORAGE_KEY, "0");
    storage.setItem(SFX_ENABLED_STORAGE_KEY, "1");
    storage.setItem(BGM_VOLUME_STORAGE_KEY, "0.45");
    assert.equal(readBgmEnabled(true, storage), false);
    assert.equal(readSfxEnabled(false, storage), true);
    assert.equal(readBgmVolume(0.3, storage), 0.45);
  });

  it("沒有紀錄或壞值時回退呼叫端預設值", () => {
    const storage = new MemoryStorage();
    assert.equal(readBgmEnabled(true, storage), true);
    storage.setItem(BGM_VOLUME_STORAGE_KEY, "loud");
    assert.equal(readBgmVolume(0.3, storage), 0.3);
    storage.setItem(BGM_VOLUME_STORAGE_KEY, "2");
    assert.equal(readBgmVolume(0.3, storage), 0.3);
  });

  it("寫入格式與既有存檔一致", () => {
    const storage = new MemoryStorage();
    writeBgmEnabled(false, storage);
    writeSfxEnabled(true, storage);
    writeBgmVolume(0.6, storage);
    assert.equal(storage.raw(BGM_ENABLED_STORAGE_KEY), "0");
    assert.equal(storage.raw(SFX_ENABLED_STORAGE_KEY), "1");
    assert.equal(storage.raw(BGM_VOLUME_STORAGE_KEY), "0.6");
  });
});

describe("換裝展示台色票 jli-customizer-stage-theme", () => {
  it("沿用既有 key，壞值回退暖米杏色", () => {
    assert.equal(STAGE_THEME_STORAGE_KEY, "jli-customizer-stage-theme");
    const storage = new MemoryStorage();
    assert.equal(readStageTheme(storage), "warm");
    writeStageTheme("sakura", storage);
    assert.equal(readStageTheme(storage), "sakura");
    storage.setItem(STAGE_THEME_STORAGE_KEY, "neon");
    assert.equal(readStageTheme(storage), "warm");
  });
});

describe("假名字帖 jli-kana-writing-done", () => {
  it("沿用既有 key，重複蓋章不重複寫入", () => {
    assert.equal(KANA_WRITING_STORAGE_KEY, "jli-kana-writing-done");
    const storage = new MemoryStorage();
    assert.deepEqual(readKanaWritingDone(storage), []);
    assert.deepEqual(addKanaWritingDone("hiragana:あ", storage), ["hiragana:あ"]);
    assert.deepEqual(addKanaWritingDone("hiragana:あ", storage), ["hiragana:あ"]);
    assert.deepEqual(JSON.parse(storage.raw(KANA_WRITING_STORAGE_KEY) ?? "[]"), ["hiragana:あ"]);
  });

  it("壞資料視為空清單", () => {
    const storage = new MemoryStorage();
    storage.setItem(KANA_WRITING_STORAGE_KEY, "[]");
    assert.deepEqual(readKanaWritingDone(storage), []);
    storage.setItem(KANA_WRITING_STORAGE_KEY, '{"a":1}');
    assert.deepEqual(readKanaWritingDone(storage), []);
  });
});
