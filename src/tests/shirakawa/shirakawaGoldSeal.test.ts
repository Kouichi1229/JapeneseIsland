import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SOUVENIR_IDS } from '@/data/islandShops';
import {
  SHIRAKAWA_GOLD_SEAL_SOUVENIR,
  SHIRAKAWA_GOSHUIN_SOUVENIR,
  SHIRAKAWA_PASSPORT_SOUVENIRS,
} from '@/data/shirakawa/passport';
import { SHIRAKAWA_CERTIFICATE_SOUVENIR_ID } from '@/data/shirakawa/stamps';
import { SHIRAKAWA_PAVILION_EAVE_Y } from '@/data/shirakawa/worldProps';
import { createDefaultProgress } from '@/features/progress/persistence/progressMigration';
import { applySouvenirGrant } from '@/features/progress/selectors/progressSelectors';
import {
  hasShirakawaCertificate,
  hasShirakawaGoldSeal,
} from '@/features/shirakawa/engine/shirakawaCertificate';
import {
  SHIRAKAWA_GOLD_SEAL_BOUNCE_MAX,
  SHIRAKAWA_GOLD_SEAL_COIN_REWARD,
  SHIRAKAWA_GOLD_SEAL_HOLD,
  SHIRAKAWA_GOLD_SEAL_PARTICLE_COUNT,
  SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS,
  shirakawaGoldSealBounce,
  shirakawaGoldSealClearanceTopY,
  shirakawaGoldSealHoldPose,
  shirakawaGoldSealParticles,
  shirakawaGoldSealReveal,
  shirakawaGoldSealShowcaseCamera,
  shirakawaGoldSealShowcaseDone,
  shirakawaGoldSealSpin,
} from '@/features/shirakawa/engine/shirakawaGoldSealShowcase';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;
const hasChinese = (value: string) => HAN.test(value) && !KANA.test(value);

describe('金色合掌達人印章頒獎演出', () => {
  it('展示期 3.5 秒、首通 200 金幣，結束後自動收掉', () => {
    assert.equal(SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS, 3.5);
    assert.equal(SHIRAKAWA_GOLD_SEAL_COIN_REWARD, 200);
    assert.equal(shirakawaGoldSealShowcaseDone(0), false);
    assert.equal(shirakawaGoldSealShowcaseDone(3.4), false);
    assert.equal(shirakawaGoldSealShowcaseDone(3.5), true);
  });

  it('鏡頭從跟隨機位平滑拉近到玩家正面，並平視胸口與臉部', () => {
    const start = shirakawaGoldSealShowcaseCamera(0, 1.5, 0, -2);
    const end = shirakawaGoldSealShowcaseCamera(3.5, 1.5, 0, -2);
    const dx = end.position[0] - 1.5;
    const dz = end.position[2] - (-2);
    assert.ok(Math.abs(Math.hypot(dx, dz) - 2.9) < 1e-6);
    assert.ok(end.position[2] < start.position[2]);
    assert.ok(end.position[1] < start.position[1]);
    assert.equal(end.target[0], 1.5);
    assert.equal(end.target[2], -2);
    assert.equal(end.facingYaw, 0);
    assert.equal(end.target[1], 0.95);
    // 平視取景：鏡頭高度只比注視點高一點，不會仰角拍到木亭屋頂。
    assert.ok(end.position[1] - end.target[1] < 0.2);
    assert.ok(end.position[1] < 1.4);
  });

  it('開心小跳躍從 0 起跳、中途離地、落地歸零', () => {
    assert.equal(shirakawaGoldSealBounce(0), 0);
    assert.ok(shirakawaGoldSealBounce(0.22) > 0.05);
    assert.equal(shirakawaGoldSealBounce(SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS), 0);
  });

  it('印章在雙手之間浮現，定位在胸口前方並微微向前傾', () => {
    assert.equal(shirakawaGoldSealReveal(0), 0);
    assert.equal(shirakawaGoldSealReveal(0.6), 1);
    assert.ok(shirakawaGoldSealSpin(1) > shirakawaGoldSealSpin(0));
    const hold = shirakawaGoldSealHoldPose(0.6);
    assert.ok(Math.abs(hold.position[1] - SHIRAKAWA_GOLD_SEAL_HOLD.height) < 1e-9);
    assert.equal(hold.position[1], 0.85);
    assert.equal(hold.position[2], 0.38);
    assert.equal(hold.position[0], 0);
    assert.ok(hold.rotation[0] < 0, '捧在胸前要微微向前傾');
    // 浮現前先沉在胸口下方，再升到定位。
    assert.ok(shirakawaGoldSealHoldPose(0).position[1] < hold.position[1]);
  });

  it('印章最高點（含跳躍）永遠低於木亭屋簷，不會插穿亭頂', () => {
    assert.equal(SHIRAKAWA_GOLD_SEAL_BOUNCE_MAX, 0.11);
    const top = shirakawaGoldSealClearanceTopY();
    assert.ok(top < SHIRAKAWA_PAVILION_EAVE_Y, '印章頂端必須留在亭子屋簷下');
    assert.ok(SHIRAKAWA_PAVILION_EAVE_Y - top > 0.5, '要留足淨空，不會擦到亭頂');
    // 舊版把印章高舉過頭（手部錨點 + 0.42m）會超過 2m 的屋簷，這裡守住新高度。
    assert.ok(top < 1.5);
  });

  it('金粉與雪花粒子數量固定，結束時全部淡出', () => {
    assert.equal(SHIRAKAWA_GOLD_SEAL_PARTICLE_COUNT, 24);
    const mid = shirakawaGoldSealParticles(1.4);
    assert.equal(mid.length, SHIRAKAWA_GOLD_SEAL_PARTICLE_COUNT);
    assert.equal(mid.filter((particle) => particle.kind === 'star').length, SHIRAKAWA_GOLD_SEAL_PARTICLE_COUNT / 2);
    assert.equal(mid.filter((particle) => particle.kind === 'snow').length, SHIRAKAWA_GOLD_SEAL_PARTICLE_COUNT / 2);
    for (const particle of mid) {
      assert.ok(particle.opacity > 0.2);
      assert.ok(Math.abs(particle.x) < 2);
      assert.ok(particle.y > 0.9 && particle.y < 2.9);
    }
    const finished = shirakawaGoldSealParticles(SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS);
    assert.equal(finished.every((particle) => particle.opacity === 0), true);
  });
});

