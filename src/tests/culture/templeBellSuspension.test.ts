import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { TEMPLE_BELL_TOWER } from '@/data/culture/templeIsland';
import {
  TEMPLE_BELL_BANDS,
  TEMPLE_BELL_BEAM_UNDERSIDE_Y,
  TEMPLE_BELL_BOSS,
  TEMPLE_BELL_CROSS_BEAM,
  TEMPLE_BELL_CROWN_Y,
  TEMPLE_BELL_HANG,
  TEMPLE_BELL_HOOK_TOP_Y,
  TEMPLE_BELL_LIP_BOTTOM_Y,
  TEMPLE_BELL_MOUTH_CLEARANCE,
  TEMPLE_BELL_MOUTH_Y,
  TEMPLE_BELL_STUDS,
  templeBellBandY,
  templeBellRadiusAt,
  templeBellSurfacePoint,
} from '@/features/culture/temple/engine/templeBellHanger';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('青銅大梵鐘：實體懸吊結構', () => {
  it('龍頭掛鉤頂端貼死橫樑下緣、底部就是鐘頂，中間沒有空隙', () => {
    assert.equal(TEMPLE_BELL_HOOK_TOP_Y + TEMPLE_BELL_BEAM_UNDERSIDE_Y, TEMPLE_BELL_BEAM_UNDERSIDE_Y);
    assert.equal(TEMPLE_BELL_HOOK_TOP_Y, 0, '掛鉤頂端必須在樞紐（橫樑下緣）上');
    assert.equal(TEMPLE_BELL_CROWN_Y, -TEMPLE_BELL_HANG.height, '鐘頂必須等於掛鉤底部');
    assert.ok(TEMPLE_BELL_HANG.height > 0.2, '掛鉤要有實體長度，不能只是一條細線');
    // 掛鉤頸身與鐘頂承盤半徑大於 0，掛鉤是實心構件而不是貼圖。
    assert.ok(TEMPLE_BELL_HANG.neckRadius > 0.04);
    assert.ok(TEMPLE_BELL_HANG.crownPlateRadius > TEMPLE_BELL_HANG.neckRadius);
  });

  it('十字主橫樑是深焦茶粗木樑，且比屋樑更厚實', () => {
    assert.equal(TEMPLE_BELL_CROSS_BEAM.color, '#3B2820');
    assert.ok(TEMPLE_BELL_CROSS_BEAM.thickness > 0.2, '主橫樑斷面必須粗壯');
    assert.ok(TEMPLE_BELL_CROSS_BEAM.section >= TEMPLE_BELL_CROSS_BEAM.thickness * 0.9);
    assert.ok(TEMPLE_BELL_CROSS_BEAM.overhang > 0.2, '橫樑兩端要咬進柱頭');
    // 橫樑上緣必須頂到屋頂板（屋頂下緣 = roofY - 0.09），不會浮在屋簷下。
    const beamTop = TEMPLE_BELL_BEAM_UNDERSIDE_Y + TEMPLE_BELL_CROSS_BEAM.thickness;
    assert.ok(beamTop >= TEMPLE_BELL_TOWER.roofY - 0.09, '橫樑上緣要吃到屋頂板');
  });

  it('鐘口離鐘樓地板仍有 1.8m 以上淨空，玩家走過鐘下不會撞到', () => {
    assert.ok(TEMPLE_BELL_MOUTH_Y < TEMPLE_BELL_CROWN_Y);
    assert.ok(TEMPLE_BELL_LIP_BOTTOM_Y < TEMPLE_BELL_MOUTH_Y);
    assert.ok(TEMPLE_BELL_MOUTH_CLEARANCE > 1.8, `鐘口淨空只有 ${TEMPLE_BELL_MOUTH_CLEARANCE}m`);
    assert.ok(
      Math.abs((TEMPLE_BELL_MOUTH_Y - TEMPLE_BELL_CROWN_Y) + TEMPLE_BELL_TOWER.bell.height) < 1e-9,
      '鐘身高度必須等於資料層的 bell.height',
    );
  });

  it('鐘身有兩圈袈裟紋（草間帶），位在鐘身上半段且不與撞座重疊', () => {
    assert.equal(TEMPLE_BELL_BANDS.length, 2);
    const [upper, lower] = TEMPLE_BELL_BANDS;
    assert.ok(upper.fraction > 0 && upper.fraction < lower.fraction && lower.fraction < 1);
    assert.ok(upper.thickness > 0.03 && lower.thickness > 0.03, '袈裟紋必須是立體突起');
    assert.ok(upper.bulge > 1 && lower.bulge > 1, '袈裟紋要比鐘身半徑再凸出');
    for (const band of TEMPLE_BELL_BANDS) {
      assert.ok(templeBellRadiusAt(band.fraction) > 0);
      assert.ok(templeBellBandY(band.fraction) < TEMPLE_BELL_CROWN_Y);
      assert.ok(templeBellBandY(band.fraction) > TEMPLE_BELL_MOUTH_Y);
    }
    for (const band of TEMPLE_BELL_BANDS) {
      assert.ok(Math.abs(band.fraction - TEMPLE_BELL_BOSS.fraction) > 0.1, '袈裟紋不可以壓在撞座上');
    }
  });

  it('撞座正對鐘樓北側的撞木，高度對準撞木敲擊的位置', () => {
    assert.equal(TEMPLE_BELL_BOSS.angleDeg, 0, '撞座朝向 ＋Z 的撞木');
    assert.ok(TEMPLE_BELL_BOSS.fraction > 0.5 && TEMPLE_BELL_BOSS.fraction < 1, '撞座要落在鐘身下半段');
    assert.ok(TEMPLE_BELL_BOSS.radius > 0.1 && TEMPLE_BELL_BOSS.depth > 0.02, '撞座必須是立體凸起');
    const bossY = TEMPLE_BELL_BEAM_UNDERSIDE_Y + templeBellBandY(TEMPLE_BELL_BOSS.fraction);
    assert.ok(Math.abs(bossY - TEMPLE_BELL_TOWER.striker.y) < 0.02, `撞座 ${bossY}m 沒對準撞木 ${TEMPLE_BELL_TOWER.striker.y}m`);
    const point = templeBellSurfacePoint(TEMPLE_BELL_BOSS.fraction, TEMPLE_BELL_BOSS.angleDeg);
    assert.ok(point.z > 0.5, '撞座要貼在面向撞木的鐘面上');
    assert.ok(Math.abs(point.x) < 0.05, '撞座位在鐘面正中央方位');
    for (const angle of TEMPLE_BELL_STUDS.anglesDeg) {
      assert.notEqual(angle % 360, TEMPLE_BELL_BOSS.angleDeg, '乳釘不可壓在撞座上');
    }
  });

  it('浅草鐘樓與奈良／京都靜態鐘樓共用同一顆有掛鉤的大鐘', () => {
    for (const path of [
      'src/components/islands/temple-joya/scene/TempleBellTower.tsx',
      'src/components/islands/temple-joya/scene/TempleTerrace.tsx',
    ]) {
      const source = read(path);
      assert.match(source, /TempleBronzeBell/, `${path} 沒有掛上共用大鐘`);
      assert.match(source, /TempleBellCrossBeam/, `${path} 沒有十字主橫樑`);
      assert.equal(/<BronzeBell|0\.5 - height/.test(source), false, `${path} 還留著舊的浮空鐘`);
    }
    const bell = read('src/components/islands/temple-joya/scene/TempleBronzeBell.tsx');
    assert.match(bell, /temple-bell-cross-beam/);
    assert.match(bell, /temple-bell-dragon-hook/);
    assert.match(bell, /TEMPLE_BELL_BANDS/);
    assert.match(bell, /temple-bell-boss/);
    assert.match(bell, /TEMPLE_BELL_BEAM_UNDERSIDE_Y/);
    assert.equal(/position=\{\[B\.bell\.x, B\.roofY/.test(bell), false, '掛鉤原點必須是橫樑下緣');
  });
});
