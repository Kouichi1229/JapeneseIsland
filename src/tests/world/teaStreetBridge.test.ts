import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { REVETMENT, RIVER_BANK, TEA_STREET, TEA_STREET_STATIONS } from '@/features/world/engine/teaStreetLayout';
import {
  TEA_STREET_BRIDGE,
  TEA_STREET_BRIDGE_SPAN,
  bridgeDeckUndersideAt,
  bridgeDeckYAt,
  bridgeLampPositions,
  bridgePierTopY,
  bridgePierXs,
  bridgeProfilePoints,
  bridgeRailPostXs,
  bridgeTAt,
  teaStreetBridgeFootprint,
} from '@/features/world/engine/teaStreetBridge';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const channels = (hex: string) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));

describe('金澤茶街・淺野川石橋', () => {
  it('白橋退到街道北側盡頭的河面，只當遠景地標', () => {
    const board = TEA_STREET_STATIONS.find((station) => station.id === 'board')!;
    const footprint = teaStreetBridgeFootprint();
    assert.ok(TEA_STREET_BRIDGE.z < TEA_STREET.endZ, '橋沒有退到街道盡頭之外');
    assert.ok(TEA_STREET_BRIDGE.z < board.z - 20, '橋離河岸佈告欄不夠遠');
    assert.ok(footprint.maxZ < TEA_STREET.endZ, '橋身仍伸進街道範圍');
  });

  it('橋身與石砌護岸、岸邊綠地零交集，木扶手不用開缺口', () => {
    const footprint = teaStreetBridgeFootprint();
    const revetment = {
      minX: REVETMENT.outerX,
      maxX: REVETMENT.innerX,
      minZ: TEA_STREET.endZ,
      maxZ: TEA_STREET.startZ,
    };
    const bank = {
      minX: RIVER_BANK.minX,
      maxX: RIVER_BANK.maxX,
      minZ: TEA_STREET.endZ,
      maxZ: TEA_STREET.startZ,
    };
    const overlaps = (a: { minX: number; maxX: number; minZ: number; maxZ: number }, b: { minX: number; maxX: number; minZ: number; maxZ: number }) => a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;
    assert.equal(overlaps(footprint, revetment), false, '橋身與護岸牆體穿模');
    assert.equal(overlaps(footprint, bank), false, '橋墩與岸邊綠地穿模');
    assert.ok(Math.abs(TEA_STREET_BRIDGE.deckEndY - REVETMENT.topY) <= 0.06, '遠景橋端高度與護岸壓頂不一致');
    assert.ok(TEA_STREET_BRIDGE.quayTopY < TEA_STREET_BRIDGE.deckEndY);
    assert.ok(TEA_STREET_BRIDGE.quayTopY > TEA_STREET.riverY, '石堤整塊沉進水裡');
    assert.ok(TEA_STREET_BRIDGE.riverbedY < TEA_STREET.riverY, '橋台沒有落到河床');
  });

  it('橋台頂比橋面底高 2cm 交疊，接觸面不共面', () => {
    const deckBottom = TEA_STREET_BRIDGE.deckEndY - TEA_STREET_BRIDGE.deckThickness;
    assert.ok(TEA_STREET_BRIDGE.abutmentTopY >= deckBottom);
    assert.ok(TEA_STREET_BRIDGE.abutmentTopY - deckBottom <= 0.03);
  });

  it('橋面是連續拱形：兩端同高、橋心最高、取樣點沒有跳空', () => {
    const near = bridgeDeckYAt(TEA_STREET_BRIDGE.nearX);
    const far = bridgeDeckYAt(TEA_STREET_BRIDGE.farX);
    assert.ok(Math.abs(near - TEA_STREET_BRIDGE.deckEndY) < 1e-9);
    assert.ok(Math.abs(far - TEA_STREET_BRIDGE.deckEndY) < 1e-9);
    assert.equal(bridgeTAt(TEA_STREET_BRIDGE.nearX), 0);
    assert.equal(bridgeTAt(TEA_STREET_BRIDGE.farX), 1);

    const points = bridgeProfilePoints(40);
    assert.equal(points.length, 41);
    for (let index = 1; index < points.length; index += 1) {
      const gap = Math.abs(points[index].x - points[index - 1].x);
      assert.ok(gap > 0 && gap < TEA_STREET_BRIDGE_SPAN / 30, '橋面取樣出現跳空');
      assert.ok(points[index].undersideY < points[index].y);
    }
    const crown = points.reduce((best, point) => (point.y > best.y ? point : best), points[0]);
    assert.ok(Math.abs(crown.y - (TEA_STREET_BRIDGE.deckEndY + TEA_STREET_BRIDGE.deckRise)) < 0.02);
    const slopes = points.slice(1).map((point, index) => point.y - points[index].y);
    const rising = slopes.filter((slope) => slope > 0).length;
    const falling = slopes.filter((slope) => slope < 0).length;
    assert.ok(rising >= 18 && falling >= 18, '橋面不是先升後降的拱形');
    assert.ok(Math.min(...points.map((point) => point.y)) > TEA_STREET.riverY + 2, '橋面離水面太近');
  });

  it('兩座橋墩站在水裡、頂住橋面底，不站在植栽帶上', () => {
    const piers = bridgePierXs();
    assert.equal(piers.length, 2);
    for (const x of piers) {
      assert.ok(x < RIVER_BANK.minX, `橋墩 ${x} 不在水面上`);
      assert.ok(x > TEA_STREET_BRIDGE.farX && x < TEA_STREET_BRIDGE.nearX);
      const top = bridgePierTopY(x);
      assert.ok(top > TEA_STREET.riverY + 1.5, '橋墩沒有露出水面');
      assert.ok(top >= bridgeDeckUndersideAt(x) && top - bridgeDeckUndersideAt(x) <= 0.02, '橋墩沒有頂住橋面');
    }
    assert.ok(piers[0] > piers[1], '橋墩順序應由街道側往對岸');
  });

  it('欄杆立柱等距、含兩端、雙側連續', () => {
    const posts = bridgeRailPostXs();
    assert.ok(posts.length >= 8);
    assert.ok(Math.abs(posts[0] - TEA_STREET_BRIDGE.nearX) < 1e-9);
    assert.ok(Math.abs(posts[posts.length - 1] - TEA_STREET_BRIDGE.farX) < 1e-9);
    for (let index = 1; index < posts.length; index += 1) {
      const spacing = posts[index - 1] - posts[index];
      assert.ok(spacing > 0.5 && spacing <= TEA_STREET_BRIDGE.railPostSpacing + 1e-9, '立柱間距不連續');
    }
    const bridge = read('src/components/world/tea-street/TeaStreetBridge.tsx');
    assert.match(bridge, /bridgeRailPostXs/);
    assert.match(bridge, /for \(const side of \[-1, 1\]\)/);
  });

  it('四顆橋頭燈站在橋面兩端，燈頂高過橋心', () => {
    const lamps = bridgeLampPositions();
    assert.equal(lamps.length, 4);
    const near = lamps.filter((lamp) => lamp.x > TEA_STREET_BRIDGE.nearX - 0.5);
    const far = lamps.filter((lamp) => lamp.x < TEA_STREET_BRIDGE.farX + 0.5);
    assert.equal(near.length, 2);
    assert.equal(far.length, 2);
    const crown = TEA_STREET_BRIDGE.deckEndY + TEA_STREET_BRIDGE.deckRise;
    for (const lamp of lamps) {
      assert.ok(Math.abs(lamp.y - bridgeDeckYAt(lamp.x)) < 1e-9, '橋頭燈浮在橋面上方');
      assert.ok(Math.abs(lamp.z - TEA_STREET_BRIDGE.z) < TEA_STREET_BRIDGE.deckWidth / 2, '橋頭燈跑到橋面外');
      assert.ok(lamp.y + TEA_STREET_BRIDGE.lampHeight > crown, '橋頭燈不夠顯眼');
    }
  });

  it('橋身是米灰色石板，不是一根粗管', () => {
    for (const color of [TEA_STREET_BRIDGE.colors.deck, TEA_STREET_BRIDGE.colors.abutment, TEA_STREET_BRIDGE.colors.pier, TEA_STREET_BRIDGE.colors.rail, TEA_STREET_BRIDGE.colors.quay]) {
      const [r, g, b] = channels(color);
      assert.ok(Math.max(r, g, b) - Math.min(r, g, b) <= 32, `${color} 不是米灰色`);
      assert.ok((r + g + b) / 3 >= 140, `${color} 太暗`);
    }
    assert.ok(TEA_STREET_BRIDGE.deckWidth >= 1.6 && TEA_STREET_BRIDGE.deckWidth <= 2.6);
    assert.ok(TEA_STREET_BRIDGE.deckThickness <= 0.3, '橋面太厚，看起來像粗管');
    const ratio = TEA_STREET_BRIDGE.deckRise / TEA_STREET_BRIDGE_SPAN;
    assert.ok(ratio >= 0.08 && ratio <= 0.2, '拱高比例失衡');
    const bridge = read('src/components/world/tea-street/TeaStreetBridge.tsx');
    assert.equal(/torusGeometry/.test(bridge), false, '石橋又退回粗管圓環');
    assert.match(bridge, /<mesh geometry=\{geometry\} position=\{\[0, 0, BRIDGE\.z\]\}/, '橋面沒有對齊橋軸，會浮在別的水面上');
  });
});
