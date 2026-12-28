import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import {
  SENAGA_COAST_BOARDWALK,
  SENAGA_COAST_BOARDWALK_BENCHES,
  SENAGA_COAST_BOARDWALK_CLEARANCE,
  SENAGA_COAST_BOARDWALK_DECK_TOP_Y,
  SENAGA_COAST_BOARDWALK_ENTRANCE,
  SENAGA_COAST_BOARDWALK_PALMS,
  SENAGA_COAST_BOARDWALK_WIDTH,
} from '@/data/okinawa/senagaPlazaAvenue';
import {
  distanceToSenagaCoastBoardwalk,
  SENAGA_COAST_BOARDWALK_SAMPLES,
} from '@/features/okinawa/engine/okinawaSenagaBoardwalk';
import {
  isInsideSenagaPlazaFloor,
} from '@/data/okinawa/senagaPlaza';
import {
  isInsideSenagaTerraceFootprint,
  SENAGA_TERRACE_FOOTPRINT,
} from '@/features/okinawa/engine/okinawaSenagaGround';
import { SENAGA_CLUSTER_PALMS } from '@/data/okinawa/senagaTerrace';
import { SENAGA_PROPS } from '@/data/okinawa/worldProps';
import { OKINAWA_RAIL_PATH } from '@/features/okinawa/engine/okinawaYuiRailPath';
import { OKINAWA_RAIL_STATIONS } from '@/data/okinawa/railStations';
import { SHURI_YACHIMUN_WORKSHOP } from '@/data/okinawa/worldProps';
import {
  railStationFrame,
  railStationStairFoot,
  railStationWorldPoint,
} from '@/features/okinawa/engine/okinawaYuiRailPlatform';
import {
  isOkinawaSceneBlocked,
  OKINAWA_SCENE_MAPS,
  okinawaSceneHeightAt,
  okinawaSceneObstacleBoxes,
  sceneMapForCasualNpc,
  sceneMapForLevel,
} from '@/features/okinawa/engine/okinawaSceneMaps';
import {
  isOkinawaWalkable,
  OKINAWA_TAKETOMI_BRIDGE,
  okinawaHeightAt,
} from '@/features/okinawa/engine/okinawaWalkSurface';
import { senagaResortHeightAt } from '@/features/okinawa/engine/okinawaSenagaGround';
import { OKINAWA_LEVELS } from '@/data/okinawa';
import { OKINAWA_CASUAL_NPCS } from '@/data/okinawa/travelCasualChats';
import {
  gableRoof,
  gableRoofAcrossX,
  type GableRoofAcrossX,
  type GableRoof as GableRoofAroundZ,
} from '@/components/islands/okinawa/okinawaGableRoof';
import { SHRINE_RECORDINGS } from '@/features/audio/recorded/recordedSound';

const read = (path: string) => readFileSync(path, 'utf8');
const stripComments = (source: string) => source
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/.*$/gm, '$1');

function distanceToRect(x: number, z: number, minX: number, maxX: number, minZ: number, maxZ: number) {
  const dx = x < minX ? minX - x : x > maxX ? x - maxX : 0;
  const dz = z < minZ ? minZ - z : z > maxZ ? z - maxZ : 0;
  return Math.hypot(dx, dz);
}

function assertRoofAroundZ(roof: GableRoofAroundZ, halfDepth: number, label: string) {
  for (const panel of roof.panels) {
    const side = Math.sign(panel.position[2]);
    const inner = panel.position[1] + side * halfDepth * Math.sin(panel.rotationX);
    const outer = panel.position[1] - side * halfDepth * Math.sin(panel.rotationX);
    assert.ok(inner > outer, `${label} 的斜屋面不是倒 V（Λ）`);
  }
  assert.ok(roof.ridgeY > roof.eaveY);
}

function assertRoofAcrossX(roof: GableRoofAcrossX, halfWidth: number, label: string) {
  for (const panel of roof.panels) {
    const side = Math.sign(panel.position[0]);
    const inner = panel.position[1] + (-side * halfWidth) * Math.sin(panel.rotationZ);
    const outer = panel.position[1] + (side * halfWidth) * Math.sin(panel.rotationZ);
    assert.ok(inner > outer, `${label} 的斜屋面不是倒 V（Λ）`);
  }
  assert.ok(roof.ridgeY > roof.eaveY);
}