describe('任務 A：頒獎演出把印章捧在胸口，不再插穿木亭屋頂', () => {
  it('3D 印章改讀胸前姿態，玩家換成 hold 姿勢，亭簷高度只有一份來源', () => {
    const showcase = read('src/components/islands/shirakawa/ShirakawaGoldSealShowcase.tsx');
    assert.match(showcase, /shirakawaGoldSealHoldPose\(elapsed\)/);
    assert.equal(/cheerHandsRef/.test(showcase), false, '印章不再跟著頭頂的雙手錨點');

    const player = read('src/components/islands/shirakawa/ShirakawaPlayer.tsx');
    assert.match(player, /pose=\{showcase \? 'hold' : 'none'\}/);
    assert.equal(/cheerHandsRef/.test(player), false);

    const chibi = read('src/components/world/character/ChibiBody.tsx');
    assert.match(chibi, /const HOLD_ARM_ANGLE = /);
    assert.match(chibi, /pose === 'hold'/);
    assert.match(chibi, /targetZ = limb\.side \* HOLD_ARM_ANGLE;/);

    const buildings = read('src/components/islands/shirakawa/shirakawaBuildings.tsx');
    assert.match(buildings, /SHIRAKAWA_PAVILION_EAVE_Y/);
  });
});

describe('白川鄉護照紀念品', () => {
  it('註冊點燈見證御朱印與金色合掌印章兩項紀念品', () => {
    assert.equal(SHIRAKAWA_PASSPORT_SOUVENIRS.length, 2);
    assert.equal(SHIRAKAWA_GOSHUIN_SOUVENIR.id, SHIRAKAWA_CERTIFICATE_SOUVENIR_ID);
    assert.match(SHIRAKAWA_GOSHUIN_SOUVENIR.titleZh, /點燈見證御朱印/);
    assert.equal(SHIRAKAWA_GOSHUIN_SOUVENIR.titleEn, 'Shirakawa-go Winter Illumination Goshuin');
    assert.match(SHIRAKAWA_GOLD_SEAL_SOUVENIR.titleZh, /金色合掌印章/);
    assert.equal(SHIRAKAWA_GOLD_SEAL_SOUVENIR.titleEn, 'Shirakawa-go Conditional Master Gold Seal');
    for (const souvenir of SHIRAKAWA_PASSPORT_SOUVENIRS) {
      assert.ok(SOUVENIR_IDS.includes(souvenir.id), `${souvenir.id} 沒有登記在紀念品清單`);
      assert.equal(souvenir.reviewHref, '/shirakawa');
      assert.equal(hasChinese(souvenir.titleEn), false);
      assert.equal(hasChinese(souvenir.subtitleEn), false);
      assert.equal(hasChinese(souvenir.descriptionEn), false);
      assert.equal(hasChinese(souvenir.lockedHintEn), false);
      assert.equal(hasChinese(souvenir.statusEn), false);
    }
  });

  it('只寫既有紀念品陣列：首通寫入，重複領取不重複', () => {
    const base = createDefaultProgress();
    assert.equal(hasShirakawaGoldSeal(base), false);
    assert.equal(hasShirakawaCertificate(base), false);

    const first = applySouvenirGrant(base, SHIRAKAWA_GOLD_SEAL_SOUVENIR.id);
    assert.equal(first.ok, true);
    assert.equal(hasShirakawaGoldSeal(first.progress), true);
    assert.deepEqual(first.progress.purchasedSouvenirIds, [SHIRAKAWA_GOLD_SEAL_SOUVENIR.id]);

    const again = applySouvenirGrant(first.progress, SHIRAKAWA_GOLD_SEAL_SOUVENIR.id);
    assert.equal(again.ok, false);
    assert.deepEqual(again.progress.purchasedSouvenirIds, [SHIRAKAWA_GOLD_SEAL_SOUVENIR.id]);
  });
});
