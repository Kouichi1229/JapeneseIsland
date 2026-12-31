import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  LOVE_LIVE_LOCK_LABEL,
  LOVE_LIVE_LOCK_NOTICE,
  REINA_LIVE_MIN_AFFECTION,
  REINA_LIVE_MIN_LEVEL,
  REINA_LIVE_UNLOCK_EVENT_ID,
  isReinaLiveLevelUnlocked,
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
import { loveAffectionLevel, withLoveAffection, withLoveFirstMet } from '@/features/love/selectors/loveProgress';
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

/** Reina 停在指定好感度（不動已看事件與信物）。 */
function reinaWithAffection(affection: number) {
  const base = withLoveFirstMet(createDefaultLoveState(TODAY), 'reina');
  return {
    ...base,
    npcs: {
      ...base.npcs,
      reina: { ...base.npcs.reina, affection, level: loveAffectionLevel(affection) },
    },
  };
}

function anyKeepsakeOnly(npcId: LoveNpcId) {
  return withLoveKeepsakeUnlocked(createDefaultLoveState(TODAY), npcId);
}

describe('Reina 主題曲《夜海のスターライト》Lv.5 解鎖條件', () => {
  it('親密度 Lv.1～Lv.4 一律鎖住點歌', () => {
    assert.equal(isReinaLiveUnlocked(createDefaultLoveState(TODAY)), false);
    assert.equal(isReinaLiveUnlocked(reinaAtLevel(1)), false);
    assert.equal(isReinaLiveUnlocked(reinaAtLevel(4)), false);
    for (const affection of [0, 30, 99, 100, 250, 399]) {
      const locked = reinaWithAffection(affection);
      assert.equal(isReinaLiveLevelUnlocked(locked), false, `好感度 ${affection} 不該開放點歌`);
      assert.equal(isReinaLiveUnlocked(locked), false, `好感度 ${affection} 不該開放點歌`);
    }
    assert.equal(REINA_LIVE_UNLOCK_EVENT_ID, 'reina-heart-lv5');
  });

  it('親密度達到 Lv.5（好感度 400 以上）就開放點歌，不必先跑完告白事件', () => {
    assert.equal(REINA_LIVE_MIN_LEVEL, 5);
    assert.equal(REINA_LIVE_MIN_AFFECTION, 400);
    for (const affection of [400, 451, 500]) {
      const unlocked = reinaWithAffection(affection);
      assert.equal(isReinaLiveLevelUnlocked(unlocked), true, `好感度 ${affection} 應開放點歌`);
      assert.equal(isReinaLiveUnlocked(unlocked), true, `好感度 ${affection} 應開放點歌`);
      assert.deepEqual(unlocked.npcs.reina.viewedHeartEventIds, []);
    }
  });

  it('存檔只寫了 level=5（舊版遷移）時同樣視為已達 Lv.5', () => {
    const base = withLoveFirstMet(createDefaultLoveState(TODAY), 'reina');
    const migrated = { ...base, npcs: { ...base.npcs, reina: { ...base.npcs.reina, affection: 0, level: 5 as LoveIntimacyLevel } } };
    assert.equal(isReinaLiveLevelUnlocked(migrated), true);
    assert.equal(isReinaLiveUnlocked(migrated), true);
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

  it('未達 Lv.5 的按鈕顯示灰階鎖定標籤，點擊時說明 Lv.5 才能開唱', () => {
    assert.match(LOVE_LIVE_LOCK_LABEL, /🔒/);
    assert.match(LOVE_LIVE_LOCK_LABEL, /Lv\.5/);
    assert.match(LOVE_LIVE_LOCK_LABEL, /點歌 Live/);
    assert.match(LOVE_LIVE_LOCK_NOTICE, /レイナ/);
    assert.match(LOVE_LIVE_LOCK_NOTICE, /Lv\.5/);
    assert.match(LOVE_LIVE_LOCK_NOTICE, /專屬演唱會/);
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
  const scenarioPanel = read('src/components/world/love/LoveScenarioPanel.tsx');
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
    assert.match(sandbox, /onLocked: \(\) => setNotice\(t\(LOVE_LIVE_LOCK_NOTICE\)\)/);
    assert.match(sandbox, /liveUnlocked=\{live\.unlocked\}/);
  });

  it('對話視窗未達 Lv.5 時顯示灰階鎖定按鈕，達到 Lv.5 才出現點歌按鈕', () => {
    const button = read('src/components/world/love/LoveLiveRequestButton.tsx');
    assert.match(dialog, /liveUnlocked = false/);
    assert.match(dialog, /liveUnlocked=\{liveUnlocked\}/);
    assert.match(scenarioPanel, /npc\.id === 'reina' && night && onStartLive/);
    assert.match(scenarioPanel, /<LoveLiveRequestButton\n\s*unlocked=\{liveUnlocked\}/);
    assert.match(scenarioPanel, /onLocked=\{\(\) => \{ playLoveSe\('choice_select'\); setPanelNotice\(t\(LOVE_LIVE_LOCK_NOTICE\)\); \}\}/);
    // 鎖定態：灰階禁用樣式、點擊只顯示 Lv.5 說明，不會啟動演唱會。
    assert.match(button, /className="love-live-request is-locked"/);
    assert.match(button, /aria-disabled="true"/);
    assert.match(button, /onClick=\{onLocked\}/);
    assert.match(button, /if \(!unlocked\) \{/);
    assert.match(button, /<GameIcon name="lock" size=\{12\} \/> \{t\(LOVE_LIVE_LOCK_LABEL\)\}/);
    assert.match(button, /<GameIcon name="mic" size=\{13\} \/> \{t\('ライブを聴く（點歌 Live 演唱）'\)\}/);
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