describe('瀬長島海岸木棧道：單一弧線、清空板面植物', () => {
  const samples = SENAGA_COAST_BOARDWALK_SAMPLES;

  it('是一條從白色露台西側沿海岸接到跨海木橋的連續弧線', () => {
    assert.ok(SENAGA_COAST_BOARDWALK.length >= 10);
    assert.ok(samples.length >= 60);
    const first = samples[0];
    const last = samples[samples.length - 1];
    assert.ok(distanceToRect(
      first.x,
      first.z,
      SENAGA_TERRACE_FOOTPRINT.minX,
      SENAGA_TERRACE_FOOTPRINT.maxX,
      SENAGA_TERRACE_FOOTPRINT.minZ,
      SENAGA_TERRACE_FOOTPRINT.maxZ,
    ) <= 1.2, '木棧道起點沒有接上白色露台');
    assert.ok(Math.abs(last.x - 0) <= OKINAWA_TAKETOMI_BRIDGE.halfWidth);
    assert.ok(Math.abs(last.z - OKINAWA_TAKETOMI_BRIDGE.nearZ) <= 0.5);
  });

  it('整條弧線維持同一轉向，且完全避開露台底部與廣場石板', () => {
    let turns = 0;
    let sign = 0;
    for (let index = 1; index < samples.length - 1; index += 1) {
      const ax = samples[index].x - samples[index - 1].x;
      const az = samples[index].z - samples[index - 1].z;
      const bx = samples[index + 1].x - samples[index].x;
      const bz = samples[index + 1].z - samples[index].z;
      const cross = ax * bz - az * bx;
      if (Math.abs(cross) < 1e-6) continue;
      if (sign === 0) sign = Math.sign(cross);
      assert.equal(Math.sign(cross), sign, `弧線在樣本 ${index} 反向彎折`);
      turns += 1;
    }
    assert.ok(turns >= 50, '木棧道不是平滑弧線');
    for (const point of samples) {
      assert.equal(isInsideSenagaTerraceFootprint(point.x, point.z, 0.2), false);
      assert.equal(isInsideSenagaPlazaFloor(point.x, point.z, 0.2), false);
      assert.ok(Math.hypot(point.x, point.z) <= 22.45, '木棧道超出主島海岸線');
      assert.ok(isOkinawaWalkable(point.x, point.z));
    }
  });

  it('轉彎處的長椅與棕櫚都退到板面淨空帶之外', () => {
    const clearance = SENAGA_COAST_BOARDWALK_WIDTH / 2 + SENAGA_COAST_BOARDWALK_CLEARANCE;
    assert.equal(SENAGA_COAST_BOARDWALK_BENCHES.length, 2);
    assert.equal(SENAGA_COAST_BOARDWALK_PALMS.length, 2);
    for (const bench of SENAGA_COAST_BOARDWALK_BENCHES) {
      assert.ok(distanceToSenagaCoastBoardwalk(bench.x, bench.z) >= clearance);
    }
    for (const palm of SENAGA_COAST_BOARDWALK_PALMS) {
      assert.ok(distanceToSenagaCoastBoardwalk(palm.x, palm.z) >= clearance);
    }
    const plants = [
      ...SENAGA_PROPS.palms,
      ...SENAGA_PROPS.hibiscus,
      ...SENAGA_CLUSTER_PALMS,
      ...SENAGA_COAST_BOARDWALK_PALMS,
    ];
    for (const plant of plants) {
      assert.ok(distanceToSenagaCoastBoardwalk(plant.x, plant.z) >= clearance);
    }
  });

  it('入口設在路線起點，帶可走上去的短斜坡與清楚木牌', () => {
    const entry = SENAGA_COAST_BOARDWALK_ENTRANCE;
    const first = samples[0];
    assert.equal(entry.x, first.x);
    assert.equal(entry.z, first.z);
    assert.ok(Number.isFinite(entry.heading));
    assert.ok(entry.rampLength >= 1.2, '入口斜坡太短，玩家看不出可以走上去');
    assert.ok(entry.rampEndY > entry.rampStartY, '入口斜坡沒有抬高');
    assert.equal(entry.rampEndY, SENAGA_COAST_BOARDWALK_DECK_TOP_Y);
    assert.ok(entry.rampEndY - entry.rampStartY <= 0.3, '入口斜坡超過可跨越高度');
    assert.ok(entry.labelJa.length > 0 && entry.labelZh.length > 0 && entry.labelEn.length > 0);
    assert.equal(isInsideSenagaTerraceFootprint(entry.x, entry.z, 0.2), false);
    assert.equal(isInsideSenagaPlazaFloor(entry.x, entry.z, 0.2), false);
    assert.ok(isOkinawaWalkable(entry.x, entry.z));
  });

  it('入口斜坡與木牌實際出現在 3D 木棧道元件，且避開第一片木板共面', () => {
    const zone = stripComments(read('src/components/islands/okinawa/zones/SenagajimaZone.tsx'));
    assert.match(zone, /function CoastalBoardwalkEntrance/);
    assert.match(zone, /SENAGA_COAST_BOARDWALK_ENTRANCE/);
    assert.match(zone, /SENAGA_COAST_BOARDWALK_DECK_TOP_Y/);
    assert.match(zone, /<Billboard/);
    assert.match(zone, /rampLength/);
    assert.match(zone, /distance >= SENAGA_COAST_BOARDWALK_ENTRANCE\.rampLength/);
  });
});


