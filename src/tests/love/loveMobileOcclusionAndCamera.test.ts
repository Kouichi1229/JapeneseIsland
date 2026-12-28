import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { resolveLoveCameraPose } from '../../features/love/selectors/loveCameraCollision';
import {
  loveTheaterCameraLimits,
  loveTheaterSceneFor,
} from '../../features/love/selectors/loveTheaterScene';
import { LOVE_DATE_SPOTS } from '../../data/love/heartEventStages';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

function poseFor(npcId: 'haru' | 'ren') {
  const spot = LOVE_DATE_SPOTS[npcId];
  const center = { x: (spot.x + spot.player.x) / 2, z: (spot.z + spot.player.z) / 2 };
  const limits = loveTheaterCameraLimits(loveTheaterSceneFor(npcId), center);
  const desired = { x: spot.x + 2, z: spot.z + 6.5 };
  const baseDistance = Math.hypot(desired.x - center.x, desired.z - center.z);
  return {
    center,
    spot,
    limits,
    pose: resolveLoveCameraPose({
      anchor: center,
      desired,
      npc: spot,
      minNpcDistance: 2.6,
      maxDistance: baseDistance * 1.6,
      ...limits,
    }),
  };
}

describe('心動劇場鏡頭碰撞避讓', () => {
  it('花田涼亭：鏡頭留在屋簷外，且與 NPC 保持最小距離', () => {
    const { center, spot, pose } = poseFor('haru');
    assert.equal(pose.clear, true);
    assert.ok(Math.hypot(pose.x - center.x, pose.z - center.z) >= 6.2 - 0.001);
    assert.ok(Math.hypot(pose.x - spot.x, pose.z - spot.z) >= 2.6 - 0.001);
  });

  it('風鈴工坊：鏡頭不穿出四面牆', () => {
    const { limits, pose } = poseFor('ren');
    assert.equal(pose.clear, true);
    assert.ok(limits.bounds);
    assert.ok(pose.x >= limits.bounds.minX && pose.x <= limits.bounds.maxX);
    assert.ok(pose.z >= limits.bounds.minZ && pose.z <= limits.bounds.maxZ);
  });

  it('無遮擋時保留原本鏡頭位置', () => {
    const pose = resolveLoveCameraPose({
      anchor: { x: 0, z: 0 },
      desired: { x: 0, z: 6 },
      npc: { x: 0, z: 1 },
    });
    assert.equal(pose.clear, true);
    assert.equal(pose.x, 0);
    assert.equal(pose.z, 6);
  });
});

describe('手機遮擋修復的 UI 契約', () => {
  it('戀愛島 HUD 預設收合成膠囊，展開才顯示區域與 Voice Credit', () => {
    const hud = read('src/components/world/love/LoveHud.tsx');
    assert.match(hud, /useState\(false\)/);
    assert.match(hud, /is-collapsed/);
    assert.match(hud, /aria-expanded=\{expanded\}/);
    assert.match(hud, /aria-controls="love-hud-details"/);
    assert.match(hud, /\{expanded && <div id="love-hud-details"/);
    assert.match(hud, /\{expanded && <div id="love-hud-details"[\s\S]*<LoveVoiceCredit compact \/>/);
  });

  it('初次見面卡在手機上一屏顯示，立繪底部小字完整換行置中', () => {
    const dialog = read('src/components/world/love/LoveNpcDialog.tsx');
    const css = read('src/styles/love.css');
    assert.match(dialog, /is-first-meeting/);
    assert.match(css, /\.love-dialog\.is-first-meeting \{[\s\S]*?max-height: calc\(100dvh - 12px\)[\s\S]*?overflow: hidden/);
    assert.match(css, /\.love-dialog\.is-first-meeting \.love-portrait-tag \{[\s\S]*?left: 6px[\s\S]*?right: 6px[\s\S]*?text-align: center/);
    assert.match(css, /\.love-dialog\.is-first-meeting \.love-dialog-text \{[\s\S]*?text-align: center/);
  });

  it('沖繩資訊卡與關卡列在手機可收合', () => {
    const header = read('src/components/islands/okinawa/OkinawaStageHeader.tsx');
    const levels = read('src/components/islands/okinawa/OkinawaLevelList.tsx');
    assert.match(header, /useMobileViewport/);
    assert.match(header, /okinawa-collapse-toggle/);
    assert.match(header, /aria-expanded=\{open\}/);
    assert.match(levels, /okinawa-levels-toggle/);
    assert.match(levels, /okinawa-levels is-collapsed/);
    assert.match(levels, /aria-controls="okinawa-level-list"/);
  });
});
