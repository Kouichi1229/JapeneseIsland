import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_OMIKUJI_SPOT } from '@/features/love/engine/loveInteractTargets';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('結緣神社：移除重複的外部門框、鈴鐺與賽錢箱', () => {
  const shrine = read('src/components/world/love/LoveZoneShrine.tsx');

  it('神社場景只剩屋簷下一組正宗鈴鐺與賽錢箱，沒有第二組獨立祭具', () => {
    assert.equal(shrine.includes('OmikujiRitual'), false);
    assert.equal(shrine.match(/sphereGeometry args=\{\[0\.2,/g)?.length, 1);
    assert.equal(shrine.match(/boxGeometry args=\{\[2\.2, 0\.7, 1\.0\]\}/g)?.length, 1);
    // 金色鈴鐺與賽錢箱都在 ShrineHall 內，並共用同一個點擊群組。
    assert.match(shrine, /function ShrineHall\(\{ night, onDrawOmikuji \}/);
    assert.match(shrine, /onClick=\{\(event\) => \{ event\.stopPropagation\(\); onDrawOmikuji\(\); \}\}/);
    assert.match(shrine, /<ShrineHall night=\{night\} onDrawOmikuji=\{onDrawOmikuji\} \/>/);
  });

  it('搖鈴抽御神籤熱點對齊本殿屋簷下的正宗鈴鐺與賽錢箱', () => {
    assert.deepEqual({ ...LOVE_OMIKUJI_SPOT }, { x: 0, z: -36.9 });
  });

  it('外部賽錢箱的碰撞阻擋已移除', () => {
    const collision = read('src/features/love/selectors/loveCollision.ts');
    assert.equal(collision.includes('-34.85'), false);
  });
});

describe('心動劇場 CG：純賞圖同時收起底部台詞框，並移除 emoji', () => {
  const cgStage = read('src/components/world/love/LoveCutsceneCgStage.tsx');
  const dialog = read('src/components/world/love/LoveCutsceneDialog.tsx');
  const cutscene = read('src/components/world/love/HeartEventCutscene.tsx');
  const css = read('src/styles/love.css');
  const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;

  it('純賞圖狀態同步傳給底部台詞對話框，隱藏時整個對話框不渲染', () => {
    assert.match(cutscene, /const pureView = subtitleHidden && cgVisible;/);
    assert.match(cutscene, /<LoveCutsceneDialog[\s\S]*?hidden=\{pureView\}/);
    assert.match(dialog, /if \(hidden\) return null;/);
    assert.match(dialog, /love-heart-script/);
    // 進場動畫的 fill-mode 會蓋回 opacity，純賞圖務必同時關掉動畫。
    assert.match(css, /\.love-heart-stage\.is-cg-pure \{[^}]*animation: none;/);
  });

  it('CG 疊層改用原創 SVG 圖標，畫面零 emoji', () => {
    assert.equal(EMOJI.test(cgStage), false, 'LoveCutsceneCgStage 仍有 emoji');
    assert.match(cgStage, /<CgMemoryGlyph/);
    assert.match(cgStage, /<HideSubtitleGlyph/);
    assert.match(cgStage, /<ShowSubtitleGlyph/);
    const glyphs = read('src/components/world/love/LoveCgGlyphs.tsx');
    assert.match(glyphs, /export function CgMemoryGlyph/);
    assert.match(glyphs, /export function HideSubtitleGlyph/);
    assert.match(glyphs, /export function ShowSubtitleGlyph/);
  });
});
