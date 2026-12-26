import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  canStartLoveHeartEvent,
  canTriggerLoveEvent,
  isLoveEventQueueLocked,
  loveForegroundOverlay,
  LOVE_OVERLAY_Z_INDEX,
  type LoveEventQueueSnapshot,
} from '@/features/love/selectors/loveEventQueue';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const SANDBOX = read('src/components/world/love/LoveIslandSandbox.tsx');
const EVENT_LAYER = read('src/components/world/love/LoveIslandEventLayer.tsx');
const KEEPSAKE_MODAL = read('src/components/world/love/KeepsakeRewardModal.tsx');
const LIVE_STAGE_HOOK = read('src/features/love/hooks/useLoveLiveStage.ts');
const LOVE_CSS = read('src/styles/love.css');

const idle: LoveEventQueueSnapshot = {
  keepsakeRewardOpen: false,
  heartEventOpen: false,
  dialogOpen: false,
  liveShowOpen: false,
};

describe('定情信物彈窗與心動劇場事件佇列互斥', () => {
  it('祝賀彈窗開啟即上鎖，即使畫面上沒有其他前景也不得觸發新事件', () => {
    const locked: LoveEventQueueSnapshot = { ...idle, keepsakeRewardOpen: true };
    assert.equal(isLoveEventQueueLocked(locked), true);
    assert.equal(canTriggerLoveEvent(locked), false);
    assert.equal(canStartLoveHeartEvent(locked), false);
    assert.equal(loveForegroundOverlay(locked), 'keepsake-reward');
  });

  it('彈窗關閉且畫面乾淨後才放行下一場心動劇場與 NPC 互動', () => {
    assert.equal(isLoveEventQueueLocked(idle), false);
    assert.equal(canTriggerLoveEvent(idle), true);
    assert.equal(loveForegroundOverlay(idle), null);
  });

  it('任何既存前景（對話、雷達、御神籤、漂流瓶、名片、Live、劇場）都會擋住佇列', () => {
    const overlays: Partial<LoveEventQueueSnapshot>[] = [
      { heartEventOpen: true },
      { dialogOpen: true },
      { liveShowOpen: true },
      { radarOpen: true },
      { omikujiOpen: true },
      { bottleOpen: true },
      { profileOpen: true },
    ];
    for (const overlay of overlays) {
      const snapshot = { ...idle, ...overlay };
      assert.equal(canTriggerLoveEvent(snapshot), false, JSON.stringify(overlay));
      assert.notEqual(loveForegroundOverlay(snapshot), null);
    }
  });

  it('同時開啟時以祝賀彈窗為最上層，其次才是心動劇場', () => {
    const both: LoveEventQueueSnapshot = { ...idle, keepsakeRewardOpen: true, heartEventOpen: true };
    assert.equal(loveForegroundOverlay(both), 'keepsake-reward');
    assert.equal(loveForegroundOverlay({ ...idle, heartEventOpen: true, dialogOpen: true }), 'heart-event');
  });

  it('祝賀彈窗 z-index 嚴格高於劇場（120）與所有對話遮罩（70）', () => {
    assert.ok(LOVE_OVERLAY_Z_INDEX['keepsake-reward'] > LOVE_OVERLAY_Z_INDEX['heart-event']);
    assert.ok(LOVE_OVERLAY_Z_INDEX['keepsake-reward'] > LOVE_OVERLAY_Z_INDEX['dialog']);
    assert.ok(LOVE_OVERLAY_Z_INDEX['keepsake-reward'] > LOVE_OVERLAY_Z_INDEX['live-show']);
    assert.ok(LOVE_OVERLAY_Z_INDEX['live-show'] > LOVE_OVERLAY_Z_INDEX['dialog']);
  });

  it('三個離開路徑共用同一份清理函式（彈窗、劇場、Live 全部歸零）', () => {
    assert.match(
      SANDBOX,
      /const dismissKeepsakeReward = useCallback\(\(equip: boolean\) => \{[\s\S]*?setKeepsakeReward\(null\);[\s\S]*?setActiveHeartEvent\(null\);/,
    );
    // 定義 1 處＋「立刻戴上／稍後再說」2 處呼叫，右上角 X 走同一顆 onDismissKeepsake。
    assert.equal((SANDBOX.match(/dismissKeepsakeReward\(/g) ?? []).length, 2);
    assert.equal((SANDBOX.match(/dismissKeepsakeReward = useCallback/g) ?? []).length, 1);
  });

  it('沙盒用 canTriggerLoveEvent 擋住下一場劇場，並用佇列鎖擋住新的 NPC 對話', () => {
    assert.match(SANDBOX, /const queue = \{/);
    assert.match(SANDBOX, /keepsakeRewardOpen: keepsakeOpen/);
    assert.match(SANDBOX, /canStart: canTriggerLoveEvent\(queue\)/);
    const autoStart = readFileSync(join(__dirname, '../../components/world/love/useLoveHeartEventAutoStart.ts'), 'utf8');
    assert.match(autoStart, /if \(!canStart \|\| !profileReady\) return;/);
    assert.match(SANDBOX, /const queueLocked = isLoveEventQueueLocked\(queue\);/);
    assert.match(SANDBOX, /if \(queueLocked\) return;/);
  });

  it('祝賀彈窗與卡拉 OK 歌詞條都掛在事件層，且關閉時會停掉 Live 與語音', () => {
    assert.match(EVENT_LAYER, /LOVE_OVERLAY_Z_INDEX\['keepsake-reward'\]/);
    assert.match(EVENT_LAYER, /!keepsakeReward && <ReinaKaraokeOverlay/);
    assert.match(SANDBOX, /stopLoveVoice\(\);\n    live\.stop\(\);/);
    assert.match(SANDBOX, /onEquipKeepsake=\{\(\) => dismissKeepsakeReward\(true\)\}/);
    assert.match(SANDBOX, /onDismissKeepsake=\{\(\) => dismissKeepsakeReward\(false\)\}/);
  });

  it('彈窗元件接受高層級 zIndex，CSS 也把遮罩鎖在 200 且高於劇場 120', () => {
    assert.match(KEEPSAKE_MODAL, /zIndex \? \{ zIndex \} : undefined/);
    assert.match(LOVE_CSS, /\.keepsake-reward-backdrop \{\n(?:.|\n)*?z-index: 200;/);
    assert.match(LOVE_CSS, /\.love-heart-event \{\n(?:.|\n)*?z-index: 120;/);
  });

  it('Live 演出同樣被事件佇列互斥：祝賀彈窗或前景開啟時不得開唱', () => {
    assert.match(LIVE_STAGE_HOOK, /if \(keepsakeOpen \|\| heartEventOpen\) return;/);
    assert.match(LIVE_STAGE_HOOK, /if \(!night \|\| stagePlayed\.current \|\| active \|\| keepsakeOpen \|\| blocked\) return;/);
    assert.match(LIVE_STAGE_HOOK, /if \(keepsakeOpen\) stop\(\);/);
  });
});
