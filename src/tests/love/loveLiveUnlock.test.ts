import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  LOVE_LIVE_LOCK_HINT,
  REINA_LIVE_UNLOCK_EVENT_ID,
  isReinaLiveUnlockEvent,
  isReinaLiveUnlocked,
} from '@/features/love/selectors/loveLiveUnlock';
import {
  LOVE_CHEER_DURATION_MS,
  LOVE_CHEER_IDLE,
  loveCheerRemainingMs,
  withLoveCheerStarted,
  withLoveCheerStopped,
} from '@/features/love/selectors/loveCheer';
import { createDefaultLoveState } from '@/features/love/persistence/loveStorage';
import { withLoveAffection, withLoveFirstMet } from '@/features/love/selectors/loveProgress';
import { withLoveHeartEventViewed } from '@/features/love/selectors/loveHeartEvents';
import { withLoveKeepsakeUnlocked } from '@/features/love/selectors/keepsakes';
import { LOVE_NPC_IDS, type LoveIntimacyLevel, type LoveNpcId } from '@/features/love/types';

const TODAY = '2026-06-01';
const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

/** 推進到指定親密度並依序看完 Lv.1～Lv.`topLevel` 的事件。 */
function reinaAtLevel(topLevel: LoveIntimacyLevel) {
  let state = withLoveAffection(withLoveFirstMet(createDefaultLoveState(TODAY), 'reina'), 'reina', 80);
  for (let level = 1; level <= topLevel; level += 1) {
    state = withLoveHeartEventViewed(state, 'reina', `reina-heart-lv${level}`);
  }
  return state;
}

function anyKeepsakeOnly(npcId: LoveNpcId) {
  return withLoveKeepsakeUnlocked(createDefaultLoveState(TODAY), npcId);
}

describe('Reina 主題曲《夜海のスターライト》Lv.5 解鎖條件', () => {
  it('尚未看過 Reina Lv.5 告白事件時一律鎖住點歌', () => {
    assert.equal(isReinaLiveUnlocked(createDefaultLoveState(TODAY)), false);
    assert.equal(isReinaLiveUnlocked(reinaAtLevel(1)), false);
    assert.equal(isReinaLiveUnlocked(reinaAtLevel(4)), false);
    assert.equal(REINA_LIVE_UNLOCK_EVENT_ID, 'reina-heart-lv5');
  });

  it('看完 reina-heart-lv5 後永久解鎖，可無限次重複點歌', () => {
    const cleared = reinaAtLevel(5);
    assert.equal(isReinaLiveUnlocked(cleared), true);
    // 同一天再看一次事件不會把解鎖狀態洗掉。
    assert.equal(isReinaLiveUnlocked(withLoveHeartEventViewed(cleared, 'reina', 'reina-heart-lv5')), true);
  });

  it('只寫入 unlockedKeepsakes（舊存檔遷移或先取得信物）也算已通關', () => {
    assert.equal(isReinaLiveUnlocked(anyKeepsakeOnly('reina')), true);
  });

  it('其他角色的 Lv.5 解鎖不會誤開 Reina 的主題曲', () => {
    for (const npcId of LOVE_NPC_IDS) {
      if (npcId === 'reina') continue;
      assert.equal(isReinaLiveUnlocked(anyKeepsakeOnly(npcId)), false, `${npcId} 不應解鎖 Reina 主題曲`);
    }
  });

  it('未解鎖提示明確寫出 Lv.5 告白事件與曲名', () => {
    assert.match(LOVE_LIVE_LOCK_HINT, /🔒/);
    assert.match(LOVE_LIVE_LOCK_HINT, /Reina Lv\.5/);
    assert.match(LOVE_LIVE_LOCK_HINT, /滿溢紅心告白事件/);
    assert.match(LOVE_LIVE_LOCK_HINT, /夜海のスターライト/);
  });

  it('只有 Reina Lv.5 告白劇場結束後才會自動接上主題曲', () => {
    assert.equal(isReinaLiveUnlockEvent('reina', 5), true);
    assert.equal(isReinaLiveUnlockEvent('reina', 4), false);
    assert.equal(isReinaLiveUnlockEvent('reina', 1), false);
    for (const npcId of LOVE_NPC_IDS) {
      if (npcId === 'reina') continue;
      assert.equal(isReinaLiveUnlockEvent(npcId, 5), false, `${npcId} Lv.5 不應自動開唱`);
    }
  });
});

