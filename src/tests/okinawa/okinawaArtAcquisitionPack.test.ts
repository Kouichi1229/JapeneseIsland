import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { OKINAWA_RAIL_PATH } from '@/features/okinawa/engine/okinawaYuiRailPath';
import {
  railStationFrame,
  railStationWorldPoint,
} from '@/features/okinawa/engine/okinawaYuiRailPlatform';
import { OKINAWA_RAIL_STATIONS } from '@/data/okinawa/railStations';
import { SHURI_MINSHUKU } from '@/data/okinawa/shuriMinshuku';
import { OKINAWA_INN_ENTRANCE } from '@/data/okinawa/shuriInnStay';
import { KINJO_STONE_PATH_ENTRANCE_SIGN } from '@/features/okinawa/engine/kinjoStonePathLane';
import {
  SENAGA_DECK,
  SENAGA_DECK_BINOCULAR,
  SENAGA_PARAPET,
} from '@/data/okinawa/senagaTerrace';
import {
  SENAGA_PLAZA_TRUCK,
  SENAGA_SHAVED_ICE_STAND,
} from '@/data/okinawa/senagaPlaza';
import { OKINAWA_SHAVED_ICE_NEAR_RADIUS } from '@/features/okinawa/engine/okinawaShavedIceStand';
import { shuttleBusStopForMap } from '@/data/okinawa/shuttleBus';
import { SHURI_YACHIMUN_WORKSHOP } from '@/data/okinawa/worldProps';
import { SHURI_STREET_CASUAL_NPCS } from '@/data/okinawa/travelCasualChats/zoneShuri';
import { okinawaInnAct } from '@/data/okinawa/shuriInnStay';
import {
  isOkinawaWalkable,
  okinawaHeightAt,
} from '@/features/okinawa/engine/okinawaWalkSurface';
import {
  isOkinawaSceneBlocked,
} from '@/features/okinawa/engine/okinawaSceneMaps';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const lineCount = (path: string) => read(path).replace(/\n$/, '').split('\n').length;
const distance = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

const TSUBOYA = 'src/components/world/scenes/okinawa/landmarks/tsuboya.tsx';
const TERRACES = 'src/components/islands/okinawa/zones/senaga/SenagaTerraces.tsx';
const DECOR = 'src/components/islands/okinawa/zones/senaga/SenagaPlazaDecor.tsx';
const CASUAL = 'src/components/islands/okinawa/casual/OkinawaCasualNpcs.tsx';
const INN_KEEPSAKE = 'src/components/islands/okinawa/shuri/InnBookmarkAcquisition.tsx';

const FILES = [
  TSUBOYA,
  TERRACES,
  DECOR,
  CASUAL,
  INN_KEEPSAKE,
  'src/data/okinawa/worldProps.ts',
  'src/data/okinawa/senagaTerrace.ts',
  'src/data/okinawa/senagaPlazaDecor.ts',
  'src/data/okinawa/railStations.ts',
  'src/data/okinawa/travelCasualChats/zoneShuri.ts',
  'src/components/islands/okinawa/shuri/InnGuestFigure.tsx',
  'src/components/islands/okinawa/shuri/InnKeepsakeCeremony.tsx',
  'src/components/avatar/sanshinBookmarkProp.ts',
];

