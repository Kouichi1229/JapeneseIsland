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
import {
  OKINAWA_OBSTACLE_BOXES,
  SHURI_YACHIMUN_WORKSHOP,
} from '@/data/okinawa/worldProps';
import {
  isOkinawaWalkable,
  okinawaHeightAt,
  OKINAWA_TAKETOMI_ISLET,
} from '@/features/okinawa/engine/okinawaWalkSurface';
import { isOkinawaSceneBlocked } from '@/features/okinawa/engine/okinawaSceneMaps';
import { SHURI_ENGAWA_BENCHES, SHURI_MINSHUKU } from '@/data/okinawa/shuriMinshuku';
import {
  OKINAWA_INN_DOOR_HOTZONE,
  OKINAWA_INN_ENTRANCE,
} from '@/data/okinawa/shuriInnStay';
import {
  SENAGA_CLUSTER,
  SENAGA_CLUSTER_SHOPS,
  SENAGA_COAST_LOOKOUT,
  SENAGA_DECK,
  SENAGA_DECK_HAMMOCK,
} from '@/data/okinawa/senagaTerrace';
import { isInsideSenagaPlazaFloor } from '@/data/okinawa/senagaPlaza';
import { groundBlendBands, meadowScatterPositions, mixHex } from '@/features/okinawa/engine/okinawaGroundBlend';
import { SHURI_STREET_CASUAL_NPCS } from '@/data/okinawa/travelCasualChats/zoneShuri';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const lineCount = (path: string) => read(path).replace(/\n$/, '').split('\n').length;
const distance = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

const TSUBOYA = 'src/components/world/scenes/okinawa/landmarks/tsuboya.tsx';
const SENAGA_PLAZA = 'src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx';
const TAKETOMI_ZONE = 'src/components/islands/okinawa/zones/TaketomiBeachZone.tsx';
const KOMINKA = 'src/components/islands/okinawa/zones/shuri/ShuriMinshukuKominka.tsx';
const BOARDWALK = 'src/components/world/scenes/okinawa/landmarks/taketomi/boardwalk.tsx';
const INN_CSS = 'src/styles/okinawaInn.css';

const NEW_FILES = [
  'src/features/okinawa/engine/okinawaGroundBlend.ts',
  'src/components/islands/okinawa/zones/okinawaGroundDecor.tsx',
  'src/components/islands/okinawa/zones/okinawaMapGround.tsx',
  'src/components/islands/okinawa/okinawaCoastalPath.tsx',
  SENAGA_PLAZA,
  BOARDWALK,
  KOMINKA,
  TSUBOYA,
  'src/data/okinawa/worldProps.ts',
  'src/data/okinawa/shuriMinshuku.ts',
  'src/data/okinawa/shuriInnStay.ts',
  'src/data/okinawa/senagaPlaza.ts',
];

/** 工坊外框（含 0.4m 屋簷餘裕）的取樣點。 */
function yachimunFootprint(): { x: number; z: number }[] {
  const w = SHURI_YACHIMUN_WORKSHOP;
  const L = w.local;
  const cos = Math.cos(w.rotation);
  const sin = Math.sin(w.rotation);
  const toWorld = (lx: number, lz: number) => ({
    x: w.origin.x + w.scale * (lx * cos + lz * sin),
    z: w.origin.z + w.scale * (-lx * sin + lz * cos),
  });
  const points: { x: number; z: number }[] = [];
  const pad = 0.4;
  for (let lx = L.centerX - L.width / 2 - pad; lx <= L.centerX + L.width / 2 + pad + 1e-9; lx += 0.2) {
    for (let lz = L.centerZ - L.depth / 2 - pad; lz <= L.centerZ + L.depth / 2 + pad + 1e-9; lz += 0.2) {
      points.push(toWorld(lx, lz));
    }
  }
  return points;
}

/** 軌道與三座月台（含階梯）的取樣點。 */
function railCorridorPoints(): { x: number; z: number }[] {
  const points: { x: number; z: number }[] = Array.from(OKINAWA_RAIL_PATH).map((s) => ({ x: s.x, z: s.z }));
  for (const station of OKINAWA_RAIL_STATIONS) {
    const frame = railStationFrame(station.id);
    for (let u = -station.platformLength / 2; u <= station.platformLength / 2 + 1e-9; u += 0.15) {
      for (let v = station.platformInset; v <= station.platformInset + station.platformWidth + 1e-9; v += 0.15) {
        points.push(railStationWorldPoint(frame, u, v));
      }
    }
    const stairU = station.stairEnd * (station.platformLength / 2 + 1.8);
    for (let v = station.platformInset; v <= station.platformInset + station.platformWidth + 1e-9; v += 0.15) {
      points.push(railStationWorldPoint(frame, stairU, v));
    }
  }
  return points;
}

