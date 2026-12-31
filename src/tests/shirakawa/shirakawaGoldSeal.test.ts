import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SOUVENIR_IDS } from '@/data/islandShops';
import {
  SHIRAKAWA_GOLD_SEAL_SOUVENIR,
  SHIRAKAWA_GOSHUIN_SOUVENIR,
  SHIRAKAWA_PASSPORT_SOUVENIRS,
} from '@/data/shirakawa/passport';
import { SHIRAKAWA_CERTIFICATE_SOUVENIR_ID } from '@/data/shirakawa/stamps';
import { createDefaultProgress } from '@/features/progress/persistence/progressMigration';
import { applySouvenirGrant } from '@/features/progress/selectors/progressSelectors';
import {
  hasShirakawaCertificate,
  hasShirakawaGoldSeal,
} from '@/features/shirakawa/engine/shirakawaCertificate';
import {
  SHIRAKAWA_GOLD_SEAL_COIN_REWARD,
  SHIRAKAWA_GOLD_SEAL_PARTICLE_COUNT,
  SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS,
  shirakawaGoldSealBounce,
  shirakawaGoldSealParticles,
  shirakawaGoldSealReveal,
  shirakawaGoldSealShowcaseCamera,
  shirakawaGoldSealShowcaseDone,
  shirakawaGoldSealSpin,
} from '@/features/shirakawa/engine/shirakawaGoldSealShowcase';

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

  it('鏡頭從跟隨機位平滑拉近到玩家正面，並對準雙手舉起的位置', () => {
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
    assert.equal(end.target[1], 1.12);
  });

  it('開心小跳躍從 0 起跳、中途離地、落地歸零', () => {
    assert.equal(shirakawaGoldSealBounce(0), 0);
    assert.ok(shirakawaGoldSealBounce(0.22) > 0.05);
    assert.equal(shirakawaGoldSealBounce(SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS), 0);
  });

  it('印章在雙手正上方彈出並慢速自轉', () => {
    assert.equal(shirakawaGoldSealReveal(0), 0);
    assert.equal(shirakawaGoldSealReveal(0.6), 1);
    assert.ok(shirakawaGoldSealSpin(1) > shirakawaGoldSealSpin(0));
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
