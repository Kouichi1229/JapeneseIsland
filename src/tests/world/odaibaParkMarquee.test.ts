/**
 * 御台場入口電子看板「超大字體 LED 橫向跑馬燈」的純數學守門測試。
 *
 * 1. 跑馬燈文字是純「日文＋英文」雙語（零中文），字級佔螢幕高度 65%～75%。
 * 2. 上下 15% 安全內距、文字帶自動加長不切字、貼圖寬度不超過 GPU 上限。
 * 3. 滾動方向一律「文字由右側進入、向左滾出」：UV 偏移遞增，正反兩面不得鏡像。
 * 4. 螢幕平面外推 ≥0.02、前方沒有擋路的空白木牌。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  ODAIBA_PARK_DIGITAL_BOARD as BOARD,
  ODAIBA_PARK_SIGNS,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { odaibaParkDigitalBoardPose } from '@/features/world/engine/odaibaParkSouthParts';
import { signFaceOffsets } from '@/features/world/engine/odaibaParkKit';
import {
  MARQUEE_CHAR_ADVANCE,
  MARQUEE_DOT,
  MARQUEE_MAX_STRIP_WIDTH,
  MARQUEE_MIN_TEXT_HEIGHT_RATIO,
  MARQUEE_PAD_Y_RATIO,
  MARQUEE_PIXELS_PER_SECOND,
  MARQUEE_STRIP,
  MARQUEE_TEXT_HEIGHT_RATIO,
  MARQUEE_UV_DIRECTION,
  advanceMarqueeOffset,
  fitMarqueeFontSize,
  marqueeScreenOffset,
  planMarquee,
  wrapMarqueeOffset,
} from '@/features/world/engine/odaibaParkMarquee';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
/** 只出現在中文版的字（用來證明 3D 牌面沒有中文）。 */
const CHINESE_ONLY = ['歡迎', '御台場', '請', '絕景', '海風與'];

