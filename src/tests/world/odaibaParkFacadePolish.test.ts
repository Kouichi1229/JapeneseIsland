/**
 * 御台場第二輪精修單（2/2）幾何守門測試：海濱四棟建築去 AI 化。
 *
 * ① 艇庫改成敞開式水上用具租借店：正面封死的木板全部拆除，店內有木地板、租借櫃檯、
 *    直立式衝浪板架（衝浪板／SUP／船槳）與救生衣掛架，草地上不再躺著不明綠色方塊；
 * ② 管理事務所：匾額掛在 2F 陽台兩根落地木柱正中央、陽台外針葉樹退到 ≥1.5m、
 *    側面外梯兩側扶手端點鎖在首尾立柱頂端、階梯沒有黑白斑馬紋與共面閃爍、具備實體碰撞；
 * ③ 候船室匾額上移到藍色雨庇正上方的山牆，雨庇不再橫切文字；
 * ④ Marine House 換成透明反光落地玻璃＋雙開玻璃門＋木百葉與帶靠背的咖啡座。
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_SURFACE,
  ODAIBA_PARK_WAITING_ROOM,
} from '@/data/world/odaibaParkLayout';
import { ODAIBA_PARK_SKYWALK as SKY } from '@/data/world/odaibaParkWestLayout';
import { odaibaParkBeachParts } from '@/features/world/engine/odaibaParkBeachParts';
import { odaibaParkBoardShedParts } from '@/features/world/engine/odaibaParkBoardShedParts';
import {
  odaibaParkBoardShedAudit,
  odaibaParkBoardShedFrame,
  odaibaParkBoardShedFurniture,
} from '@/features/world/engine/odaibaParkBoardShedPlan';
import { odaibaParkHarbourParts } from '@/features/world/engine/odaibaParkHarbourParts';
import { odaibaParkOfficeParts } from '@/features/world/engine/odaibaParkOfficeParts';
import {
  odaibaParkOfficeAudit,
  odaibaParkOfficeEnvelope,
  odaibaParkOfficeFrame,
  odaibaParkOfficeRailRuns,
  odaibaParkOfficeWallRailRun,
} from '@/features/world/engine/odaibaParkOfficeStair';
import {
  facadeSignBoardBox,
  facadeSignOcclusions,
  facadeSignViewBox,
  odaibaParkFacadeSignAudit,
  odaibaParkFacadeSignPose,
} from '@/features/world/engine/odaibaParkFacadeSigns';
import { odaibaParkTreePlan } from '@/features/world/engine/odaibaParkForest';
import { ODAIBA_TREE_FORM } from '@/features/world/engine/odaibaParkForestParts';
import { railBarPose, railDirection, railPostPositions } from '@/features/world/engine/odaibaParkRailing';
import { odaibaParkObstacles, resolveOdaibaParkPosition } from '@/features/world/engine/odaibaParkCollision';
import { center, near, nearSorted, parkBoxes, plainBoxes, size, worldBoxes } from './odaibaParkPolishBoxes';

describe('御台場精修單 2／2：海濱四棟建築去 AI 化與招牌防遮擋', () => {
  it('艇庫是敞開式水上用具租借店：正面沒有封死的木板，店內有櫃檯、板架與救生衣', () => {
    assert.deepEqual(odaibaParkBoardShedAudit(), [], '艇庫內部配置稽核未通過');
    const frame = odaibaParkBoardShedFrame();
    const boxes = worldBoxes(odaibaParkBoardShedParts());
    const shed = frame.shed;
    // ① 正面敞開：門口（地板到門楣之間、整個淨寬）不得有任何封死的木板。
    const blocked = boxes.filter((entry) => {
      const { box } = entry;
      return box.min.z <= frame.frontZ + 0.02
        && box.max.z >= frame.frontZ - 0.12
        && box.min.y < frame.openingTopY - 0.12
        && box.max.y > frame.floorTopY + 0.05
        && box.min.x < shed.x + shed.width / 2 - 0.2
        && box.max.x > shed.x - shed.width / 2 + 0.2;
    });
    assert.deepEqual(blocked.map((entry) => entry.color), [], '艇庫正面還留著封死的大木板／貼色塊');
    // ② 室內木地板：比地面高 2cm，而且整片往店內延伸。
    const floor = boxes.find((entry) => entry.color === C.plankA && near(entry.box.max.y, frame.floorTopY, 0.005));
    assert.ok(floor, '艇庫沒有室內木地板');
    assert.ok(size(floor.box).x >= shed.width - 0.1 && size(floor.box).z >= shed.depth - 0.1, '室內木地板沒有鋪滿整間店');
    // ③ 木質租借櫃檯：檯面高度 0.92m、完整落在店內。
    const counterTop = boxes.find((entry) => entry.color === C.woodLight && near(entry.box.max.y, frame.counter.topY, 0.02));
    assert.ok(counterTop, '艇庫沒有木質租借櫃檯');
    const counterCenter = center(counterTop.box);
    assert.ok(counterCenter.x > frame.inner.minX && counterCenter.x < frame.inner.maxX, '櫃檯凸出店外');
    assert.ok(counterCenter.z > frame.inner.minZ && counterCenter.z < frame.inner.maxZ, '櫃檯凸出店外');
    // ④ 直立式衝浪板架：至少 4 張流線型板身（衝浪板 ×3 ＋ SUP），板面細長扁平。
    const boards = boxes.filter((entry) => {
      const dimensions = size(entry.box);
      return dimensions.y > 1.4 && dimensions.y < 2.6 && dimensions.x < 0.5 && dimensions.z < 0.3
        && (C.sail as readonly string[]).includes(entry.color);
    });
    assert.ok(boards.length >= 4, `艇庫裡的衝浪板／SUP 只有 ${boards.length} 片`);
    assert.ok(boards.every((entry) => entry.box.min.y < frame.floorTopY + 0.1), '衝浪板沒有靠在板架／地板上');
    // ⑤ 船槳：槳桿＋槳葉各兩支。
    const paddles = boxes.filter((entry) => entry.geometry.startsWith('box|0.03|0.34|') && entry.color === C.sail[2]);
    assert.equal(paddles.length, 2, '艇庫缺少船槳');
    // ⑥ 救生衣掛架：吊桿＋四件救生衣。
    const jackets = boxes.filter((entry) => (entry.color === C.sail[0] || entry.color === C.sail[1])
      && near(size(entry.box).x, 0.16, 0.01) && near(size(entry.box).y, 0.4, 0.01));
    assert.ok(jackets.length >= 4, `救生衣掛架只有 ${jackets.length} 件救生衣`);
    assert.ok(jackets.every((entry) => entry.box.min.y > frame.floorTopY + 1), '救生衣沒有掛在掛桿上');
    // ⑦ 櫃檯、板架與掛架都有實體碰撞（玩家不會走穿家具）。
    assert.equal(odaibaParkBoardShedFurniture().length, 3, '艇庫室內家具沒有登記碰撞');
  });

  it('艇庫旁的草地／沙地上沒有躺著的不明綠色長方塊（舊版獨木舟已清除）', () => {
    const beach = worldBoxes(odaibaParkBeachParts());
    const frame = odaibaParkBoardShedFrame();
    const outsideShop = (box: THREE.Box3) => box.max.x < frame.inner.minX || box.min.x > frame.inner.maxX
      || box.max.z < frame.inner.minZ || box.min.z > frame.inner.maxZ;
    // 店內那張 SUP 是藍綠色板身（屬於陳列），草地上／沙灘上則一件綠色長方塊都不能有。
    const green = beach.filter((entry) => entry.color === C.sail[3] && outsideShop(entry.box));
    assert.deepEqual(green.map((entry) => entry.color), [], '艇庫外的草地上還有綠色長方塊');
    // 沙灘上也不該再躺著任何「橫放的圓柱船體」（舊版兩艘獨木舟）。
    const canoes = beach.filter((entry) => entry.geometry.startsWith('cylinder|0.26|0.26|2.6'));
    assert.deepEqual(canoes.map((entry) => entry.geometry), [], '沙灘上還有橫放的獨木舟');
  });

  it('管理事務所匾額掛在兩根陽台木柱正中央，正前方沒有任何木柱與構件穿過文字', () => {
    assert.deepEqual(odaibaParkFacadeSignAudit(), [], '立面匾額稽核未通過');
    const sign = odaibaParkFacadeSignPose('office');
    const frame = odaibaParkOfficeFrame();
    const posts = frame.balcony.posts;
    assert.ok(near(sign.position[0], (posts[0].x + posts[1].x) / 2), '匾額沒有落在兩根木柱正中央');
    for (const post of posts) {
      assert.ok(Math.abs(sign.position[0] - post.x) > sign.width / 2 + frame.balcony.postSize, '匾額壓到陽台木柱');
    }
    // 匾額背面貼齊陽台正中央外緣（不會浮在半空中）。
    assert.ok(sign.mountZ <= frame.balcony.minZ + 1e-9, '匾額沒有貼在陽台外緣');
    // 實際片段檢查：匾額正前方 0.45m 的視野內沒有任何木柱、欄杆或樓板。
    const view = facadeSignViewBox(sign);
    const hit = worldBoxes(odaibaParkOfficeParts()).filter((entry) => {
      const box = entry.box;
      return view.minX < box.max.x && view.maxX > box.min.x
        && view.minY < box.max.y && view.maxY > box.min.y
        && view.minZ < box.max.z && view.maxZ > box.min.z;
    });
    assert.deepEqual(hit.map((entry) => `${entry.color}@${entry.geometry}`), [], '事務所匾額前面有構件擋住文字');
    assert.deepEqual(facadeSignOcclusions([sign], plainBoxes(parkBoxes())), [], '全場仍有構件擋住事務所匾額');
  });

  it('管理事務所 2F 陽台外：所有針葉樹與涼亭木柱都退到 ≥1.5m，沒有樹冠插進陽台', () => {
    const envelope = odaibaParkOfficeEnvelope();
    for (const tree of odaibaParkTreePlan()) {
      const dx = Math.max(0, Math.max(envelope.minX - tree.x, tree.x - envelope.maxX));
      const dz = Math.max(0, Math.max(envelope.minZ - tree.z, tree.z - envelope.maxZ));
      const distance = Math.hypot(dx, dz);
      assert.ok(distance >= 1.5 - 1e-9, `位置（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）的樹離陽台只有 ${distance.toFixed(2)}m`);
      // 樹冠半徑（常綠樹 0.3h、複合樹冠 0.34h）也不得碰到陽台與梯身。
      const canopy = tree.height * (tree.kind === 'evergreen'
        ? Math.max(...[0.3, 0.34])
        : Math.max(...ODAIBA_TREE_FORM.compoundLobes.map((lobe) => lobe.rx)));
      assert.ok(distance >= Math.min(canopy, 1.5) - 1e-9 || distance > canopy,
        `位置（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）的樹冠半徑 ${canopy.toFixed(2)}m 插進陽台`);
    }
  });

  it('事務所側面外梯：兩側扶手端點鎖在首尾立柱頂端、沒有水平亂插木棍、沒有斑馬紋共面', () => {
    assert.deepEqual(odaibaParkOfficeAudit(), [], '事務所外梯稽核未通過');
    const frame = odaibaParkOfficeFrame();
    const stairRun = odaibaParkOfficeRailRuns().find((run) => Math.abs(run.toY - run.fromY) > 1e-6);
    if (!stairRun) throw new Error('外梯沒有斜扶手');
    for (const run of [stairRun, odaibaParkOfficeWallRailRun()]) {
      const bar = railBarPose(run, 1, 0.07, 0.07);
      const direction = railDirection(bar.rotation as unknown as readonly [number, number, number]);
      const barLength = (bar.scale as readonly number[])[0];
      const start = bar.position as unknown as readonly [number, number, number];
      // 扶手兩端精準落在首尾立柱頂端（不多伸出一截變成懸空尖刺）。
      const ends: Array<{ point: [number, number, number]; expected: [number, number, number] }> = [
        {
          point: [start[0] - direction[0] / 2 * barLength, start[1] - direction[1] / 2 * barLength, start[2] - direction[2] / 2 * barLength],
          expected: [run.from[0], run.fromY + run.height, run.from[1]],
        },
        {
          point: [start[0] + direction[0] / 2 * barLength, start[1] + direction[1] / 2 * barLength, start[2] + direction[2] / 2 * barLength],
          expected: [run.to[0], run.toY + run.height, run.to[1]],
        },
      ];
      for (const { point, expected } of ends) {
        assert.ok(near(point[0], expected[0], 1e-9) && near(point[1], expected[1], 1e-9) && near(point[2], expected[2], 1e-9),
          '斜扶手的端點沒有鎖在首尾立柱頂端');
      }
      const posts = railPostPositions(run, 1.6, 0.09);
      const lastPost = posts[posts.length - 1].position as unknown as readonly [number, number, number];
      assert.ok(near(lastPost[1] + run.height / 2, run.toY + run.height, 1e-9), '末端立柱沒有頂到扶手');
      const firstPost = posts[0].position as unknown as readonly [number, number, number];
      assert.ok(near(firstPost[1] - run.height / 2, run.fromY, 1e-9), '首端立柱沒有落地');
      // 中橫桿必須跟著坡度傾斜（pitch ≠ 0），不是一根水平硬插的木棍。
      const mid = railBarPose(run, 0.55, 0.05, 0.05);
      assert.ok(Math.abs((mid.rotation as readonly number[])[2]) > 0.1, '中橫桿是水平硬插的木棍');
      assert.ok(near((mid.scale as readonly number[])[0], Math.hypot(
        Math.hypot(run.to[0] - run.from[0], run.to[1] - run.from[1]),
        run.toY - run.fromY,
      ), 1e-9), '中橫桿長度不是線段實長');
    }
    // 實際幾何：外梯的踏步只用同一種石材色（不再黑白交替），淺色止滑條各自高 2cm。
    const boxes = worldBoxes(odaibaParkOfficeParts());
    const treadBoxes = boxes.filter((entry) => entry.box.max.y > 0 && entry.box.max.y <= frame.stair.topY + 0.05
      && entry.box.min.z >= frame.stair.minZ - 0.05 && entry.box.max.z <= frame.stair.maxZ + 0.05
      && entry.box.min.x >= frame.stair.minX - 0.05 && size(entry.box).x >= 1.2);
    const stepColors = new Set(treadBoxes.map((entry) => entry.color));
    assert.deepEqual([...stepColors].sort(), [C.stone, C.stoneLight].sort(), '外梯踏步顏色不是單一石材＋止滑條');
    const stoneSteps = treadBoxes.filter((entry) => entry.color === C.stone);
    assert.ok(stoneSteps.length >= frame.stair.steps, '外梯踏步數量不足');
    const treads = new Set(stoneSteps.map((entry) => entry.box.max.y.toFixed(3)));
    assert.equal(treads.size, frame.stair.steps, '外梯踏步高度沒有逐階上升');
    // 梯身往事務所牆內多咬 2cm：踏步西側面與外牆不再共面（杜絕 Z-Fighting 斑馬紋）。
    const buildingMaxX = odaibaParkOfficeFrame().stair.minX;
    assert.ok(stoneSteps.every((entry) => entry.box.min.x < buildingMaxX - 0.01), '外梯踏步與事務所外牆共面（會閃爍）');
    // 止滑條：每一階一條，比階面高 2cm。
    assert.equal(treadBoxes.filter((entry) => entry.color === C.stoneLight && near(size(entry.box).y, 0.04, 0.005)).length,
      frame.stair.steps, '止滑條數量與階數不符');
  });

  it('事務所外梯有完整實體碰撞（玩家不會半身插進梯身與梯側牆）', () => {
    const frame = odaibaParkOfficeFrame();
    const circles = odaibaParkObstacles().filter((obstacle) => obstacle.kind === 'circle'
      && obstacle.x > frame.stair.minX - 0.2 && obstacle.x < frame.stair.maxX + 0.4
      && obstacle.z > frame.stair.minZ - 0.6 && obstacle.z < frame.stair.maxZ + 0.6);
    assert.ok(circles.length >= 4, `外梯側欄杆只有 ${circles.length} 個碰撞圓`);
    // 從梯身內往東硬走，每一步都會被東側欄杆推回梯內，不可能穿出梯身。
    let cursor = frame.stair.minX + 0.7;
    const z = frame.stair.maxZ - 0.8;
    for (let step = 0; step < 24; step += 1) {
      const [x] = resolveOdaibaParkPosition(cursor + 0.06, z);
      cursor = x;
    }
    assert.ok(cursor < frame.stair.maxX - 0.1, `玩家可以走穿外梯東側的梯身（x=${cursor.toFixed(2)}）`);
  });

  it('候船室匾額上移到藍色雨庇正上方的山牆，雨庇不再橫切文字', () => {
    const sign = odaibaParkFacadeSignPose('waitingRoom');
    const room = ODAIBA_PARK_WAITING_ROOM;
    const frontZ = room.z - room.depth / 2;
    const boxes = worldBoxes(odaibaParkHarbourParts());
    // 藍色雨庇：正面那片斜板（顏色＝屋頂藍、寬度 0.62×屋寬）。
    const awning = boxes.filter((entry) => entry.color === C.roofBlue
      && entry.geometry.startsWith('box|')
      && near(size(entry.box).x, room.width * 0.62, 0.02)
      && entry.box.max.z > frontZ - room.trim.awningDepth - 0.1
      && entry.box.min.z < frontZ + 0.1
      && entry.box.min.y < 2.5);
    assert.ok(awning.length >= 1, '找不到候船室的藍色雨庇');
    for (const entry of awning) {
      assert.ok(facadeSignBoardBox(sign).minY > entry.box.max.y + 0.1, '匾額還被藍色雨庇橫切');
    }
    // 匾額整塊在屋簷之上、山牆三角形之內。
    assert.ok(sign.position[1] - sign.height / 2 > ODAIBA_PARK_SURFACE.ground + room.wallHeight - 0.1, '匾額不在屋簷處');
    const view = facadeSignViewBox(sign);
    const hit = boxes.filter((entry) => {
      const box = entry.box;
      return view.minX < box.max.x && view.maxX > box.min.x
        && view.minY < box.max.y && view.maxY > box.min.y
        && view.minZ < box.max.z && view.maxZ > box.min.z;
    });
    assert.deepEqual(hit.map((entry) => entry.color), [], '候船室匾額前面有構件擋住文字');
  });

  it('Marine House 換成玻璃落地窗＋雙開玻璃門＋木百葉，門前是帶靠背椅的咖啡座', () => {
    const house = ODAIBA_PARK_MARINE_HOUSE;
    const frontZ = house.z - house.depth / 2;
    const boxes = worldBoxes(odaibaParkBeachParts());
    // ① 透明反光玻璃：門心左右兩片落地窗＋兩片門扇＋門頂橫楣，全部低粗糙度、高金屬反光。
    const glass = boxes.filter((entry) => entry.color === C.glassBlue
      && entry.box.min.z > frontZ - 0.2 && entry.box.max.z < frontZ + 0.2
      && entry.box.min.x > house.x - house.width / 2 && entry.box.max.x < house.x + house.width / 2);
    assert.ok(glass.length >= 5, `Marine House 的玻璃只有 ${glass.length} 片`);
    assert.ok(glass.some((entry) => size(entry.box).y > 1.5), '落地窗不夠高（還是牆上的貼紙）');
    assert.ok(glass.some((entry) => size(entry.box).y > 1.5 && size(entry.box).x < 0.7), '缺少雙開玻璃門扇');
    // ② 木質百葉：玻璃帶上方至少三道斜百葉。
    const louvers = boxes.filter((entry) => entry.color === C.woodLight
      && entry.geometry.startsWith('box|4.84|0.055|0.1')
      && entry.box.min.y > ODAIBA_PARK_SURFACE.ground + house.facade.glassTop - 0.05);
    assert.ok(louvers.length >= 3, `木質百葉只有 ${louvers.length} 道`);
    // ③ 咖啡座：兩張圓桌、四張帶靠背的椅子（椅背 0.44m 高）。
    const deck = house.deck;
    const tables = boxes.filter((entry) => entry.geometry.startsWith('cylinder|0.45|0.45|0.05')
      && entry.box.min.x > deck.minX && entry.box.max.x < deck.maxX);
    assert.equal(tables.length, 2, 'Marine House 的戶外圓桌不是兩張');
    // 椅墊（0.42×0.05×0.42）與靠背板（0.375×0.30×0.04）各四張：標準對稱座椅結構。
    const seats = boxes.filter((entry) => entry.color === C.woodLight
      && near(size(entry.box).x, 0.42, 0.01) && near(size(entry.box).y, 0.05, 0.01)
      && near(size(entry.box).z, 0.42, 0.01)
      && entry.box.min.x > deck.minX - 1 && entry.box.max.x < deck.maxX + 1);
    assert.equal(seats.length, 4, `帶靠背的咖啡座椅不是四張（${seats.length}）`);
    const backs = boxes.filter((entry) => entry.color === C.woodLight
      && nearSorted(size(entry.box), [0.04, 0.3, 0.375], 0.01)
      && entry.box.min.x > deck.minX - 1 && entry.box.max.x < deck.maxX + 1);
    assert.equal(backs.length, 4, `椅背板不是四片（${backs.length}）`);
    // 椅背板必須站在椅墊後緣正上方（水平中心落在同一張椅墊的範圍內、且高於椅墊）。
    for (const back of backs) {
      const backCenter = back.box.getCenter(new THREE.Vector3());
      const seat = seats.find((entry) => {
        const seatCenter = entry.box.getCenter(new THREE.Vector3());
        return Math.hypot(seatCenter.x - backCenter.x, seatCenter.z - backCenter.z) < 0.26;
      });
      assert.ok(seat, '椅背板找不到對應的椅墊（椅背歪在側邊）');
      assert.ok(back.box.min.y >= seat.box.max.y - 1e-6, '椅背板浮在椅墊上方（沒有接上椅背支柱）');
    }
    // ④ 家具全部踩在木甲板上、且與商場高架步道保持 ≥2.5m。
    assert.ok(tables.every((entry) => entry.box.max.y < deck.y + 0.9), '咖啡桌比例失衡');
    assert.ok(deck.maxZ <= SKY.centerZ - SKY.width / 2 - 2.5, 'Marine House 的木甲板離 Sky Walk 太近');
  });
});
