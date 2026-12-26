import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import { LOVE_STAGE_STAIR } from '@/data/love/island';
import { buildKeepsakeModel, keepsakeSlotPosition } from '@/components/world/keepsakeModels';
import { getLoveGroundHeight } from '@/components/world/love/loveLayout';
import { loveStageStairHeight } from '@/features/love/selectors/loveTerrainRules';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const HEAD_CENTER: [number, number, number] = [0, 1.02, 0];
const HEAD_RADIUS = 0.42;
const BODY_HEIGHT = 1.45;
const COAT_SURFACE_Z = 0.17;

describe('參道石階前：不再有白色半圓異物', () => {
  it('石階扶手柱只在頂端加銅球，階梯口（index 0）的白球已移除', () => {
    const terrain = read('src/components/world/love/LoveTerrain.tsx');
    assert.doesNotMatch(terrain, /index === 0 \|\| index === 6/);
    assert.match(terrain, /\{index === 6 && \(/);
    assert.equal((terrain.match(/<sphereGeometry args=\{\[0\.095, 10, 8\]\}/g) ?? []).length, 1);
  });
});

describe('舞台側木階梯路燈：完整立在階梯外側平地', () => {
  it('路燈 X 座標退到階梯（24.2～27.4）外側至少 0.6m', () => {
    const source = read('src/components/world/love/LoveZoneMarketStage.tsx');
    const block = source.slice(source.indexOf('const STAGE_LAMPS'), source.indexOf('export function LoveMarketZone'));
    const xs = [...block.matchAll(/position: \[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)]
      .map((match) => Number(match[1]));
    assert.equal(xs.length, 2);
    assert.ok(xs[0] >= LOVE_STAGE_STAIR.maxX + 0.6, `路燈 X=${xs[0]} 仍插進階梯`);
    assert.ok(xs[1] >= LOVE_STAGE_STAIR.maxX + 0.6);
  });

  it('燈柱所在位置是階梯外平地，底座貼齊地面高度', () => {
    const stairHeight = loveStageStairHeight(28.4, -18);
    assert.equal(stairHeight, null, '路燈位置不應落在階梯踏面上');
    const ground = getLoveGroundHeight(28.4, -18);
    assert.ok(Math.abs(ground - 0.5) < 0.01, `路燈底座地面高度為 ${ground}`);
    const source = read('src/components/world/love/LoveZoneMarketStage.tsx');
    assert.match(source, /position: \[28\.4, 0\.5, -18\]/);
  });
});

describe('結緣神社搖鈴：改用 public/ 內真實音檔', () => {
  it('playSuzuBell 直接播放 shrine-bell.mp3，不再合成振盪器鈴聲', () => {
    const sound = read('src/utils/soundEffects.ts');
    const block = sound.slice(sound.indexOf('export function playSuzuBell'), sound.indexOf('/** 按鈕點擊'));
    assert.match(block, /if \(!isSoundEnabled\(\)\) return;/);
    assert.match(block, /playRecordedClip\(SHRINE_RECORDINGS\.bell/);
    assert.doesNotMatch(block, /tone\(|noiseBurst\(/, '仍使用 Web Audio 合成音');
    assert.doesNotMatch(sound, /function synthSuzuBell/, '合成搖鈴函式應已移除');
  });

  it('playRecordedClip 用 HTMLAudioElement，且音檔存在於 public/audio/shrine', () => {
    const recorded = read('src/features/audio/recorded/recordedSound.ts');
    assert.match(recorded, /export function playRecordedClip/);
    const block = recorded.slice(recorded.indexOf('export function playRecordedClip'));
    assert.match(block, /audio\.play\(\)/);
    assert.doesNotMatch(block, /unlockAudioContext|tone\(|oscillator/i, '真實音檔播放器不應建立合成音');
    assert.match(recorded, /bell: '\/audio\/shrine\/shrine-bell\.mp3'/);
    assert.ok(read('public/audio/shrine/shrine-bell.mp3'));
  });
});

describe('Ren 小太陽玻璃風鈴：掛在腰側外側，不穿模', () => {
  it('掛載點往外、往前推，整顆玻璃球與短冊懸在手臂外側', () => {
    const slot = keepsakeSlotPosition('ren', HEAD_CENTER, HEAD_RADIUS, BODY_HEIGHT);
    const box = new THREE.Box3().setFromObject(buildKeepsakeModel('ren', HEAD_RADIUS, BODY_HEIGHT).root);
    const innerX = slot.position[0] + box.min.x;
    assert.ok(slot.position[0] >= BODY_HEIGHT * 0.36, `Ren X=${slot.position[0]} 仍貼在腰際`);
    assert.ok(slot.position[2] >= BODY_HEIGHT * 0.06, 'Ren 應往前方推離衣服');
    assert.ok(innerX >= BODY_HEIGHT * 0.25, `風鈴內緣 X=${innerX} 仍插進身體或袖子`);
    assert.ok(slot.position[2] + box.max.z > COAT_SURFACE_Z, '風鈴前緣仍埋在衣料內');
    assert.ok(slot.rotation[1] < 0, '風鈴應向外側轉，避免光芒尖角切進大腿');
  });

  it('風鈴高度落在腰側，不會蓋到頭或掉到地上', () => {
    const slot = keepsakeSlotPosition('ren', HEAD_CENTER, HEAD_RADIUS, BODY_HEIGHT);
    const box = new THREE.Box3().setFromObject(buildKeepsakeModel('ren', HEAD_RADIUS, BODY_HEIGHT).root);
    const top = slot.position[1] + box.max.y;
    const bottom = slot.position[1] + box.min.y;
    assert.ok(top < BODY_HEIGHT * 0.62, `風鈴頂端 ${top} 太高`);
    assert.ok(bottom > 0.15, `風鈴底端 ${bottom} 會碰地`);
  });
});