describe('沖繩美術修正包 1：やちむん工坊遠離輕軌，星砂海灘保持原貌', () => {
  const corridor = railCorridorPoints();

  it('工坊外框每個取樣點都離軌道與月台至少 2m，建築不重疊輕軌', () => {
    let min = Infinity;
    for (const point of yachimunFootprint()) {
      for (const rail of corridor) min = Math.min(min, distance(point, rail));
    }
    assert.ok(min >= 2, `工坊仍離軌道/月台只有 ${min.toFixed(2)}m`);
  });

  it('工坊仍蓋在窯前空地：師父、拉坯台與陶器架都在屋簷內且可走', () => {
    const { local } = SHURI_YACHIMUN_WORKSHOP;
    assert.ok(local.masterLocal.z > local.centerZ - local.depth / 2);
    assert.ok(local.masterLocal.z < local.centerZ + local.depth / 2);
    const potter = SHURI_STREET_CASUAL_NPCS.find((npc) => npc.id === 'tsuboya-potter')!;
    assert.equal(isOkinawaWalkable(potter.position[0], potter.position[1]), true);
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', potter.position[0], potter.position[1]), false);
    assert.ok(okinawaHeightAt(potter.position[0], potter.position[1]) >= 0);
    assert.match(stripComments(read(TSUBOYA)), /<YachimunWorkshop \/>/);
  });

  it('瀬長島露台與小店只在瀬長島，不會出現在星砂海灘模組', () => {
    const taketomi = stripComments(read(TAKETOMI_ZONE));
    assert.equal(/SenagaTerraces|SENAGA_CLUSTER|SENAGA_DECK|SENAGA_COAST_LOOKOUT|SENAGA_DECK_HAMMOCK/.test(taketomi), false);
    const islet = OKINAWA_TAKETOMI_ISLET;
    for (const shop of SENAGA_CLUSTER_SHOPS) {
      assert.ok(distance(shop, islet) > islet.radius + 1, `${shop.id} 跑到星砂沙洲`);
    }
    const deckPoint = { x: SENAGA_CLUSTER.centerX, z: SENAGA_DECK.z };
    for (const point of [deckPoint, SENAGA_COAST_LOOKOUT, SENAGA_DECK_HAMMOCK]) {
      assert.ok(distance(point, islet) > islet.radius + 1);
    }
  });

  it('星砂海灘不放任何瀬長島建築，灰色矩形廣場也沒有延伸過來', () => {
    const islet = OKINAWA_TAKETOMI_ISLET;
    for (const box of OKINAWA_OBSTACLE_BOXES.filter((entry) => entry.id.startsWith('senaga-'))) {
      const center = { x: (box.minX + box.maxX) / 2, z: (box.minZ + box.maxZ) / 2 };
      assert.ok(distance(center, islet) > islet.radius, `${box.id} 是星砂海灘上的建築`);
    }
    assert.equal(isInsideSenagaPlazaFloor(islet.x, islet.z), false);
  });
});