describe('點歌解鎖接線：對話、舞台與解鎖提示', () => {
  const hook = read('src/features/love/hooks/useLoveLiveStage.ts');
  const sandbox = read('src/components/world/love/LoveIslandSandbox.tsx');
  const dialog = read('src/components/world/love/LoveNpcDialog.tsx');
  const modalStack = read('src/components/world/love/LoveIslandModalStack.tsx');

  it('Live Hook 在 request 與 enterStageZone 兩條入口都檢查解鎖條件', () => {
    assert.match(hook, /const unlocked = isReinaLiveUnlocked\(state\);/);
    assert.match(hook, /if \(!unlockedRef\.current\) \{/);
    assert.match(hook, /lockedCallback\.current\?\.\(\);/);
    // 未解鎖時不得消耗「本場只自動開唱一次」的額度，解鎖後仍能自動開唱。
    assert.match(hook, /if \(!unlockedRef\.current\) \{[\s\S]*return;[\s\S]*stagePlayed\.current = true;/);
  });

  it('心動劇場播放期間嚴禁開唱，結束後才由 afterHeartEvent 排入等待', () => {
    // 舊行為：偵測到 heartEventNpcId／Level 就立刻 start，已移除。
    assert.ok(!/heartEventNpcId|heartEventLevel/.test(hook), '劇場開始時不得提前開唱');
    assert.match(hook, /heartEventOpen: boolean;/);
    assert.match(hook, /if \(keepsakeOpen \|\| heartEventOpen\) return;/);
    assert.match(hook, /const afterHeartEvent = useCallback\(\(event: \{ npcId: LoveNpcId; level: LoveIntimacyLevel \}\) => \{/);
    assert.match(hook, /if \(!isReinaLiveUnlockEvent\(event\.npcId, event\.level\)\) return;/);
    assert.match(hook, /setPendingEncore\(true\);/);
    // 劇場、祝賀彈窗或其他前景仍開啟時必須繼續等待。
    assert.match(hook, /if \(!pendingEncore \|\| heartEventOpen \|\| keepsakeOpen \|\| blocked\) return;/);
    assert.match(hook, /start\('heart-event'\)/);
    assert.match(hook, /pendingEncore,/);
  });

  it('沙盒在劇場完全關閉後才呼叫 afterHeartEvent，並把待辦視為前景', () => {
    assert.match(sandbox, /heartEventOpen: Boolean\(activeHeartEvent\),/);
    assert.match(sandbox, /liveShowOpen: live\.active \|\| live\.pendingEncore,/);
    assert.match(sandbox, /live\.afterHeartEvent\(event\);/);
    // 呼叫點必須在 markHeartEventViewed 之後、導演模式重播不觸發。
    assert.match(sandbox, /love\.markHeartEventViewed\(event\.npcId, event\.id\);[\s\S]*live\.afterHeartEvent\(event\);/);
    assert.match(sandbox, /if \(event\.rewardKeepsake && love\.unlockKeepsake\(event\.rewardKeepsake\)\) \{/);
  });

  it('沙盒把戀愛島存檔交給 Live Hook，並以優雅提示回報鎖住狀態', () => {
    assert.match(sandbox, /state: love\.state,/);
    assert.match(sandbox, /onLocked: \(\) => setNotice\(t\(LOVE_LIVE_LOCK_HINT\)\)/);
    assert.match(sandbox, /liveUnlocked=\{live\.unlocked\}/);
  });

  it('對話視窗未解鎖時顯示鎖頭提示，解鎖後才出現點歌按鈕', () => {
    assert.match(dialog, /liveUnlocked = false/);
    assert.match(dialog, /liveUnlocked\n\s*\? <button/);
    assert.match(dialog, /<p className="love-live-locked">\{t\(LOVE_LIVE_LOCK_HINT\)\}<\/p>/);
    assert.match(dialog, /npc\.id === 'reina' && night && onStartLive/);
    assert.match(modalStack, /liveUnlocked=\{liveUnlocked\}/);
  });
});

describe('打 Call 應援狀態切換', () => {
  it('點擊一次啟動 6 秒應援，重複點擊會延長結束時間', () => {
    assert.equal(LOVE_CHEER_DURATION_MS, 6000);
    const first = withLoveCheerStarted(1_000);
    assert.equal(first.active, true);
    assert.equal(first.expiresAt, 7_000);
    const extended = withLoveCheerStarted(4_000);
    assert.equal(extended.expiresAt, 10_000);
    assert.ok(extended.expiresAt > first.expiresAt);
  });

  it('停止應援與剩餘時間計算都能安全回退', () => {
    assert.deepEqual(withLoveCheerStopped(), LOVE_CHEER_IDLE);
    assert.equal(LOVE_CHEER_IDLE.active, false);
    assert.equal(loveCheerRemainingMs(withLoveCheerStarted(0), 2_500), 3_500);
    assert.equal(loveCheerRemainingMs(withLoveCheerStarted(0), 9_000), 0);
    assert.equal(loveCheerRemainingMs(LOVE_CHEER_IDLE, 500), 0);
  });

  it('Live Hook 只在演唱中允許應援，結束演唱會自動收手', () => {
    const hook = read('src/features/love/hooks/useLoveLiveStage.ts');
    assert.match(hook, /const cheerNow = useCallback\(\(\) => \{/);
    assert.match(hook, /if \(!active\) return;/);
    assert.match(hook, /setCheer\(withLoveCheerStarted\(Date\.now\(\)\)\)/);
    assert.match(hook, /window\.setTimeout\(\(\) => \{[\s\S]*setCheer\(withLoveCheerStopped\(\)\)[\s\S]*LOVE_CHEER_DURATION_MS/);
    assert.match(hook, /cheering: cheer\.active/);
  });

  it('應援狀態一路傳到玩家 3D 小人的右手螢光棒', () => {
    const sandbox = read('src/components/world/love/LoveIslandSandbox.tsx');
    const scene = read('src/components/world/love/LoveIslandScene.tsx');
    const actor = read('src/components/world/love/LovePlayerActor.tsx');
    const model = read('src/components/world/CharacterModel.tsx');
    const body = read('src/components/world/character/ChibiBody.tsx');
    const overlay = read('src/components/world/love/ReinaKaraokeOverlay.tsx');
    const eventLayer = read('src/components/world/love/LoveIslandEventLayer.tsx');

    assert.match(sandbox, /cheering=\{live\.cheering\}/);
    assert.match(sandbox, /onCheer=\{live\.cheer\}/);
    assert.match(eventLayer, /cheering=\{cheering\}/);
    assert.match(eventLayer, /onCheer=\{onCheer\}/);
    assert.match(scene, /cheering=\{cheering\}/);
    assert.match(actor, /penlightCheer=\{cheering\}/);
    assert.match(model, /penlightCheer\?: boolean;/);
    assert.match(body, /PENLIGHT_ARM_RAISE \+ Math\.sin\(time \* 6\.4\) \* PENLIGHT_ARM_SWING/);
    assert.match(body, /<PenlightAttachment handRef=\{rightHandPoint\} active=\{penlightCheer\} \/>/);
    assert.match(overlay, /✨ 揮舞星光應援（打 Call）/);
    assert.match(overlay, /✨ 應援中！紫光螢光棒揮舞中/);
    assert.match(overlay, /aria-pressed=\{cheering\}/);
    assert.match(overlay, /love-karaoke-cheer \$\{cheering \? 'is-active' : ''\}/);
  });

  it('舉手角度讓手臂留在 Q 版大頭輪廓外側，螢光棒不會穿過臉頰', () => {
    const model = read('src/components/world/CharacterModel.tsx');
    const penlight = read('src/components/world/PenlightAttachment.tsx');
    const raise = Number(/export const PENLIGHT_ARM_RAISE = (-?[\d.]+);/.exec(penlight)?.[1]);
    const swing = Number(/export const PENLIGHT_ARM_SWING = ([\d.]+);/.exec(penlight)?.[1]);
    assert.ok(Number.isFinite(raise) && Number.isFinite(swing));
    // 骨架比例取自 CharacterModel：肩樞紐 (0.125H, 0.47H)、臂長約 0.24H。
    const height = 1.45;
    const shoulderX = height * 0.125;
    const shoulderY = height * 0.47;
    const armLength = height * 0.24;
    const headRadius = 0.34;
    for (const angle of [raise - swing, raise, raise + swing]) {
      const handX = -shoulderX - Math.cos(angle) * armLength;
      const handY = shoulderY - Math.sin(angle) * armLength;
      assert.ok(handX < -headRadius, `舉手角度 ${angle.toFixed(2)} 讓手掌陷進頭部（x=${handX.toFixed(3)}）`);
      assert.ok(handY > shoulderY + armLength * 0.6, `舉手角度 ${angle.toFixed(2)} 抬得不夠高（y=${handY.toFixed(3)}）`);
    }
  });

  it('螢光棒是紫羅蘭霓虹發光燈管，且卸載時釋放 GPU 資源', () => {
    const penlight = read('src/components/world/PenlightAttachment.tsx');
    assert.match(penlight, /export const LOVE_PENLIGHT_GLOW = '#c084fc';/);
    assert.match(penlight, /emissive: LOVE_PENLIGHT_GLOW/);
    assert.match(penlight, /emissiveIntensity: 2\.4/);
    assert.equal(new THREE.Color('#c084fc').getHex(), 0xc084fc);
    assert.match(penlight, /disposeKeepsakeObject\(built\.root\)/);
    assert.match(read('src/components/world/keepsakeMaterials.ts'), /child\.geometry\.dispose\(\)/);
    assert.match(read('src/components/world/keepsakeMaterials.ts'), /material\.dispose\(\)/);
  });
});
