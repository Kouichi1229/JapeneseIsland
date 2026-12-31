import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  GASSHO_HOUSE,
  SHIRAKAWA_PROPS,
  SHIRAKAWA_ROADS,
  THREE_HOUSES,
  shirakawaPropsForZone,
} from '@/data/shirakawa/worldProps';
import { SHIRAKAWA_ZONES } from '@/data/shirakawa/zones';
import { SHIRAKAWA_BUS_STOPS } from '@/data/shirakawa/busRoute';
import { SHIRAKAWA_INTERACTIONS } from '@/data/shirakawa/interactions';
import {
  plantBuildingViolations,
  roadCorridorViolations,
  shirakawaAudit,
  signGroundingViolations,
} from '@/features/shirakawa/engine/shirakawaCollisionAudit';
import { pointInRect, propRect } from '@/features/shirakawa/engine/shirakawaGeometry';
import {
  shirakawaHeightAt,
  shirakawaZoneCamera,
  shirakawaZoneObstacles,
  shirakawaZoneProps,
  shirakawaZoneSpawn,
} from '@/features/shirakawa/engine/shirakawaSceneMaps';
import {
  shirakawaNpcAudit,
  shirakawaNpcOverlapViolations,
  shirakawaNpcPropViolations,
} from '@/features/shirakawa/engine/shirakawaNpcPlacement';

describe('白川鄉四大雪夜分區', () => {
  it('四個分區依序為巴士站、和田家、八幡神社與相逢橋', () => {
    assert.deepEqual(SHIRAKAWA_ZONES.map((zone) => zone.id), [
      'bus_observatory', 'wada_village', 'shrine_three_houses', 'deai_bridge',
    ]);
    assert.deepEqual(SHIRAKAWA_ZONES.map((zone) => zone.order), [1, 2, 3, 4]);
  });

  it('每個分區都有接駁巴士站牌、互動熱點與機位', () => {
    for (const zone of SHIRAKAWA_ZONES) {
      assert.ok(SHIRAKAWA_BUS_STOPS.some((stop) => stop.zoneId === zone.id), `${zone.id} 缺少巴士站`);
      assert.ok(SHIRAKAWA_INTERACTIONS.some((entry) => entry.zoneId === zone.id && entry.kind === 'bus'));
      const camera = shirakawaZoneCamera(zone.id);
      assert.equal(camera.position.length, 3);
      assert.equal(camera.target.length, 3);
      const spawn = shirakawaZoneSpawn(zone.id);
      assert.ok(Number.isFinite(spawn.x) && Number.isFinite(spawn.z));
      assert.ok(shirakawaZoneProps(zone.id).length > 0);
    }
  });

  it('合掌屋尺寸釘死為 6m × 5m × 7m、屋頂 60 度', () => {
    assert.equal(GASSHO_HOUSE.width, 6);
    assert.equal(GASSHO_HOUSE.depth, 5);
    assert.equal(GASSHO_HOUSE.ridgeHeight, 7);
    assert.equal(GASSHO_HOUSE.roofAngleDeg, 60);
    assert.ok(Math.abs(GASSHO_HOUSE.eaveHeight - 1.804) < 0.01);
    const houses = shirakawaPropsForZone('wada_village').filter((prop) => prop.kind === 'gassho');
    assert.equal(houses.length, 5);
    for (const house of houses) {
      assert.equal(house.width, 6);
      assert.equal(house.depth, 5);
      assert.equal(house.height, 7);
    }
  });

  it('三小屋為三棟同尺寸合掌屋斜向一字排開、棟距 2m', () => {
    const houses = shirakawaPropsForZone('shrine_three_houses').filter((prop) => prop.kind === 'gassho');
    assert.equal(houses.length, THREE_HOUSES.count);
    assert.equal(THREE_HOUSES.spacing, 2);
    const sorted = [...houses].sort((a, b) => a.x - b.x);
    for (const house of sorted) {
      assert.equal(house.width, GASSHO_HOUSE.width);
      assert.equal(house.depth, GASSHO_HOUSE.depth);
      assert.equal(house.height, GASSHO_HOUSE.ridgeHeight);
      assert.equal(house.rotation, THREE_HOUSES.rotation);
    }
    for (let index = 1; index < sorted.length; index += 1) {
      const gap = Math.hypot(sorted[index].x - sorted[index - 1].x, sorted[index].z - sorted[index - 1].z)
        - GASSHO_HOUSE.width;
      assert.ok(Math.abs(gap - THREE_HOUSES.spacing) < 1e-6, `第 ${index} 棟間距 ${gap}`);
    }
    assert.ok(sorted[1].z < sorted[0].z, '三小屋必須斜向排開');
  });

  it('雪松高度落在 7.5m～9.5m，自然高於 7m 合掌屋脊', () => {
    const trees = SHIRAKAWA_PROPS.filter((prop) => prop.kind === 'tree');
    assert.ok(trees.length >= 16, '雪松數量不足');
    for (const cedar of trees) {
      assert.ok(cedar.height >= 7.5 && cedar.height <= 9.5, `${cedar.id} 高度 ${cedar.height}m 不在 7.5～9.5m`);
      assert.ok(cedar.height > GASSHO_HOUSE.ridgeHeight, `${cedar.id} 沒有高於合掌屋脊`);
    }
  });

  it('每個分區的巴士熱點都貼著自己的站牌', () => {
    for (const zone of SHIRAKAWA_ZONES) {
      const busInteraction = SHIRAKAWA_INTERACTIONS.find((entry) => entry.zoneId === zone.id && entry.kind === 'bus');
      const busSign = shirakawaPropsForZone(zone.id).find((prop) => prop.id.endsWith('bus-stop-sign'));
      assert.ok(busInteraction, `${zone.id} 缺少巴士熱點`);
      assert.ok(busSign, `${zone.id} 缺少巴士站牌`);
      const distance = Math.hypot(busInteraction.x - busSign.x, busInteraction.z - busSign.z);
      assert.ok(distance < 1.6, `${zone.id} 的巴士熱點離站牌 ${distance.toFixed(2)}m`);
    }
  });

  it('城跡展望台是抬高的山坡平台，其餘分區貼地', () => {
    assert.equal(shirakawaHeightAt('bus_observatory', 0, -15), 2.4);
    assert.equal(shirakawaHeightAt('bus_observatory', 0, 8), 0);
    assert.equal(shirakawaHeightAt('wada_village', 0, 0), 0);
  });
});