describe('御台場入口電子看板：超大字體 LED 橫向跑馬燈', () => {
  it('跑馬燈文字是純日文＋英文雙語，零中文殘留', () => {
    const text = ODAIBA_PARK_SIGNS.digitalMarquee.ja;
    assert.ok(text.includes('★ ようこそお台場海浜公園へ！'), '跑馬燈缺少日文歡迎詞');
    assert.ok(text.includes('WELCOME TO ODAIBA MARINE PARK'), '跑馬燈缺少英文歡迎詞');
    assert.ok(text.trimEnd().endsWith('★'), '跑馬燈缺少收尾的裝飾字元 ★');
    for (const word of CHINESE_ONLY) {
      assert.equal(text.includes(word), false, `跑馬燈殘留中文「${word}」`);
    }
    assert.equal('zh' in ODAIBA_PARK_SIGNS.digitalMarquee, false, '跑馬燈不該再有中文欄位');
    // 3D 牌面元件不得把中文欄位畫到任何牌面上。
    const signs = read('src/components/world/odaiba-park/OdaibaParkSigns.tsx');
    assert.doesNotMatch(signs, /label\.zh|entry\.zh/, '3D 牌面仍在畫中文');
    assert.match(signs, /label\.en/, '3D 牌面沒有英文第二行');
  });

  it('字級落在螢幕高度 65%～75%、上下 15% 安全內距，一次顯示 6～8 個大字', () => {
    const pose = odaibaParkDigitalBoardPose(1);
    const text = ODAIBA_PARK_SIGNS.digitalMarquee.ja;
    const plan = planMarquee(pose.width, pose.height, text);
    const ratio = plan.fontPixels / MARQUEE_STRIP.height;
    assert.ok(ratio >= MARQUEE_MIN_TEXT_HEIGHT_RATIO - 1e-9 && ratio <= MARQUEE_TEXT_HEIGHT_RATIO + 1e-9,
      `字級 ${(ratio * 100).toFixed(1)}% 不在 65%～75% 之間`);
    assert.ok(plan.padY >= Math.round(MARQUEE_STRIP.height * MARQUEE_PAD_Y_RATIO) - 1, '上下安全內距不足 15%');
    assert.ok(plan.textHeight >= plan.fontPixels, '字級超過可用高度（上下會切字）');
    assert.ok(plan.visibleCharacters >= 5.5 && plan.visibleCharacters <= 8.5,
      `一次只看到 ${plan.visibleCharacters.toFixed(1)} 個字`);
    assert.ok(plan.repeatX > 0 && plan.repeatX < 1, `螢幕顯示的文字帶比例異常（${plan.repeatX}）`);
    assert.ok(plan.loopSeconds > 5, `跑馬燈一圈只有 ${plan.loopSeconds.toFixed(1)} 秒，字會跑太快`);
    assert.throws(() => planMarquee(0, 1), /必須大於 0/);
  });

  it('文字帶依字數自動加長、貼圖不超過 GPU 上限（絕不切字）', () => {
    const pose = odaibaParkDigitalBoardPose(1);
    const text = ODAIBA_PARK_SIGNS.digitalMarquee.ja;
    const plan = planMarquee(pose.width, pose.height, text);
    const content = [...text].length * plan.fontPixels * MARQUEE_CHAR_ADVANCE;
    assert.ok(content + plan.padX * 2 <= plan.stripWidth + 1e-9, `文字寬度 ${content.toFixed(0)}px 超出文字帶（會切字）`);
    assert.ok(plan.stripWidth <= MARQUEE_MAX_STRIP_WIDTH, `文字帶 ${plan.stripWidth}px 超過 GPU 最大貼圖寬度`);
    assert.ok(plan.stripWidth >= MARQUEE_STRIP.width, '文字帶短於基本寬度');
    assert.equal(fitMarqueeFontSize(text, plan), plan.fontPixels, '字級沒有維持超大粗體');
    const short = planMarquee(pose.width, pose.height, '★ ようこそ');
    assert.ok(plan.stripWidth > short.stripWidth, '長句沒有自動加長文字帶');
    assert.equal(short.fontPixels, Math.round(MARQUEE_STRIP.height * MARQUEE_TEXT_HEIGHT_RATIO), '短句沒有用滿 70% 字級');
    assert.ok(MARQUEE_DOT.spacing >= 3 && MARQUEE_DOT.radius > 0, 'LED 點陣參數異常');
  });

  it('滾動方向一律「右進左出」：UV 偏移遞增、正反兩面共用同一個方向', () => {
    assert.equal(MARQUEE_UV_DIRECTION, 1, 'UV 偏移方向不是遞增');
    const plan = planMarquee(6, 2, ODAIBA_PARK_SIGNS.digitalMarquee.ja);
    const step = advanceMarqueeOffset(0, 1 / 60, plan.uvPerSecond);
    assert.ok(step > 0 && step < 0.01, `每幀滾動量異常（${step}）`);
    assert.ok(advanceMarqueeOffset(0.4, 0.5, plan.uvPerSecond) > 0.4, 'UV 偏移沒有持續遞增（文字會倒退嚕）');
    // 正反兩面共用同一個偏移：背面不得再鏡像（舊寫法 1 − offset 會讓背面倒著跑）。
    for (const offset of [0, 0.17, 0.5, 0.93]) {
      assert.equal(marqueeScreenOffset(1, offset), marqueeScreenOffset(-1, offset), '正反兩面的跑馬燈方向不一致');
      assert.equal(marqueeScreenOffset(1, offset), wrapMarqueeOffset(offset));
    }
    const component = read('src/components/world/odaiba-park/OdaibaParkLedMarquee.tsx');
    assert.doesNotMatch(component, /1 - offset\.current/, '背面螢幕仍在鏡像，跑馬燈方向會反過來');
    assert.match(component, /marqueeScreenOffset\(side/, '兩面螢幕沒有走 engine 的統一方向');
    assert.equal(wrapMarqueeOffset(1.25), 0.25);
    assert.equal(wrapMarqueeOffset(-0.25), 0.75);
    assert.equal(wrapMarqueeOffset(Number.NaN), 0);
    assert.equal(advanceMarqueeOffset(0.5, 0, plan.uvPerSecond), 0.5, 'delta 為 0 時不該移動');
    const jump = advanceMarqueeOffset(0.9, 30, plan.uvPerSecond);
    assert.ok(jump >= 0 && jump < 1, '超大 delta 沒有被夾制');
    assert.ok(Math.abs(jump - (0.9 + 0.1 * plan.uvPerSecond)) < 1e-9, '超大 delta 夾制上限不是 0.1 秒');
    assert.ok(Math.abs(plan.uvPerSecond - MARQUEE_PIXELS_PER_SECOND / plan.stripWidth) < 1e-12, '滾動速度沒有依文字帶長度換算');
  });

  it('螢幕平面外推 ≥0.02、不與底板共面，且前方沒有擋路空白木牌', () => {
    const face = signFaceOffsets(BOARD.boardThickness);
    assert.ok(face.textFace >= 0.02);
    for (const side of [1, -1] as const) {
      const pose = odaibaParkDigitalBoardPose(side);
      const normalX = Math.sin(pose.rotation[1]);
      const normalZ = Math.cos(pose.rotation[1]);
      const offset = (pose.position[0] - BOARD.x) * normalX + (pose.position[2] - BOARD.z) * normalZ;
      assert.ok(offset - BOARD.boardThickness / 2 >= 0.02, `第 ${side} 面的螢幕只外推 ${(offset - BOARD.boardThickness / 2).toFixed(3)}m`);
      const centerY = ODAIBA_PARK_SURFACE.ground + BOARD.postHeight + BOARD.boardHeight / 2;
      assert.ok(Math.abs(pose.position[1] - centerY) < 1e-9, '螢幕沒有對齊看板黑框的垂直中心');
      assert.ok(pose.width < BOARD.boardWidth && pose.height < BOARD.boardHeight, '螢幕超出看板黑框');
    }
    const front = odaibaParkDigitalBoardPose(1);
    const back = odaibaParkDigitalBoardPose(-1);
    assert.ok(Math.abs(Math.abs(front.rotation[1] - back.rotation[1]) - Math.PI) < 1e-9, '背面螢幕沒有翻向另一側');
    const south = read('src/features/world/engine/odaibaParkSouthParts.ts');
    assert.doesNotMatch(south, /paperColor/, '電子看板前方仍有空白木牌');
    assert.doesNotMatch(south, /doublePostSign/, '電子看板仍用舊的雙柱木牌');
  });

  it('元件真的以 CanvasTexture 的 UV 偏移驅動滾動，並在卸載時釋放貼圖', () => {
    const source = read('src/components/world/odaiba-park/OdaibaParkLedMarquee.tsx');
    assert.match(source, /exture\.offset\.x/, '跑馬燈沒有用 UV 偏移驅動滾動（文字會是靜止的）');
    assert.match(source, /RepeatWrapping/, '貼圖沒有設定重複模式，捲到底會跳回開頭');
    assert.match(source, /useFrame/, '跑馬燈沒有逐幀更新');
    assert.match(source, /advanceMarqueeOffset/, '滾動量沒有走 engine 的純數學模組');
    assert.match(source, /planMarquee/, '顯示計畫沒有走 engine 的純數學模組');
    assert.match(source, /plan\.stripWidth/, '文字帶沒有依字數加長');
    assert.match(source, /plan\.fontPixels/, '沒有使用超大粗體字級');
    assert.match(source, /texture\?\.dispose\(\)/, '貼圖沒有在卸載時釋放');
    assert.match(source, /odaibaParkDigitalBoardPose\(side\)/, '螢幕沒有讀看板姿態');
    assert.match(source, /side: 1 \| -1/, '缺少正反兩面');
    const engine = read('src/features/world/engine/odaibaParkMarquee.ts');
    assert.doesNotMatch(engine, /from 'three'|from 'react'|@react-three/, 'engine 必須是純 TS');
    for (const path of [
      'src/features/world/engine/odaibaParkMarquee.ts',
      'src/components/world/odaiba-park/OdaibaParkLedMarquee.tsx',
      'src/data/world/odaibaParkSignage.ts',
      'src/tests/world/odaibaParkMarquee.test.ts',
    ]) {
      const count = read(path).replace(/\n$/, '').split('\n').length;
      assert.ok(count <= 400, `${path} 超過 400 行（${count} 行）`);
    }
  });
});
