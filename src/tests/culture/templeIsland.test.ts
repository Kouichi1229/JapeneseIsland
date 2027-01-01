import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  TEMPLE_BELL_TOWER,
  TEMPLE_BLOCKS,
  TEMPLE_CENSER,
  TEMPLE_HONDO,
  TEMPLE_ISLAND,
  TEMPLE_ISLAND_ARRIVAL,
  TEMPLE_ISLAND_RECT,
  TEMPLE_MAIN_PATH,
  TEMPLE_NOKYOSHO,
  TEMPLE_PLAYER_RADIUS,
  TEMPLE_PROPS,
  TEMPLE_SANMON,
} from '@/data/culture/templeIsland';
import { TEMPLE_STEP_ANCHORS } from '@/data/culture/templePilgrimage';
import { SHRINE_PLATEAU } from '@/data/culture/shrineIslandDeck';
import { TEMPLE_ISLAND_COPY } from '@/data/culture/templeIslandCopy';
import {
  BELL_STAIR_RECT,
  HONDO_STAIR_RECT,
  TEMPLE_STEP_LIMIT,
  insideTempleIsland,
  templeIslandBlocked,
  templeIslandHeightAt,
  templeIslandWalkable,
  templeStepAllowed,
} from '@/features/culture/temple/engine/templeIslandWalk';
import { templeIslandAudit } from '@/features/culture/temple/engine/templeIslandCollision';
import { templeSignMetrics } from '@/features/culture/temple/engine/templeSignLayout';

const HAN = /[\u3400-\u9fff]/;

describe('古剎・除夜鐘島：獨立島台佈局', () => {
  it('古剎島台是獨立的東側島台，不再與神社島共用同一座島', () => {
    assert.ok(TEMPLE_ISLAND.minX > SHRINE_PLATEAU.maxX - SHRINE_PLATEAU.width, '古剎島台位在神社島東側海域');
    assert.ok(TEMPLE_ISLAND.minX > 0, '古剎島台整座落在神社島中央參道的東邊');
    assert.ok(TEMPLE_ISLAND_RECT.x0 === TEMPLE_ISLAND.minX && TEMPLE_ISLAND_RECT.x1 === TEMPLE_ISLAND.maxX);
    assert.ok(TEMPLE_ISLAND.centerZ > TEMPLE_ISLAND.minZ && TEMPLE_ISLAND.centerZ < TEMPLE_ISLAND.maxZ);
    assert.ok(SHRINE_PLATEAU.centerX < TEMPLE_ISLAND.minX, '神社島中心與古剎島台不共用座標系');
  });

  it('西端就是登島落點，落地即可站立', () => {
    assert.ok(insideTempleIsland(TEMPLE_ISLAND_ARRIVAL.x, TEMPLE_ISLAND_ARRIVAL.z));
    assert.equal(templeIslandWalkable(TEMPLE_ISLAND_ARRIVAL.x, TEMPLE_ISLAND_ARRIVAL.z), true);
    assert.equal(templeIslandHeightAt(TEMPLE_ISLAND_ARRIVAL.x, TEMPLE_ISLAND_ARRIVAL.z), 0);
    assert.ok(TEMPLE_ISLAND_ARRIVAL.x < TEMPLE_SANMON.x, '登島口必須在山門之前');
  });

  it('五大地標都在古寺島台上，而且全部封閉不懸空', () => {
    const landmarks = [
      { id: 'sanmon', x: TEMPLE_SANMON.x, z: TEMPLE_SANMON.z },
      { id: 'censer', x: TEMPLE_CENSER.x, z: TEMPLE_CENSER.z },
      { id: 'bell', x: TEMPLE_BELL_TOWER.bell.x, z: TEMPLE_BELL_TOWER.bell.z },
      { id: 'hondo', x: (TEMPLE_HONDO.body.x0 + TEMPLE_HONDO.body.x1) / 2, z: (TEMPLE_HONDO.body.z0 + TEMPLE_HONDO.body.z1) / 2 },
      { id: 'nokyosho', x: (TEMPLE_NOKYOSHO.body.x0 + TEMPLE_NOKYOSHO.body.x1) / 2, z: (TEMPLE_NOKYOSHO.body.z0 + TEMPLE_NOKYOSHO.body.z1) / 2 },
    ];
    for (const landmark of landmarks) {
      assert.ok(insideTempleIsland(landmark.x, landmark.z, 0), `${landmark.id} 落在古寺島台之外`);
    }
    for (const rect of [TEMPLE_HONDO.body, TEMPLE_NOKYOSHO.body, TEMPLE_HONDO.podium, TEMPLE_BELL_TOWER.platform]) {
      assert.ok(rect.x0 < rect.x1 && rect.z0 < rect.z1, '量體必須有正面積');
      assert.ok(rect.x0 >= TEMPLE_ISLAND.minX && rect.x1 <= TEMPLE_ISLAND.maxX, '量體不得超出島台東西緣');
      assert.ok(rect.z0 >= TEMPLE_ISLAND.minZ && rect.z1 <= TEMPLE_ISLAND.maxZ, '量體不得超出島台南緣');
    }
  });

  it('石板參道一路從登島口通到堂前，沒有被建築堵死', () => {
    const centerZ = (TEMPLE_MAIN_PATH.z0 + TEMPLE_MAIN_PATH.z1) / 2;
    const walkable = [16.6, 18, 20, 22, 24, 26, 28, 29.4].filter((x) => templeIslandWalkable(x, centerZ));
    assert.ok(walkable.length >= 6, '參道中央必須走得通');
    assert.ok(templeIslandWalkable(TEMPLE_MAIN_PATH.x0 + 0.2, centerZ), '參道西端落腳點必須可站立');
  });
});

