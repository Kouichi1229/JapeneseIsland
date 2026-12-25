import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('左上角 HUD：心動相簿 SVG 圖標', () => {
  it('LoveHud 改用 LoveAlbumIcon，不再有 🖼️ emoji 或劇本重播器按鈕', () => {
    const hud = read('src/components/world/love/LoveHud.tsx');
    assert.match(hud, /<LoveAlbumIcon size=\{18\}/);
    assert.equal(/🖼️/.test(hud), false);
    assert.equal(/🎬/.test(hud), false);
    assert.equal(/LoveDirectorPanel/.test(hud), false);
  });

  it('LoveAlbumIcon 是櫻花拍立得＋愛心的原創 SVG', () => {
    const icon = read('src/components/world/love/LoveAlbumIcon.tsx');
    assert.match(icon, /<svg/);
    assert.match(icon, /viewBox="0 0 24 24"/);
    assert.match(icon, /fill="#f0608f"/);
    assert.match(icon, /const PETALS = \[0, 72, 144, 216, 288\];/);
    assert.ok(icon.split('\n').length <= 400);
  });
});

describe('衣櫃定情信物縮圖：琥珀金小太陽玻璃風鈴', () => {
  it('裝飾品分頁對 ren 使用 RenSunChimeSvg，其餘信物保留 emoji', () => {
    const tab = read('src/components/world/KeepsakeAccessoryTab.tsx');
    assert.match(tab, /keepsake\.id === 'ren' \? <RenSunChimeSvg \/> : keepsake\.emoji/);
    assert.match(tab, /import \{ RenSunChimeSvg \}/);
  });

  it('縮圖含 8 道太陽光芒、琥珀金玻璃球與淡金和紙短冊', () => {
    const svg = read('src/components/avatar/KeepsakePreviewSvg.tsx');
    assert.match(svg, /const RAYS = \[0, 45, 90, 135, 180, 225, 270, 315\];/);
    assert.match(svg, /#ffb63d/);
    assert.match(svg, /#fff3c9/);
    assert.match(svg, /#f3e3ac/);
    assert.match(svg, /aria-hidden="true"/);
  });
});
