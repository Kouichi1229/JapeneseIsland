import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  createOkinawaRailBroadcastController,
  type OkinawaRailBroadcastControllerDeps,
  type OkinawaRailBroadcastHandle,
  type OkinawaRailBroadcastStartHandlers,
} from '@/features/okinawa/audio/okinawaRailBroadcastController';

const ROOT = join(__dirname, '../../..');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

/** 假的播放器：記錄建立／停止次數，並讓測試決定播放結果。 */
function fakePlayer() {
  const calls: string[] = [];
  const handlers: OkinawaRailBroadcastStartHandlers[] = [];
  let outcome: 'playing' | 'missing' | 'blocked' = 'playing';
  const start: OkinawaRailBroadcastControllerDeps['start'] = (id, nextHandlers) => {
    calls.push(id);
    handlers.push(nextHandlers);
    if (outcome !== 'playing') return null;
    const handle: OkinawaRailBroadcastHandle = { stop: () => calls.push(`${id}:stop`) };
    return handle;
  };
  return {
    deps: { start } as OkinawaRailBroadcastControllerDeps,
    calls,
    handlers,
    setOutcome(next: 'playing' | 'missing' | 'blocked') { outcome = next; },
  };
}

describe('ゆいレール 站員廣播控制器（同步觸發）', () => {
  it('play() 在呼叫當下就同步建立播放器，不等 React 重新渲染', () => {
    const player = fakePlayer();
    const controller = createOkinawaRailBroadcastController(player.deps);
    const status = controller.play('makishi');
    assert.deepEqual(player.calls, ['makishi'], '必須在同一個手勢內立刻播放');
    assert.equal(status, 'playing');
    assert.deepEqual(controller.getState(), { status: 'playing', id: 'makishi' });
  });

  it('同一站播放中不重複建立音源；換站會先停掉上一段', () => {
    const player = fakePlayer();
    const controller = createOkinawaRailBroadcastController(player.deps);
    controller.play('makishi');
    controller.play('makishi');
    controller.play('shuri');
    assert.deepEqual(player.calls, ['makishi', 'makishi:stop', 'shuri']);
    assert.deepEqual(controller.getState(), { status: 'playing', id: 'shuri' });
  });

  it('沒有音檔時優雅降級成 missing，不拋錯也不會卡在 playing', () => {
    const player = fakePlayer();
    player.setOutcome('missing');
    const controller = createOkinawaRailBroadcastController(player.deps);
    assert.equal(controller.play('senagajima'), 'missing');
    assert.deepEqual(controller.getState(), { status: 'missing', id: 'senagajima' });
  });

  it('Autoplay 被瀏覽器攔截時回報 blocked，字幕照常顯示', () => {
    const player = fakePlayer();
    const controller = createOkinawaRailBroadcastController(player.deps);
    controller.play('naha_airport');
    player.handlers[0].onError('blocked');
    assert.deepEqual(controller.getState(), { status: 'blocked', id: 'naha_airport' });
  });

  it('播放中的音檔出錯（404／被擋）會即時降級，並通知訂閱者', () => {
    const player = fakePlayer();
    const controller = createOkinawaRailBroadcastController(player.deps);
    let notified = 0;
    const unsubscribe = controller.subscribe(() => { notified += 1; });
    controller.play('shuri');
    player.handlers[0].onError('missing');
    assert.deepEqual(controller.getState(), { status: 'missing', id: 'shuri' });
    assert.equal(notified, 2, '開始播放與失敗都要通知 React 更新字幕卡');
    unsubscribe();
    controller.play('shuri');
    assert.equal(notified, 2, '取消訂閱後不應再收到通知');
  });

  it('播完後重聽會重新建立播放器（在點擊手勢內同步執行）', () => {
    const player = fakePlayer();
    const controller = createOkinawaRailBroadcastController(player.deps);
    controller.play('makishi');
    player.handlers[0].onEnded();
    assert.equal(controller.replay(), 'playing');
    assert.deepEqual(player.calls, ['makishi', 'makishi']);
  });

  it('stop() 會停掉播放器並回到 idle；沒有播放紀錄時重聽不會亂播', () => {
    const player = fakePlayer();
    const controller = createOkinawaRailBroadcastController(player.deps);
    controller.play('shuri');
    controller.stop();
    controller.stop();
    assert.deepEqual(player.calls, ['shuri', 'shuri:stop']);
    assert.deepEqual(controller.getState(), { status: 'idle', id: null });
    assert.equal(controller.replay(), 'idle');
  });

  it('播放結束後回到 idle，音源已被釋放', () => {
    const player = fakePlayer();
    const controller = createOkinawaRailBroadcastController(player.deps);
    controller.play('makishi');
    player.handlers[0].onEnded();
    assert.deepEqual(controller.getState(), { status: 'idle', id: 'makishi' });
  });
});

describe('ゆいレール 廣播與點擊搭乘同步的接線', () => {
  it('購票手勢內直接觸發廣播，而不是等 useEffect', () => {
    const page = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaIslandPage.tsx'), 'utf8'));
    const buy = page.slice(page.indexOf('const buyRailTicket'));
    const body = buy.slice(0, buy.indexOf('};'));
    assert.match(body, /playOkinawaRailBroadcast\(to\)/, '點擊確認搭乘當下必須同步播放站員廣播');
    assert.ok(
      body.indexOf('playOkinawaRailBroadcast(to)') < body.indexOf('rail.start(from, to'),
      '必須先在手勢內開播，再啟動乘車動畫',
    );
    assert.match(body, /rail\.start\(from, to, \{ audio: broadcast === 'playing' \}\)/,
      '演出長度必須依廣播是否真的開播來決定');
    assert.equal(/useEffect\([^)]*playOkinawaRailBroadcast/.test(page), false, '不可只在 useEffect 裡播放');
  });

  it('乘車畫面提供重聽廣播按鈕，缺檔時顯示雙語字幕提示', () => {
    const overlay = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/rail/OkinawaRailRideOverlay.tsx'), 'utf8'));
    assert.match(overlay, /onReplay/, '字幕卡旁必須有重聽按鈕');
    assert.match(overlay, /okinawa-rail-replay/, '重聽按鈕必須有專屬樣式');
    assert.match(overlay, /onClick=\{onReplay\}/, '重聽必須在點擊事件內直接播放');
    assert.match(overlay, /audioMissing|audioNotice/, '缺檔時必須顯示親切提示');
    const copy = readFileSync(join(ROOT, 'src/components/islands/okinawa/rail/okinawaRailCopy.ts'), 'utf8');
    assert.match(copy, /重聽廣播/);
    assert.match(copy, /尚未放入站員語音檔/);
  });

  it('重聽按鈕直接接上控制器，不使用計時器或延遲播放', () => {
    const overlays = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/rail/OkinawaRailOverlays.tsx'), 'utf8'));
    assert.match(overlays, /onReplay=\{railBroadcast\.replay\}/, '重聽必須直接呼叫控制器');
    assert.equal(/setTimeout\([^)]*replay/.test(overlays), false);
  });
});