describe('沖繩美術修正包 2：地表漸層、木棧道不規則與空地花草', () => {
  it('灰色矩形地板已從廣場移除，改為有機橢圓＋漸層過渡', () => {
    const plaza = stripComments(read(SENAGA_PLAZA));
    assert.equal(
      /<planeGeometry args=\{\[SENAGA_PLAZA_EAST_PLAIN\.width, SENAGA_PLAZA_EAST_PLAIN\.depth\]\}/.test(plaza),
      false,
    );
    assert.match(plaza, /GroundBlendBands/);
    assert.match(plaza, /ScatterMeadow/);
    for (const path of ['src/components/islands/okinawa/zones/okinawaMapGround.tsx', 'src/components/islands/okinawa/okinawaCoastalPath.tsx']) {
      assert.match(stripComments(read(path)), /GroundBlendBands/, `${path} 缺少草地/沙灘漸層`);
    }
  });

  it('漸層色帶是真正的中間色，不是硬切兩色', () => {
    assert.equal(mixHex('#000000', '#ffffff', 0.5).toLowerCase(), '#808080');
    const bands = groundBlendBands('#a9c47f', '#f4e8c1', 5, 0.8);
    assert.equal(bands.length, 5);
    assert.ok(Math.abs(bands[0].inner - 0.8) < 1e-9);
    assert.ok(Math.abs(bands[bands.length - 1].outer - 1) < 1e-9);
    assert.equal(new Set(bands.map((band) => band.color)).size >= 4, true);
  });

  it('空地花草散佈避開廣場與露台，且都落在指定環帶內', () => {
    const avoid = [{ x: 0, z: 0, radius: 7 }];
    const points = meadowScatterPositions(42, 14, 6, 12, avoid);
    assert.ok(points.length >= 8, '花草取樣太少');
    for (const point of points) {
      const radius = Math.hypot(point.x, point.z);
      assert.ok(radius >= 6 && radius <= 12, `花草 (${point.x.toFixed(2)}, ${point.z.toFixed(2)}) 跑出環帶`);
      assert.ok(Math.hypot(point.x, point.z) > 7, '花草長進廣場');
      assert.ok(point.kind === 'grass' || point.kind === 'flower');
    }
  });

  it('星砂木棧道每片木板長短不一，海側邊緣不再是一條直邊', () => {
    const boardwalk = stripComments(read(BOARDWALK));
    assert.match(boardwalk, /plankWidth/);
    assert.match(boardwalk, /Math\.sin\(index/);
    assert.equal(/boxGeometry args=\{\[width, 0\.05, plankDepth \* 0\.86\]\}/.test(boardwalk), false);
  });
});

describe('沖繩美術修正包 3：民宿門牆熱區與緣側長椅', () => {
  const kominka = stripComments(read(KOMINKA));

  it('門上方有閃爍向下箭頭與放大的「入住古民家」字卡，整面門牆可點', () => {
    assert.match(kominka, /okinawa-inn-door-marker/);
    assert.match(kominka, /okinawa-inn-door-marker-arrow/);
    assert.match(kominka, /<svg/);
    assert.match(kominka, /<strong className="okinawa-inn-door-marker-title">\{label\}<\/strong>/);
    assert.match(kominka, /onClick=\{openAndEnter\}/);
    assert.match(read(INN_CSS), /@keyframes okinawa-inn-arrow-blink/);
    assert.match(read(INN_CSS), /font-size: 17px/);
  });

  it('緣側只在左右兩側各一張長椅，坐下熱區與門牆熱區不重疊', () => {
    assert.equal(SHURI_ENGAWA_BENCHES.length, 2);
    for (const bench of SHURI_ENGAWA_BENCHES) {
      const leftOfDoor = bench.x + (bench.width + 0.5) / 2 <= OKINAWA_INN_DOOR_HOTZONE.minX;
      const rightOfDoor = bench.x - (bench.width + 0.5) / 2 >= OKINAWA_INN_DOOR_HOTZONE.maxX;
      assert.ok(leftOfDoor || rightOfDoor, `${bench.id} 的坐下熱區壓到門牆`);
    }
    assert.ok(OKINAWA_INN_DOOR_HOTZONE.maxX - OKINAWA_INN_DOOR_HOTZONE.minX < 3);
    assert.ok(SHURI_MINSHUKU.x > OKINAWA_INN_ENTRANCE.doorX - 2);
  });
});

describe('沖繩美術修正包 4：書籤字卡改為置中橫式小卡', () => {
  const css = read(INN_CSS);
  const rule = (selector: string): string => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
    return match?.[1] ?? '';
  };

  it('卡片橫向排列、高度自動、最大寬度不超過畫面 60%', () => {
    const card = rule('.okinawa-keepsake-card');
    assert.match(card, /flex-direction:\s*row/);
    assert.match(card, /height:\s*auto/);
    assert.match(card, /max-width:\s*min\(60vw/);
    assert.equal(/flex-direction:\s*column/.test(card), false, '書籤字卡不可變直式長條');
    assert.equal(/min-height:\s*\d{2,}px/.test(card), false, '卡片高度必須自動');
  });

  it('整張字卡在畫面正中央，不再貼在上方', () => {
    const wrap = rule('.okinawa-keepsake');
    assert.match(wrap, /align-items:\s*center/);
    assert.match(wrap, /justify-content:\s*center/);
    assert.equal(/padding-top/.test(wrap), false);
  });
});

describe('沖繩美術修正包：規模與分層', () => {
  it('所有新增與修改的檔案都在 400 行以內', () => {
    for (const path of NEW_FILES) assert.ok(lineCount(path) <= 400, `${path} 有 ${lineCount(path)} 行`);
  });

  it('地表漸層純計算留在 engine，不引入 three／React／瀏覽器 API', () => {
    const engine = stripComments(read('src/features/okinawa/engine/okinawaGroundBlend.ts'));
    assert.equal(/from\s+['"](three|react|@react-three)['"]/.test(engine), false);
    assert.equal(/localStorage|window\.|document\./.test(engine), false);
  });

  it('這些場景檔案不直接碰存檔', () => {
    for (const path of [SENAGA_PLAZA, KOMINKA, TSUBOYA, BOARDWALK]) {
      assert.equal(/localStorage|sessionStorage/.test(stripComments(read(path))), false, `${path} 碰到存檔`);
    }
  });
});
