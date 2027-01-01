import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  SHRINE_PLATEAU,
  SHRINE_PLATEAU_RECT,
  TEMPLE_APPROACH,
  TEMPLE_BELL_TOWER,
  TEMPLE_BLOCKS,
  TEMPLE_BRIDGE,
  TEMPLE_CENSER,
  TEMPLE_HONDO,
  TEMPLE_ISLAND,
  TEMPLE_ISLAND_RECT,
  TEMPLE_MAIN_PATH,
  TEMPLE_NOKYOSHO,
  TEMPLE_PROPS,
  TEMPLE_SANMON,
  TEMPLE_SEA_CHANNEL,
} from '@/data/culture/templeIsland';
import { TEMPLE_ISLAND_COPY } from '@/data/culture/templeIslandCopy';
import {
  BELL_STAIR_RECT,
  HONDO_STAIR_RECT,
  SHRINE_WALK_REGION,
  TEMPLE_STEP_LIMIT,
  bridgeDeckHeight,
  insideApproachWalk,
  insideBridgeWalk,
  insideTempleIsland,
  templeIslandBlocked,
  templeIslandHeightAt,
  templeIslandWalkable,
  templeStepAllowed,
  templeWalkZone,
} from '@/features/culture/temple/engine/templeIslandWalk';
import { rectsOverlap } from '@/features/culture/temple/engine/templeIslandGeometry';
import { templeIslandAudit } from '@/features/culture/temple/engine/templeIslandCollision';
import { templeSignMetrics } from '@/features/culture/temple/engine/templeSignLayout';

const HAN = /[\u3400-\u9fff]/;

