import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('品牌徽章與打卡預覽清理', () => {
  it('首頁 logo 使用 BrandMark，且沒有 hover／點擊提示或隱藏裝飾圖層', () => {
    const page = read('src/app/page.tsx');
    const mark = read('src/components/layout/BrandMark.tsx');
    const css = read('src/styles/layout.css');
    assert.match(page, /<BrandMark src=\{brandIcon\}/);
    assert.doesNotMatch(mark, /aria-label|title=|data-revealed|brand-signature|useState/);
    assert.doesNotMatch(css, /\.brand-signature|\.passport-brand-mark:hover/);
  });

  it('meta 補上 author／copyright，主要檔案含 2026/12/13 原創聲明', () => {
    const layout = read('src/app/layout.tsx');
    assert.match(layout, /authors: \[\{ name: 'Kouichi'/);
    assert.match(layout, /creator: 'Kouichi'/);
    assert.match(layout, /copyright: '© 2026/);
    assert.match(layout, /建立日期：2026\/12\/13/);
    assert.match(read('src/app/page.tsx'), /建立日期：2026\/12\/13/);
  });

  it('殘留的打卡點預覽清單已移除，學習卡／進度與觀光手冊不受影響', () => {
    const page = read('src/app/page.tsx');
    assert.doesNotMatch(page, /preview-spots/);
    assert.doesNotMatch(read('src/styles/layout.css'), /preview-spot-chip/);
    // 觀光手冊（集章手冊）仍在。
    assert.match(page, /stamp-spots-grid/);
    // 學習頁的學習卡與進度元件仍在。
    const learning = read('src/components/island/IslandLandscapeView.tsx');
    assert.match(learning, /GrammarLandscapeCard/);
    assert.match(learning, /progress\.completedGrammarIds/);
  });
});