describe('沖繩美術與獲得動畫修正包', () => {
  it('ゆいレール新路線與月台都避開首里民宿屋頂，不再有軌道穿屋', () => {
    const roof = {
      minX: SHURI_MINSHUKU.x - SHURI_MINSHUKU.bodyWidth / 2 - SHURI_MINSHUKU.roofOverhang,
      maxX: SHURI_MINSHUKU.x + SHURI_MINSHUKU.bodyWidth / 2 + SHURI_MINSHUKU.roofOverhang,
      minZ: SHURI_MINSHUKU.z - SHURI_MINSHUKU.bodyDepth / 2 - SHURI_MINSHUKU.roofOverhang,
      maxZ: SHURI_MINSHUKU.z + SHURI_MINSHUKU.bodyDepth / 2 + SHURI_MINSHUKU.roofOverhang,
    };
    const beamHalf = 0.39;
    for (const point of OKINAWA_RAIL_PATH) {
      const inside = point.x > roof.minX - beamHalf
        && point.x < roof.maxX + beamHalf
        && point.z > roof.minZ - beamHalf
        && point.z < roof.maxZ + beamHalf;
      assert.equal(inside, false, `軌道在 (${point.x.toFixed(2)}, ${point.z.toFixed(2)}) 穿進民宿屋頂`);
    }
    for (const station of OKINAWA_RAIL_STATIONS) {
      const frame = railStationFrame(station.id);
      const corners = [-1, 1].flatMap((us) => [-1, 1].map((vs) => railStationWorldPoint(
        frame,
        (us * station.platformLength) / 2,
        station.platformInset + (vs > 0 ? station.platformWidth : 0),
      )));
      for (const corner of corners) {
        assert.equal(
          corner.x > roof.minX && corner.x < roof.maxX && corner.z > roof.minZ && corner.z < roof.maxZ,
          false,
          `${station.id} 月台角落與民宿屋頂重疊`,
        );
      }
    }
  });

  it('頂樓觀景平台只留女兒牆與單柱式投幣望遠鏡，棚架與屋頂棕櫚樹全部移除', () => {
    const terraces = stripComments(read(TERRACES));
    const deck = stripComments(read('src/components/islands/okinawa/zones/senaga/SenagaTopDeck.tsx'));
    assert.equal(/SENAGA_COAST_LOOKOUT|SENAGA_DECK_HAMMOCK|hammock|lounger|lookout/.test(terraces + deck), false, '頂樓還留著棚架、吊床或躺椅');
    assert.equal(/PalmTree/.test(deck), false, '頂樓平台不可再長棕櫚樹');
    assert.match(deck, /SenagaParapet/);
    assert.match(deck, /SenagaCoinBinocular/);
    assert.ok(SENAGA_PARAPET.wallHeight + SENAGA_PARAPET.capHeight <= 1.05, '女兒牆太高，會擋住人物上半身');
    assert.ok(SENAGA_PARAPET.wallHeight + SENAGA_PARAPET.capHeight >= 0.95);
    const outerZ = SENAGA_DECK.z - SENAGA_DECK.depth / 2;
    assert.ok(SENAGA_DECK_BINOCULAR.z > outerZ, '望遠鏡必須站在平台內側');
    assert.equal(SENAGA_DECK_BINOCULAR.y, SENAGA_DECK.y);
    assert.equal(SENAGA_DECK_BINOCULAR.rotation, Math.PI, '望遠鏡必須面向外海');
  });

  it('刨冰攤靠路口，白色鳥居與其碰撞箱已從場景移除', () => {
    const stop = shuttleBusStopForMap('senaga-resort');
    assert.ok(stop);
    assert.ok(distance(SENAGA_PLAZA_TRUCK, stop!.park) < 8, '刨冰攤必須靠近接駁巴士路口');
    assert.ok(distance(SENAGA_PLAZA_TRUCK, SENAGA_SHAVED_ICE_STAND.service) <= OKINAWA_SHAVED_ICE_NEAR_RADIUS);
    assert.equal(isOkinawaSceneBlocked('senaga-resort', SENAGA_SHAVED_ICE_STAND.service.x, SENAGA_SHAVED_ICE_STAND.service.z), false);
    const decor = stripComments(read(DECOR));
    assert.equal(/PhotoFrameGate|SENAGA_PLAZA_PHOTO_FRAME/.test(decor), false, '白色鳥居仍在畫面中');
    const decorData = stripComments(read('src/data/okinawa/senagaPlazaDecor.ts'));
    assert.equal(/senaga-photo-frame-pillar/.test(decorData), false, '白色鳥居的碰撞箱仍在');
  });

  it('首里三位 NPC 分別在石疊道入口、民宿門口左側與工坊內，並有常駐對話氣泡', () => {
    const byId = new Map(SHURI_STREET_CASUAL_NPCS.map((npc) => [npc.id, npc]));
    const grandma = byId.get('shuri-grandma');
    const helper = byId.get('minshuku-helper');
    const potter = byId.get('tsuboya-potter');
    assert.ok(grandma && helper && potter);
    assert.ok(
      distance({ x: grandma!.position[0], z: grandma!.position[1] }, KINJO_STONE_PATH_ENTRANCE_SIGN) < 2.4,
      '老奶奶不在金城町石疊道入口立牌旁',
    );
    assert.equal(isOkinawaWalkable(helper!.position[0], helper!.position[1]), true);
    assert.ok(helper!.position[0] < OKINAWA_INN_ENTRANCE.doorX - 1.0, '民宿小幫手要站在門口左側');
    assert.ok(
      distance(
        { x: helper!.position[0], z: helper!.position[1] },
        { x: OKINAWA_INN_ENTRANCE.doorX, z: OKINAWA_INN_ENTRANCE.doorZ },
      ) < 4.0,
      '民宿小幫手不在古民家民宿門口',
    );
    assert.equal(isOkinawaWalkable(potter!.position[0], potter!.position[1]), true);
    assert.ok(distance({ x: potter!.position[0], z: potter!.position[1] }, SHURI_YACHIMUN_WORKSHOP.masterStand) < 0.01);
    const casual = stripComments(read(CASUAL));
    assert.match(casual, /function ShuriChatMarker/);
    assert.match(casual, /npc\.zoneId === 'shuri-street' && !near && !talking/);
    assert.match(casual, /<ShuriChatMarker \/>/);
  });

  it('やちむん工坊蓋在窯前空地，師父站屋簷內，窯有窯口與冒煙', () => {
    const { local } = SHURI_YACHIMUN_WORKSHOP;
    assert.ok(local.masterLocal.z > local.centerZ - local.depth / 2);
    assert.ok(local.masterLocal.z < local.centerZ + local.depth / 2);
    assert.ok(Math.abs(local.masterLocal.x - local.centerX) < local.width / 2);
    assert.ok(Math.abs(local.wheelLocal.x - local.centerX) < local.width / 2);
    assert.ok(Math.abs(local.rackLocal.x - local.centerX) < local.width / 2);
    assert.ok(distance(local.wheelLocal, local.rackLocal) > 1.0, '拉坯台與陶器架不可擠在一起');
    const source = stripComments(read(TSUBOYA));
    for (const token of ['PotteryWheel', 'PotteryRack', 'KilnMouth', 'KilnSmoke', 'emissive', 'opacity']) {
      assert.match(source, new RegExp(token), `工坊缺少 ${token}`);
    }
    assert.match(source, /<YachimunWorkshop \/>/);
    const master = SHURI_STREET_CASUAL_NPCS.find((npc) => npc.id === 'tsuboya-potter')!;
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', master.position[0], master.position[1]), false);
    assert.ok(okinawaHeightAt(master.position[0], master.position[1]) >= 0);
  });

  it('第三幕字卡與獎勵仍是三味線書籤，且不碰存檔', () => {
    const reward = okinawaInnAct('farewell').reward;
    assert.ok(reward);
    const ceremony = stripComments(read('src/components/islands/okinawa/shuri/InnKeepsakeCeremony.tsx'));
    assert.match(ceremony, /獲得三味線書籤|keepsakeTitle/);
    const sources = [ceremony, read(INN_KEEPSAKE), stripComments(read(TSUBOYA)), stripComments(read(TERRACES))];
    assert.equal(sources.some((source) => /localStorage|sessionStorage/.test(source)), false);
  });

  it('本次修改的檔案全部在 400 行以內', () => {
    for (const path of FILES) assert.ok(lineCount(path) <= 400, `${path} 超過 400 行`);
  });
});
