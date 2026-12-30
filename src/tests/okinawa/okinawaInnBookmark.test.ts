import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { OKINAWA_INN_BOOKMARK } from '@/data/okinawa/innBookmark';
import { createDefaultOkinawaState } from '@/features/okinawa/persistence/okinawaStorage';
import { okinawaInnBookmarkState } from '@/features/okinawa/engine/okinawaInnBookmark';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

describe('冒險者護照・旅宿記念の栞解鎖規則', () => {
  it('尚未完成民宿關卡時維持未解鎖剪影', () => {
    const state = okinawaInnBookmarkState(createDefaultOkinawaState());
    assert.equal(state.unlocked, false);
    assert.equal(state.actsCompleted, 0);
    assert.equal(state.actsTotal, 3);
  });

  it('完成沖繩民宿關卡即代表三幕劇情 3/3，書籤自動點亮', () => {
    const state = okinawaInnBookmarkState({
      ...createDefaultOkinawaState(),
      completedLevelIds: ['customs', 'minshuku'],
    });
    assert.equal(state.unlocked, true);
    assert.equal(state.actsCompleted, 3);
  });

  it('其他關卡通關不會誤觸發書籤', () => {
    const state = okinawaInnBookmarkState({
      ...createDefaultOkinawaState(),
      completedLevelIds: ['customs', 'yui-rail', 'restaurant'],
    });
    assert.equal(state.unlocked, false);
  });

  it('沿用既有 jli-okinawa 欄位，沒有新增任何存檔結構', () => {
    assert.deepEqual(Object.keys(createDefaultOkinawaState()).sort(), [
      'adminUnlocked',
      'completedLevelIds',
      'equippedHandProp',
      'heldShavedIceId',
      'unlockedSouvenirIds',
      'version',
    ]);
  });

  it('書籤直排題字與正式名稱一致', () => {
    const joined = OKINAWA_INN_BOOKMARK.verticalTitle.map((column) => column.join('')).join(' ');
    assert.equal(joined.replace(/\s+/g, ' '), '美ら島の宿 宿泊記念 三線の栞');
    assert.equal(OKINAWA_INN_BOOKMARK.titleJa, '美ら島の宿 宿泊記念・三線の栞');
  });
});

describe('旅宿記念の栞分層與檔案規模', () => {
  const files = [
    'src/data/okinawa/innBookmark.ts',
    'src/features/okinawa/engine/okinawaInnBookmark.ts',
    'src/features/okinawa/hooks/useOkinawaInnBookmark.ts',
    'src/components/culture/OkinawaInnBookmarkSvg.tsx',
    'src/components/culture/OkinawaInnBookmarkSection.tsx',
    'src/app/progress/page.tsx',
  ];

  it('所有新增與修改的檔案都不超過 400 行', () => {
    for (const path of files) {
      const lines = read(path).replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行`);
    }
  });

  it('解鎖純計算留在 engine，不碰 React、three 或 localStorage', () => {
    const code = stripComments(read('src/features/okinawa/engine/okinawaInnBookmark.ts'));
    assert.equal(/from\s+['"](react|three|@react-three)/.test(code), false);
    assert.equal(/localStorage/.test(code), false);
  });

  it('展示元件不直接呼叫 localStorage，只透過 features 的 hook 讀取', () => {
    for (const path of ['src/components/culture/OkinawaInnBookmarkSvg.tsx', 'src/components/culture/OkinawaInnBookmarkSection.tsx']) {
      const code = stripComments(read(path));
      assert.equal(/localStorage/.test(code), false, path);
    }
    assert.match(read('src/components/culture/OkinawaInnBookmarkSection.tsx'), /useOkinawaInnBookmark/);
  });
});
