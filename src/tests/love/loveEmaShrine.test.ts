import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  LOVE_EMA_KOTOHA_WISHES,
  LOVE_EMA_MAX_LENGTH,
  LOVE_EMA_TEMPLATES,
  LOVE_EMA_WALL_CAPACITY,
} from '@/data/love/ema';
import {
  LOVE_EMA_STORAGE_KEY,
  addLoveEmaWish,
  normalizeLoveEmaWishes,
  readLoveEmaWishes,
  writeLoveEmaWishes,
} from '@/features/love/persistence/loveEmaStorage';
import { loveForegroundOverlay } from '@/features/love/selectors/loveEventQueue';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

function memoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
    dump: () => Object.fromEntries(store),
  };
}

describe('白木繪馬存檔：獨立 key、壞資料安全回退', () => {
  it('使用全新的獨立 key，不碰任何既有存檔', () => {
    assert.equal(LOVE_EMA_STORAGE_KEY, 'jli_love_shrine_emas_v1');
    const storage = memoryStorage();
    addLoveEmaWish('願良緣悄悄牽起。', storage);
    assert.deepEqual(Object.keys(storage.dump()), [LOVE_EMA_STORAGE_KEY]);
  });

  it('新增願望會寫入並讀回，空白心願不寫檔', () => {
    const storage = memoryStorage();
    assert.deepEqual(addLoveEmaWish('   ', storage), []);
    const wishes = addLoveEmaWish('  願能與喜歡的人一起看夕陽。  ', storage);
    assert.equal(wishes.length, 1);
    assert.equal(wishes[0].text, '願能與喜歡的人一起看夕陽。');
    assert.deepEqual(readLoveEmaWishes(storage), wishes);
  });

  it('超過字數上限會截斷，壞 JSON 與壞欄位一律回退安全值', () => {
    const storage = memoryStorage();
    storage.setItem(LOVE_EMA_STORAGE_KEY, '{ not json');
    assert.deepEqual(readLoveEmaWishes(storage), []);
    const normalized = normalizeLoveEmaWishes([
      null,
      'text',
      { id: 5, text: '  あ'.repeat(60), createdAt: 'bad' },
      { text: '' },
    ]);
    assert.equal(normalized.length, 1);
    assert.equal(normalized[0].text.length, LOVE_EMA_MAX_LENGTH);
    assert.equal(normalized[0].createdAt, 0);
  });

  it('繪馬架容量上限為 8 面，超過後不再掛牌', () => {
    const storage = memoryStorage();
    for (let index = 0; index < LOVE_EMA_WALL_CAPACITY + 3; index += 1) {
      addLoveEmaWish(`第 ${index} 個心願`, storage);
    }
    const wishes = readLoveEmaWishes(storage);
    assert.equal(wishes.length, LOVE_EMA_WALL_CAPACITY);
    assert.equal(wishes.at(-1)?.text, `第 ${LOVE_EMA_WALL_CAPACITY - 1} 個心願`);
  });

  it('writeLoveEmaWishes 回傳正規化後的清單', () => {
    const storage = memoryStorage();
    const written = writeLoveEmaWishes([{ id: 'a', text: '  願い  ', createdAt: 1 }], storage);
    assert.deepEqual(written, [{ id: 'a', text: '願い', createdAt: 1 }]);
  });
});

describe('繪馬資料：範本與 Kotoha 的白木繪馬', () => {
  it('提供日文／中文戀愛祈願範本，長度不超過上限且不含 emoji', () => {
    assert.ok(LOVE_EMA_TEMPLATES.length >= 3);
    for (const template of LOVE_EMA_TEMPLATES) {
      assert.ok(template.textJa.length <= LOVE_EMA_MAX_LENGTH);
      assert.ok(template.textZh.length <= LOVE_EMA_MAX_LENGTH);
      assert.doesNotMatch(template.textJa, /\p{Extended_Pictographic}/u);
      assert.doesNotMatch(template.textZh, /\p{Extended_Pictographic}/u);
    }
  });

  it('Kotoha 固定掛上三面素雅白木繪馬', () => {
    assert.equal(LOVE_EMA_KOTOHA_WISHES.length, 3);
    for (const wish of LOVE_EMA_KOTOHA_WISHES) {
      assert.equal(wish.author, 'コトハ');
      assert.ok(wish.text.length <= LOVE_EMA_MAX_LENGTH);
    }
  });

  it('繪馬彈窗開啟時會被視為前景遮罩，避免與劇場同時搶點擊', () => {
    const overlay = loveForegroundOverlay({
      keepsakeRewardOpen: false, heartEventOpen: false, dialogOpen: false,
      liveShowOpen: false, emaOpen: true,
    });
    assert.equal(overlay, 'ema');
  });
});

describe('繪馬 UI 與 3D 繪馬架：素雅白木＋朱紅結繩', () => {
  it('3D 繪馬架以白木原色與紅結呈現，不再使用舊的彩色木牌色', () => {
    const shrine = read('src/components/world/love/LoveZoneShrine.tsx');
    assert.match(shrine, /'#F5EBDD', '#EAD7BE'/);
    assert.match(shrine, /const EMA_SEAL_COLOR = '#e3a5aa';/);
    assert.match(shrine, /board\.flatMap\(\(item\) => \[0\.785, -0\.785\]/);
    assert.match(shrine, /wishCount=\{emaCount\}/);
    assert.doesNotMatch(shrine, /#f2d9b8|#e8c9a8/, '仍殘留舊版彩色繪馬貼圖色');
  });

  it('彈窗可輸入心願、套用範本並繫上繪馬', () => {
    const modal = read('src/components/world/love/LoveEmaModal.tsx');
    assert.match(modal, /LOVE_EMA_TEMPLATES\.map/);
    assert.match(modal, /maxLength=\{LOVE_EMA_MAX_LENGTH\}/);
    assert.match(modal, /t\('繫上繪馬'\)/);
    assert.match(modal, /LoveEmaIcon/);
    assert.doesNotMatch(modal, /\p{Extended_Pictographic}/u, '繪馬彈窗不應出現 emoji');
  });

  it('UI 元件不直接呼叫 localStorage', () => {
    const modal = read('src/components/world/love/LoveEmaModal.tsx');
    const hook = read('src/features/love/hooks/useLoveEmaWishes.ts');
    assert.doesNotMatch(modal, /localStorage/);
    assert.doesNotMatch(hook, /window\.localStorage/);
    assert.match(hook, /from '\.\.\/persistence\/loveEmaStorage'/);
  });
});