describe('碰撞盒排除區紅線', () => {
  it('植物不卡建築：所有雪松碰撞盒與建築量體交集為 0', () => {
    assert.deepEqual(plantBuildingViolations(), []);
  });

  it('雪道走廊零植物：樹木與石燈籠都不在走廊與 0.5m 緩衝帶內', () => {
    assert.deepEqual(roadCorridorViolations(), []);
  });

  it('招牌與物件不懸空斜插：底座貼地且垂直', () => {
    assert.deepEqual(signGroundingViolations(), []);
  });

  it('整體稽核零違規', () => {
    const report = shirakawaAudit();
    assert.equal(report.ok, true);
    assert.deepEqual(report.violations, []);
  });

  it('互動熱點不會落在建築碰撞盒內', () => {
    const offenders: string[] = [];
    for (const zone of SHIRAKAWA_ZONES) {
      for (const interaction of SHIRAKAWA_INTERACTIONS.filter((entry) => entry.zoneId === zone.id)) {
        for (const obstacle of shirakawaZoneObstacles(zone.id)) {
          if (pointInRect(interaction.x, interaction.z, propRect(obstacle))) {
            offenders.push(`${interaction.id} → ${obstacle.id}`);
          }
        }
      }
    }
    assert.deepEqual(offenders, []);
  });

  it('7 位冬夜 NPC 的站位不與建築、圍爐裏或柵欄穿模', () => {
    assert.deepEqual(shirakawaNpcPropViolations(), []);
    assert.deepEqual(shirakawaNpcOverlapViolations(), []);
    const report = shirakawaNpcAudit();
    assert.equal(report.ok, true);
    assert.deepEqual(report.violations, []);
  });

  it('資料層每條雪道都位於所屬分區', () => {
    const zoneIds = new Set(SHIRAKAWA_ZONES.map((zone) => zone.id));
    for (const road of SHIRAKAWA_ROADS) assert.ok(zoneIds.has(road.zoneId));
    for (const prop of SHIRAKAWA_PROPS) assert.ok(zoneIds.has(prop.zoneId));
  });
});