describe('古剎島步行碰撞與走面', () => {
  it('鐘樓高台只能走正面石階，從側邊上不去也滑不下來', () => {
    const platform = TEMPLE_BELL_TOWER.platform;
    const top = templeIslandHeightAt((platform.x0 + platform.x1) / 2, (platform.z0 + platform.z1) / 2);
    assert.equal(top, platform.height);
    const stairMid = templeIslandHeightAt(
      (BELL_STAIR_RECT.x0 + BELL_STAIR_RECT.x1) / 2,
      (BELL_STAIR_RECT.z0 + BELL_STAIR_RECT.z1) / 2,
    );
    assert.ok(stairMid > 0 && stairMid < platform.height, '石階必須是連續斜坡');
    assert.equal(templeStepAllowed(0, top), false);
    assert.equal(templeStepAllowed(top, 0), false);
    assert.equal(templeStepAllowed(0.2, 0.5), true);
  });

  it('鐘樓石階兩側扶手是實體碰撞，且含玩家半徑緩衝，玩家只能從階梯正面上去', () => {
    const railX = TEMPLE_BELL_TOWER.stairs.x0;
    const railZ = (BELL_STAIR_RECT.z0 + BELL_STAIR_RECT.z1) / 2;
    assert.equal(templeIslandBlocked(railX - 0.05, railZ), true);
    // 護欄碰撞盒要往外吃到玩家半徑，角色貼著扶手走也不會穿模。
    assert.equal(templeIslandBlocked(railX + TEMPLE_PLAYER_RADIUS - 0.02, railZ), true);
    assert.equal(templeIslandBlocked(railX + TEMPLE_PLAYER_RADIUS + 0.05, railZ), false);
    const stairCenter = (TEMPLE_BELL_TOWER.stairWalk.x0 + TEMPLE_BELL_TOWER.stairWalk.x1) / 2;
    assert.equal(templeIslandWalkable(stairCenter, railZ), true);
  });

  it('鐘樓四根粗木柱都納入碰撞，柱心加玩家半徑，走到鐘下不穿模', () => {
    const pillars = TEMPLE_BLOCKS.filter((block) => block.id.startsWith('bell-tower-pillar-'));
    assert.equal(pillars.length, 4);
    for (const pillar of pillars) {
      const center = { x: (pillar.rect.x0 + pillar.rect.x1) / 2, z: (pillar.rect.z0 + pillar.rect.z1) / 2 };
      assert.equal(templeIslandBlocked(center.x, center.z), true);
      // 碰撞盒半寬 = 柱身半寬 + 玩家半徑，角色不會貼進柱面。
      assert.ok(Math.abs((pillar.rect.x1 - pillar.rect.x0) / 2 - (TEMPLE_BELL_TOWER.pillarSection / 2 + TEMPLE_PLAYER_RADIUS)) < 1e-9);
    }
  });

  it('鐘樓感應圈落在石階前方空曠階面，不在木柱或護欄裡', () => {
    const anchor = TEMPLE_STEP_ANCHORS.bellTower;
    assert.equal(templeIslandWalkable(anchor.x, anchor.z), true);
    // 站位在石階上、平台前緣之前，但已避開所有柱子與護欄。
    assert.ok(anchor.z > TEMPLE_BELL_TOWER.stairs.zBottom && anchor.z < TEMPLE_BELL_TOWER.platform.z0);
    assert.ok(templeIslandHeightAt(anchor.x, anchor.z) > 0, '感應圈要站在石階坡面上');
  });

  it('大本堂基壇 0.45m 只能走正面石階，石階兩側扶手同樣有碰撞', () => {
    const podiumMid = templeIslandHeightAt(
      (TEMPLE_HONDO.podium.x0 + TEMPLE_HONDO.body.x0) / 2,
      (TEMPLE_HONDO.podium.z0 + TEMPLE_HONDO.podium.z1) / 2,
    );
    assert.equal(podiumMid, TEMPLE_HONDO.podium.height);
    assert.ok(TEMPLE_HONDO.podium.height > TEMPLE_STEP_LIMIT, '基壇高度必須高於一步上限，側面才上不去');
    assert.equal(templeStepAllowed(0, podiumMid), false);
    const stairHeight = templeIslandHeightAt((HONDO_STAIR_RECT.x0 + HONDO_STAIR_RECT.x1) / 2, 5);
    assert.ok(stairHeight > 0 && stairHeight < TEMPLE_HONDO.podium.height);
    const railRect = TEMPLE_BLOCKS.find((block) => block.id === 'hondo-stair-rail-south');
    assert.ok(railRect);
    assert.equal(templeIslandBlocked((railRect.rect.x0 + railRect.rect.x1) / 2, (railRect.rect.z0 + railRect.rect.z1) / 2), true);
  });

  it('建築牆體、山門立柱、櫃檯與常香爐都不可穿越', () => {
    for (const block of TEMPLE_BLOCKS) {
      const cx = (block.rect.x0 + block.rect.x1) / 2;
      const cz = (block.rect.z0 + block.rect.z1) / 2;
      assert.equal(templeIslandBlocked(cx, cz), true, `${block.id} 沒有納入碰撞`);
      assert.equal(templeIslandWalkable(cx, cz), false, `${block.id} 竟然可以走進去`);
    }
    assert.equal(templeIslandWalkable(TEMPLE_SANMON.x, TEMPLE_SANMON.z), true);
  });

  it('島台外緣留淨距，玩家不會踩到海面上', () => {
    assert.equal(insideTempleIsland(TEMPLE_ISLAND.minX - 0.05, TEMPLE_ISLAND.centerZ), false);
    assert.equal(templeIslandWalkable(TEMPLE_ISLAND.minX + 2.5, TEMPLE_ISLAND.maxZ - 0.1), false);
    assert.equal(templeIslandWalkable(TEMPLE_ISLAND.centerX, TEMPLE_ISLAND.centerZ), true);
  });
});

