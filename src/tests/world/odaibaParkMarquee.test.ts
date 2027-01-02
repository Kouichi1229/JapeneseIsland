/**
 * 御台場入口電子看板「超大字體 LED 橫向跑馬燈」的純數學守門測試。
 *
 * 1. 跑馬燈文字（日文設計字樣＋中文／英文）與英文版零中文殘留。
 * 2. 字級固定佔螢幕高度 65%～75%、上下 15% 安全內距、一次顯示 6～8 個大字。
 * 3. 文字帶依字數自動加長，絕不切字；UV 偏移無縫循環、極端 delta 夾制。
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
  MARQUEE_PAD_Y_RATIO,
  MARQUEE_PIXELS_PER_SECOND,
  MARQUEE_STRIP,
  MARQUEE_TEXT_HEIGHT_RATIO,
  advanceMarqueeOffset,
  fitMarqueeFontSize,
  planMarquee,
  wrapMarqueeOffset,
} from '@/features/world/engine/odaibaParkMarquee';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const HAN = /[\u3400-\u9fff]/;

describe('御台場入口電子看板：超大字體 LED 橫向跑馬燈', () => {
  it('跑馬燈文字具備日文歡迎詞，英文版零中文殘留', () => {
    const marquee = ODAIBA_PARK_SIGNS.digitalMarquee;
    assert.ok(marquee.ja.includes('ようこそお台場海浜公園へ'), '跑馬燈缺少日文歡迎詞');
    assert.ok(marquee.ja.includes('レインボーブリッジ'), '跑馬燈缺少彩虹大橋字樣');
    assert.ok(marquee.ja.includes('歡迎來到御台場海濱公園'), '跑馬燈缺少中文歡迎詞');
    assert.ok(marquee.zh.length > 0, '跑馬燈缺少中文版本');
    assert.equal(HAN.test(marquee.en), false, '英文跑馬燈殘留中文');
    assert.match(marquee.en, /Welcome to Odaiba Marine Park/, '英文跑馬燈缺少歡迎詞');
    assert.match(marquee.en, /Rainbow Bridge/, '英文跑馬燈缺少彩虹大橋字樣');
    assert.ok(marquee.ja.includes('★'), '跑馬燈缺少裝飾字元 ★');
  });

  it('字級佔螢幕高度 70%、上下 15% 安全內距，一次顯示 6～8 個大字', () => {
    const pose = odaibaParkDigitalBoardPose(1);
    const marquee = ODAIBA_PARK_SIGNS.digitalMarquee;
    const plan = planMarquee(pose.width, pose.height, marquee.ja);
    assert.ok(Math.abs(plan.fontPixels - Math.round(MARQUEE_STRIP.height * MARQUEE_TEXT_HEIGHT_RATIO)) <= 1, '字級不是螢幕高度的 70%');
    assert.ok(plan.fontPixels / MARQUEE_STRIP.height >= 0.65 && plan.fontPixels / MARQUEE_STRIP.height <= 0.75, '字級沒有落在 65%～75%');
    assert.ok(plan.padY >= Math.round(MARQUEE_STRIP.height * MARQUEE_PAD_Y_RATIO) - 1, '上下安全內距不足 15%');
    assert.ok(plan.textHeight >= plan.fontPixels, '字級超過可用高度（上下會切字）');
    assert.ok(plan.visibleCharacters >= 5.95 && plan.visibleCharacters <= 8, `一次只看到 ${plan.visibleCharacters.toFixed(1)} 個字`);
    assert.ok(plan.repeatX > 0 && plan.repeatX < 1, `螢幕顯示的文字帶比例異常（${plan.repeatX}）`);
    assert.ok(plan.loopSeconds > 5, `跑馬燈一圈只有 ${plan.loopSeconds.toFixed(1)} 秒，字會跑太快`);
    assert.throws(() => planMarquee(0, 1), /必須大於 0/);
  });

  it('文字帶依字數自動加長，任何語言都塞得下（絕不切字）', () => {
    const pose = odaibaParkDigitalBoardPose(1);
    const marquee = ODAIBA_PARK_SIGNS.digitalMarquee;
    for (const text of [marquee.ja, marquee.zh, marquee.en]) {
      const plan = planMarquee(pose.width, pose.height, text);
      const content = [...text].length * plan.fontPixels * MARQUEE_CHAR_ADVANCE;
      assert.ok(plan.fontPixels >= 100, '字級小到看不見');
      assert.ok(content + plan.padX * 2 <= plan.stripWidth + 1e-9, `文字寬度 ${content.toFixed(0)}px 超出文字帶（會切字）`);
      assert.ok(plan.stripWidth >= MARQUEE_STRIP.width, '文字帶短於基本寬度');
      assert.equal(fitMarqueeFontSize(text, plan), plan.fontPixels, '字級沒有維持超大粗體');
    }
    // 字數越多，文字帶越長；字級永遠不縮小。
    const short = planMarquee(pose.width, pose.height, '★ ようこそ');
    const long = planMarquee(pose.width, pose.height, marquee.ja);
    assert.ok(long.stripWidth > short.stripWidth, '長句沒有自動加長文字帶');
    assert.equal(long.fontPixels, short.fontPixels, '長句為了塞進短文字帶而縮字');
    assert.ok(MARQUEE_DOT.spacing >= 3 && MARQUEE_DOT.radius > 0, 'LED 點陣參數異常');
  });

  it('UV 偏移一律落在 [0,1)，超大 delta 也不會讓文字一次跳掉半條', () => {
    assert.equal(wrapMarqueeOffset(1.25), 0.25);
    assert.equal(wrapMarqueeOffset(-0.25), 0.75);
    assert.equal(wrapMarqueeOffset(Number.NaN), 0);
    const plan = planMarquee(6, 2, ODAIBA_PARK_SIGNS.digitalMarquee.ja);
    const step = advanceMarqueeOffset(0, 1 / 60, plan.uvPerSecond);
    assert.ok(step > 0 && step < 0.01, `每幀滾動量異常（${step}）`);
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
