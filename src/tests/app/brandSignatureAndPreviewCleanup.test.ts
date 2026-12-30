import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('數位簽名與打卡預覽清理', () => {
  it('首頁 logo 使用 BrandMark，簽名圖騰隱藏且可 hover／點擊顯現', () => {
    const page = read('src/app/page.tsx');
    const mark = read('src/components/layout/BrandMark.tsx');
    const css = read('src/styles/layout.css');
    assert.match(page, /<BrandMark src=\{brandIcon\}/);
    assert.match(mark, /aria-hidden="true"/);
    assert.match(mark, /data-revealed/);
    assert.match(css, /\.passport-brand-mark:hover \.brand-signature/);
    assert.match(css, /\.passport-brand-mark\[data-revealed="true"\] \.brand-signature/);
    assert.match(css, /\.brand-signature\{[^}]*opacity:0/);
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