describe('神社・寺院文化島：右側古寺領土佈局', () => {
  it('左區神社島台與右區古寺島台之間隔著一道海峽，只靠連通橋相接', () => {
    assert.ok(SHRINE_PLATEAU.maxX <= TEMPLE_ISLAND.minX - 2, '兩座島台之間至少隔 2m 海面');
    assert.ok(TEMPLE_SEA_CHANNEL.x0 <= SHRINE_PLATEAU.maxX + 0.4, '海峽水面必須壓在神社島台邊緣下方，不能留縫');
    assert.ok(TEMPLE_SEA_CHANNEL.x1 >= TEMPLE_ISLAND.minX - 0.4, '海峽水面必須壓在古寺島台邊緣下方，不能留縫');
    assert.ok(
      rectsOverlap(SHRINE_PLATEAU_RECT, TEMPLE_ISLAND_RECT) === false,
      '兩座島台不得重疊，否則會出現共面 z-fighting',
    );
  });

  it('連通橋橫跨海峽，兩端各自壓在左右島台上', () => {
    assert.ok(TEMPLE_BRIDGE.x0 < SHRINE_PLATEAU.maxX, '橋西端必須落在神社島台內');
    assert.ok(TEMPLE_BRIDGE.x1 > TEMPLE_ISLAND.minX, '橋東端必須落在古寺島台內');
    assert.ok(TEMPLE_BRIDGE.centerZ - TEMPLE_BRIDGE.deckHalfWidth > TEMPLE_ISLAND.minZ);
    assert.ok(TEMPLE_BRIDGE.centerZ + TEMPLE_BRIDGE.deckHalfWidth < TEMPLE_ISLAND.maxZ);
  });

  it('連通橋兩端都有緩坡，橋面中央高於兩座島台地坪', () => {
    const { x0, x1, deckY, rampLength, centerZ } = TEMPLE_BRIDGE;
    assert.equal(bridgeDeckHeight(x0), 0);
    assert.equal(bridgeDeckHeight(x1), 0);
    assert.ok(Math.abs(bridgeDeckHeight((x0 + x1) / 2) - deckY) < 1e-9);
    assert.ok(Math.abs(bridgeDeckHeight(x0 + rampLength) - deckY) < 1e-9);
    assert.equal(templeIslandHeightAt(x0 - 1, centerZ), 0);
    assert.ok(templeIslandHeightAt((x0 + x1) / 2, centerZ) > 0);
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

  it('參道走廊一路從橋頭通到堂前，沒有被建築堵死', () => {
    const walkable = [16.6, 18, 20, 22, 24, 26, 28, 29.4].filter((x) => (
      templeIslandWalkable(x, (TEMPLE_MAIN_PATH.z0 + TEMPLE_MAIN_PATH.z1) / 2)
    ));
    assert.ok(walkable.length >= 6, '參道中央必須走得通');
    assert.ok(templeIslandWalkable(TEMPLE_MAIN_PATH.x0 + 0.2, 3.4), '橋頭落地點必須可站立');
  });
});

describe('古寺區步行碰撞與走面', () => {
  it('連通橋護欄是實體障礙，玩家只能走在護欄之間', () => {
    const railZ = TEMPLE_BRIDGE.centerZ + TEMPLE_BRIDGE.railingOffset;
    assert.equal(templeIslandBlocked(TEMPLE_BRIDGE.x0 + 3, railZ), true);
    assert.equal(templeIslandWalkable(TEMPLE_BRIDGE.x0 + 3, railZ), false);
    assert.equal(templeIslandWalkable(TEMPLE_BRIDGE.x0 + 3, TEMPLE_BRIDGE.centerZ), true);
    assert.equal(insideBridgeWalk(TEMPLE_BRIDGE.x0 + 3, railZ), false);
  });

  it('東側引道把神社中央參道接到橋頭', () => {
    assert.equal(insideApproachWalk(7, TEMPLE_BRIDGE.centerZ), true);
    assert.equal(templeWalkZone(TEMPLE_APPROACH.walk.x0 + 0.1, TEMPLE_BRIDGE.centerZ), 'approach');
    assert.ok(TEMPLE_APPROACH.walk.x0 <= SHRINE_WALK_REGION.x1, '引道必須與神社參道相接');
    assert.ok(TEMPLE_APPROACH.walk.x1 >= TEMPLE_BRIDGE.x0, '引道必須與橋頭相接');
  });

  it('鐘樓高台只能走正面石階，從側邊上不去也滑不下來', () => {
    const platform = TEMPLE_BELL_TOWER.platform;
    const top = templeIslandHeightAt((platform.x0 + platform.x1) / 2, (platform.z0 + platform.z1) / 2);
    assert.equal(top, platform.height);
    const stairMid = templeIslandHeightAt(
      (BELL_STAIR_RECT.x0 + BELL_STAIR_RECT.x1) / 2,
      (BELL_STAIR_RECT.z0 + BELL_STAIR_RECT.z1) / 2,
    );
    assert.ok(stairMid > 0 && stairMid < platform.height, '石階必須是連續斜坡');
    assert.equal(templeStepAllowed(platform.x0 - 0.5, 0, platform.x0 + 0.5, top), false);
    assert.equal(templeStepAllowed(platform.x0 + 0.5, top, platform.x0 - 0.5, 0), false);
    assert.equal(templeStepAllowed(24.4, 0.2, 24.4, 0.5), true);
  });

  it('鐘樓石階兩側扶手是實體碰撞，玩家只能從階梯正面上去', () => {
    const railX = TEMPLE_BELL_TOWER.stairs.x0;
    const railZ = (BELL_STAIR_RECT.z0 + BELL_STAIR_RECT.z1) / 2;
    assert.equal(templeIslandBlocked(railX - 0.05, railZ), true);
    assert.equal(templeIslandBlocked(railX + 0.05, railZ), false);
    assert.equal(templeIslandWalkable(TEMPLE_BELL_TOWER.stairWalk.x0 + 0.1, railZ), true);
  });

  it('大本堂基壇 0.45m 只能走正面石階，石階兩側扶手同樣有碰撞', () => {
    const podiumMid = templeIslandHeightAt(
      (TEMPLE_HONDO.podium.x0 + TEMPLE_HONDO.body.x0) / 2,
      (TEMPLE_HONDO.podium.z0 + TEMPLE_HONDO.podium.z1) / 2,
    );
    assert.equal(podiumMid, TEMPLE_HONDO.podium.height);
    assert.ok(TEMPLE_HONDO.podium.height > TEMPLE_STEP_LIMIT, '基壇高度必須高於一步上限，側面才上不去');
    assert.equal(templeStepAllowed(TEMPLE_HONDO.podium.x0 - 0.4, 0, TEMPLE_HONDO.podium.x0 + 0.4, podiumMid), false);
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
    // 山門中央必須留出通道，玩家才過得去。
    assert.equal(templeIslandWalkable(TEMPLE_SANMON.x, TEMPLE_SANMON.z), true);
  });

  it('島台外緣留淨距，玩家不會踩到海面上', () => {
    assert.equal(insideTempleIsland(TEMPLE_ISLAND.minX - 0.05, 0), false);
    assert.equal(templeWalkZone(TEMPLE_SEA_CHANNEL.x0 + 1, 0), null);
    assert.equal(templeIslandWalkable(TEMPLE_ISLAND.minX + 2.5, TEMPLE_ISLAND.maxZ - 0.1), false);
    assert.equal(templeIslandWalkable(TEMPLE_ISLAND.centerX, TEMPLE_ISLAND.centerZ), true);
  });
});

describe('古寺區碰撞排除區自動測試', () => {
  it('植物、石燈籠不與任何建築量體重疊', () => {
    const report = templeIslandAudit();
    const plantViolations = report.violations.filter((item) => item.rule === 'prop-building');
    assert.deepEqual(plantViolations, []);
  });

  it('植物、石燈籠與木牌都不擋住石板參道走廊', () => {
    const report = templeIslandAudit();
    assert.deepEqual(report.violations.filter((item) => item.rule === 'path-corridor'), []);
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

describe('古寺區文案雙語零殘留', () => {
  it('英文文案沒有中文殘留，且五大地標都有對應名稱', () => {
    const english = TEMPLE_ISLAND_COPY.en;
    const values = [
      english.title, english.hint, english.bridgeHint, english.monkGreeting,
      ...Object.values(english.labels), ...Object.values(english.landmarks),
    ];
    assert.deepEqual(values.filter((value) => HAN.test(value)), []);
    for (const key of ['sanmon', 'censer', 'bellTower', 'hondo', 'nokyosho'] as const) {
      assert.ok(english.labels[key].length > 0);
      assert.ok(TEMPLE_ISLAND_COPY['zh-TW'].labels[key].length > 0);
    }
  });
});