describe('全站屋頂巡檢：斜面一律倒 V（Λ），含島外工坊', () => {
  it('やちむん工坊改用倒 V 幾何，不再用正負號顛倒的斜屋面', () => {
    const source = stripComments(read('src/components/world/scenes/okinawa/landmarks/tsuboya.tsx'));
    assert.match(source, /gableRoofAcrossX/);
    assert.match(source, /WORKSHOP_ROOF\.panels/);
    assert.equal(/rotation=\{\[0, 0, side \* 0\.24\]\}/.test(source), false);
    const roof = gableRoofAcrossX({
      halfWidth: SHURI_YACHIMUN_WORKSHOP.local.width * 0.28,
      thickness: 0.09,
      tilt: 0.24,
      ridgeY: SHURI_YACHIMUN_WORKSHOP.local.postHeight + 0.38,
    });
    assertRoofAcrossX(roof, SHURI_YACHIMUN_WORKSHOP.local.width * 0.28, 'やちむん工坊');
  });

  it('共用紅瓦屋宅、海關航廈與離島工坊的斜屋面都是內高外低的 Λ', () => {
    assertRoofAroundZ(gableRoof({ halfDepth: 0.55, thickness: 0.14, tilt: 0.5, ridgeY: 1.96 }), 0.55, '紅瓦屋宅');
    assertRoofAroundZ(gableRoof({ halfDepth: 0.45, thickness: 0.1, tilt: 0.42, ridgeY: 1.32 }), 0.45, '海關航廈');
    const craft = stripComments(read('src/components/world/craftWorkshopModels.tsx'));
    assert.match(craft, /position=\{\[0, rise \/ 2, \(span \/ 4\) \* direction\]\}/);
    assert.match(craft, /rotation=\{\[slope \* direction, 0, 0\]\}/);
  });
});

describe('神社抽籤音效：播放 shrine-omikuji.mp3', () => {
  it('音效清單指向正確檔案，且檔案確實存在', () => {
    assert.equal(SHRINE_RECORDINGS.omikuji, '/audio/shrine/shrine-omikuji.mp3');
    const file = 'public/audio/shrine/shrine-omikuji.mp3';
    assert.equal(existsSync(file), true);
    assert.ok(statSync(file).size > 1000);
  });

  it('抽籤流程呼叫 playOmikujiRattle，以 HTMLAudioElement 播放真實錄音', () => {
    const effects = stripComments(read('src/utils/soundEffects.ts'));
    assert.match(effects, /export function playOmikujiRattle/);
    assert.match(effects, /playRecordedClip\(SHRINE_RECORDINGS\.omikuji/);
    const modal = stripComments(read('src/components/islands/shrine-goshuin/OmikujiModal.tsx'));
    assert.match(modal, /playOmikujiRattle/);
    assert.match(modal, /playOmikujiRattle\(\);/);
  });
});

describe('建築／軌道碰撞與 NPC 貼地', () => {
  it('每張有車站的地圖，軌道、月台與樓梯都不穿進建築碰撞箱', () => {
    for (const map of OKINAWA_SCENE_MAPS) {
      if (!map.stationId) continue;
      const station = OKINAWA_RAIL_STATIONS.find((entry) => entry.id === map.stationId);
      assert.ok(station);
      const frame = railStationFrame(station.id);
      const corridor: { x: number; z: number }[] = [...OKINAWA_RAIL_PATH];
      for (let u = -station.platformLength / 2; u <= station.platformLength / 2; u += 0.2) {
        for (let v = station.platformInset; v <= station.platformInset + station.platformWidth; v += 0.2) {
          corridor.push(railStationWorldPoint(frame, u, v));
        }
      }
      corridor.push(railStationStairFoot(station.id));
      for (const box of okinawaSceneObstacleBoxes(map.id)) {
        for (const point of corridor) {
          const inside = point.x > box.minX && point.x < box.maxX && point.z > box.minZ && point.z < box.maxZ;
          assert.equal(inside, false, `${map.id} 的軌道穿進 ${box.id}`);
        }
      }
    }
  });

  it('所有主線與自由對話 NPC 都落在自己地圖的地面高度，且不卡進建築', () => {
    for (const level of OKINAWA_LEVELS) {
      const mapId = sceneMapForLevel(level.id);
      const [x, z] = level.npcPosition;
      const expected = mapId === 'senaga-resort' ? senagaResortHeightAt(x, z) : okinawaHeightAt(x, z);
      assert.ok(Number.isFinite(expected));
      assert.equal(okinawaSceneHeightAt(mapId, x, z), expected);
      assert.equal(isOkinawaSceneBlocked(mapId, x, z), false, `${level.id} NPC 卡進建築`);
      assert.ok(isOkinawaWalkable(x, z), `${level.id} NPC 站在地圖外`);
    }
    for (const npc of OKINAWA_CASUAL_NPCS) {
      const [x, z] = npc.position;
      const mapId = sceneMapForCasualNpc(npc.id);
      const expected = mapId === 'senaga-resort' ? senagaResortHeightAt(x, z) : okinawaHeightAt(x, z);
      assert.equal(okinawaSceneHeightAt(mapId, x, z), expected, `${npc.id} 沒有貼地`);
      assert.equal(isOkinawaSceneBlocked(mapId, x, z), false, `${npc.id} 卡進建築`);
    }
    const potter = OKINAWA_CASUAL_NPCS.find((npc) => npc.id === 'tsuboya-potter');
    assert.ok(potter);
    assert.equal(okinawaSceneHeightAt('shuri-oldtown', potter.position[0], potter.position[1]), 0);
  });
});