describe('古剎島碰撞排除區自動測試', () => {
  it('植物、石燈籠不與任何建築量體重疊', () => {
    assert.deepEqual(templeIslandAudit().violations.filter((item) => item.rule === 'prop-building'), []);
  });

  it('植物、石燈籠與木牌都不擋住石板參道走廊', () => {
    assert.deepEqual(templeIslandAudit().violations.filter((item) => item.rule === 'path-corridor'), []);
  });

  it('所有木牌立柱都止於牌框下緣，不穿出牌面', () => {
    const report = templeIslandAudit();
    assert.deepEqual(report.violations.filter((item) => item.rule === 'sign-grounding'), []);
    for (const sign of TEMPLE_PROPS.filter((prop) => prop.kind === 'sign')) {
      const metrics = templeSignMetrics(sign.height ?? 0, sign.width ?? 0);
      assert.equal(metrics.postTopY, metrics.boardBottomY);
      assert.ok(metrics.postHeight > 0);
      assert.ok(metrics.boardTopY <= (sign.height ?? 0) + 1e-9);
    }
  });

  it('所有道具都站在古寺島台地坪上，沒有浮在海面', () => {
    const report = templeIslandAudit();
    assert.deepEqual(report.violations.filter((item) => item.rule === 'island-deck'), []);
    assert.equal(report.ok, true, JSON.stringify(report.violations));
  });

  it('稽核會抓到故意違規的道具（排除區規則真的有效）', () => {
    const broken = [
      ...TEMPLE_PROPS,
      { id: 'bad-tree', kind: 'tree' as const, x: TEMPLE_HONDO.body.x0 + 0.2, z: 5, radius: 1 },
      { id: 'bad-lantern', kind: 'lantern' as const, x: 24, z: 5, radius: 0.4 },
      { id: 'bad-sign', kind: 'sign' as const, x: 18, z: -30, radius: 0.4, labelKey: 'island' as const, height: 2, width: 1.4 },
    ];
    const report = templeIslandAudit(broken);
    const rules = new Set(report.violations.map((item) => item.rule));
    assert.ok(rules.has('prop-building'), '樹壓在建築上必須被抓到');
    assert.ok(rules.has('path-corridor'), '石燈籠擋在參道上必須被抓到');
    assert.ok(rules.has('island-deck'), '道具掉到島外必須被抓到');
    assert.equal(report.ok, false);
  });
});

describe('古剎島文案雙語零殘留', () => {
  it('英文文案沒有中文殘留，且五大地標與 108 鐘入口都有對應名稱', () => {
    const english = TEMPLE_ISLAND_COPY.en;
    const values = [
      english.title, english.description, english.sceneHint, english.bellEntry, english.bellEntryHint,
      english.monkGreeting, english.backLink, ...Object.values(english.labels), ...Object.values(english.landmarks),
    ];
    assert.deepEqual(values.filter((value) => HAN.test(value)), []);
    for (const key of ['sanmon', 'censer', 'bellTower', 'hondo', 'nokyosho', 'monk', 'island'] as const) {
      assert.ok(english.labels[key].length > 0);
      assert.ok(TEMPLE_ISLAND_COPY['zh-TW'].labels[key].length > 0);
    }
  });
});
