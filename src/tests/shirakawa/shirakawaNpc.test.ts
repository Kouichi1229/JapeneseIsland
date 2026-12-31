import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SHIRAKAWA_NPCS, SHIRAKAWA_NPC_STATION_COUNT, shirakawaNpc } from '@/data/shirakawa/npcs';
import { KEIGO_FRIEND_RIG } from '@/data/keigo/friendLook';
import { CHIBI_NPC_HEAD_RADIUS, CHIBI_NPC_RIG } from '@/data/character/chibiNpcRig';
import { SHIRAKAWA_BRIDGE_DECK_Y } from '@/data/shirakawa/worldProps';
import {
  SHIRAKAWA_NPC_BODY_RADIUS,
  SHIRAKAWA_NPC_SHADOW_Y,
  shirakawaNextStationNpc,
  shirakawaNpcAudit,
  shirakawaNpcBodyRadius,
  shirakawaNpcForStation,
  shirakawaNpcGroundY,
  shirakawaNpcOverlapViolations,
  shirakawaNpcPropViolations,
  shirakawaNpcStationTarget,
  shirakawaNpcsForSpace,
  shirakawaNpcsForZone,
} from '@/features/shirakawa/engine/shirakawaNpcPlacement';
import {
  SHIRAKAWA_GUIDE_ARROW,
  shirakawaGuideArrowAnchor,
  shirakawaGuideArrowOffset,
  shirakawaGuideArrowTarget,
} from '@/features/shirakawa/engine/shirakawaGuideArrow';
import {
  SHIRAKAWA_NPC_MOTION,
  SHIRAKAWA_NPC_NECK,
  shirakawaNpcActionDone,
  shirakawaNpcNeckConnector,
  shirakawaNpcPose,
} from '@/features/shirakawa/engine/shirakawaNpcMotion';
import { shirakawaHeightAt } from '@/features/shirakawa/engine/shirakawaSceneMaps';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('白川鄉 7 位冬夜 NPC 資料', () => {
  it('四大分區共 7 位 NPC，且其中 1 位在和田家室內', () => {
    assert.equal(SHIRAKAWA_NPCS.length, 7);
    assert.equal(shirakawaNpcsForZone('bus_observatory').length, 2);
    assert.equal(shirakawaNpcsForZone('wada_village').length, 1);
    assert.equal(shirakawaNpcsForZone('shrine_three_houses').length, 2);
    assert.equal(shirakawaNpcsForZone('deai_bridge').length, 1);
    assert.equal(shirakawaNpcsForSpace('interior').length, 1);
    assert.equal(shirakawaNpcsForSpace('interior')[0].id, 'b-wada-hostess');
  });

  it('身高固定：成人 1.65m、老爺爺與村長 1.58m、橋邊朋友 1.45m，全員都是 Q 版三頭身', () => {
    assert.equal(shirakawaNpc('a-bus-attendant')?.height, 1.65);
    assert.equal(shirakawaNpc('a-observatory-elder')?.height, 1.58);
    assert.equal(shirakawaNpc('b-village-chief')?.height, 1.58);
    assert.equal(shirakawaNpc('d-bridge-friend')?.height, 1.45);
    for (const npc of SHIRAKAWA_NPCS) {
      assert.equal(npc.silhouette, 'chibi', `${npc.id} 必須改用玩家同款的動森 Q 版骨架`);
    }
  });

  it('每位 NPC 都有日文提示氣泡與中英日寒暄文案', () => {
    const ids = new Set<string>();
    for (const npc of SHIRAKAWA_NPCS) {
      assert.equal(ids.has(npc.id), false, `${npc.id} 重複`);
      ids.add(npc.id);
      assert.ok(npc.hintJa.length > 0, `${npc.id} 缺少日文提示`);
      assert.ok(npc.greetingJa.length > 0 && npc.greetingZh.length > 0 && npc.greetingEn.length > 0);
      assert.ok(npc.shadowRadius > 0, `${npc.id} 缺少接觸陰影`);
      assert.ok(SHIRAKAWA_NPC_BODY_RADIUS[npc.silhouette] > 0);
      assert.equal(shirakawaNpcBodyRadius(npc), SHIRAKAWA_NPC_BODY_RADIUS[npc.silhouette]);
    }
  });

  it('主線站點從第一站巴士站連續排到第六站相逢橋', () => {
    assert.equal(SHIRAKAWA_NPC_STATION_COUNT, 6);
    assert.equal(shirakawaNpcForStation(1)?.id, 'a-bus-attendant');
    assert.equal(shirakawaNpcForStation(6)?.id, 'd-bridge-friend');
    assert.equal(shirakawaNpcForStation(7), null);
    assert.equal(shirakawaNpcForStation(0), null);
    assert.equal(shirakawaNextStationNpc(1)?.station, 2);
    assert.equal(shirakawaNextStationNpc(6), null);
    // 依劇本：第 4 站三小屋攝影師大叔、第 5 站八幡神社巫女。
    assert.equal(shirakawaNpcForStation(4)?.id, 'c-photographer');
    assert.equal(shirakawaNpcForStation(5)?.id, 'c-shrine-miko');
    // 村長不是主線站點，只負責分區 B 進階挑戰。
    assert.equal(shirakawaNpc('b-village-chief')?.station, null);
  });

  it('金色箭頭只掛在當前主線站點的 NPC 頭上', () => {
    const attendant = shirakawaNpc('a-bus-attendant') ?? null;
    assert.equal(shirakawaGuideArrowTarget(attendant, 1)?.id, 'a-bus-attendant');
    assert.equal(shirakawaGuideArrowTarget(attendant, 2), null);
    assert.equal(shirakawaGuideArrowTarget(shirakawaNpc('c-shrine-miko') ?? null, 1), null);
    assert.equal(shirakawaGuideArrowTarget(null, 1), null);
    assert.equal(shirakawaNpcStationTarget('bus_observatory', 1)?.id, 'a-bus-attendant');
    assert.equal(shirakawaNpcStationTarget('deai_bridge', 1), null);
  });
});

describe('NPC 腳底貼地與碰撞排除區', () => {
  it('戶外 NPC 站在分區走面上，室內 NPC 站在榻榻米面', () => {
    for (const npc of shirakawaNpcsForSpace('zone')) {
      const expected = npc.hostPropId === 'd-bridge'
        ? SHIRAKAWA_BRIDGE_DECK_Y
        : shirakawaHeightAt(npc.zoneId, npc.x, npc.z);
      assert.equal(shirakawaNpcGroundY(npc), expected, `${npc.id} 腳底高度不對`);
    }
    const elder = shirakawaNpc('a-observatory-elder');
    assert.ok(elder);
    assert.equal(shirakawaNpcGroundY(elder), 2.4, '展望台老爺爺必須站在 2.4m 平台上');
    const hostess = shirakawaNpc('b-wada-hostess');
    assert.ok(hostess);
    assert.equal(shirakawaNpcGroundY(hostess), 0);
    const friend = shirakawaNpc('d-bridge-friend');
    assert.ok(friend);
    assert.equal(shirakawaNpcGroundY(friend), SHIRAKAWA_BRIDGE_DECK_Y, '橋邊朋友必須站在橋面覆雪層上');
    assert.ok(SHIRAKAWA_NPC_SHADOW_Y > 0 && SHIRAKAWA_NPC_SHADOW_Y < 0.05);
  });

  it('7 位 NPC 都不與建築、柵欄、圍爐裏或坐墊穿模', () => {
    assert.deepEqual(shirakawaNpcPropViolations(), []);
  });

  it('同分區 NPC 的肩寬圓不重疊', () => {
    assert.deepEqual(shirakawaNpcOverlapViolations(), []);
  });

  it('整體 NPC 稽核零違規', () => {
    const report = shirakawaNpcAudit();
    assert.equal(report.ok, true);
    assert.deepEqual(report.violations, []);
  });
});

describe('懸浮金色 ▼ 與身體微動作', () => {
  it('箭頭錨點在頭頂正上方，浮動曲線從最低點平滑來回', () => {
    const elder = shirakawaNpc('a-observatory-elder');
    assert.ok(elder);
    const [x, y, z] = shirakawaGuideArrowAnchor(elder);
    assert.equal(x, elder.x);
    assert.equal(z, elder.z);
    assert.equal(y, shirakawaNpcGroundY(elder) + elder.height + SHIRAKAWA_GUIDE_ARROW.baseOffsetY);
    assert.equal(shirakawaGuideArrowOffset(0), 0);
    assert.ok(Math.abs(shirakawaGuideArrowOffset(SHIRAKAWA_GUIDE_ARROW.bobSeconds / 2) - SHIRAKAWA_GUIDE_ARROW.bobAmplitude) < 1e-9);
    assert.ok(Math.abs(shirakawaGuideArrowOffset(SHIRAKAWA_GUIDE_ARROW.bobSeconds)) < 1e-9);
  });

  it('待機呼吸持續起伏，動作播完自動回到待機', () => {
    const idleA = shirakawaNpcPose('idle', 0);
    const idleB = shirakawaNpcPose('idle', SHIRAKAWA_NPC_MOTION.breathSeconds / 4);
    assert.notEqual(idleA.bodyScaleY, idleB.bodyScaleY);
    assert.equal(idleA.leanX, 0);
    assert.equal(shirakawaNpcActionDone('idle', 999), false);
    assert.equal(shirakawaNpcActionDone('bow', SHIRAKAWA_NPC_MOTION.bowSeconds), true);
    const afterBow = shirakawaNpcPose('bow', SHIRAKAWA_NPC_MOTION.bowSeconds + 0.2);
    assert.equal(afterBow.leanX, 0);
  });

  it('鞠躬 15 度、點頭兩下、驚訝後退與歪頭困惑都在安全範圍內', () => {
    const bow = shirakawaNpcPose('bow', SHIRAKAWA_NPC_MOTION.bowSeconds / 2);
    assert.ok(Math.abs(bow.leanX - 0.26) < 1e-9);
    const nod = shirakawaNpcPose('nod', SHIRAKAWA_NPC_MOTION.nodSeconds * 0.25);
    assert.ok(nod.headNodX > 0 && nod.headNodX <= SHIRAKAWA_NPC_MOTION.nodAngle + 1e-9);
    const back = shirakawaNpcPose('stepBack', SHIRAKAWA_NPC_MOTION.stepBackSeconds / 2);
    assert.ok(back.stepZ < 0 && Math.abs(back.stepZ) <= SHIRAKAWA_NPC_MOTION.stepBackDistance + 1e-9);
    const tilt = shirakawaNpcPose('tiltHead', SHIRAKAWA_NPC_MOTION.tiltHeadSeconds / 2);
    assert.ok(tilt.headTiltZ > 0.2);
  });
});

describe('NPC 頭頸樞紐與頸部連接圓柱', () => {
  it('頭部旋轉群組的原點落在頸部樞紐，頭心與玩家三頭身比例一致', () => {
    assert.ok(
      Math.abs(SHIRAKAWA_NPC_NECK.pivotY + SHIRAKAWA_NPC_NECK.headOffsetY - KEIGO_FRIEND_RIG.headCenterY) < 1e-9,
      'NPC 頭心必須等於玩家三頭身的頭心高度',
    );
    assert.ok(SHIRAKAWA_NPC_NECK.pivotY < KEIGO_FRIEND_RIG.headCenterY, '頸部樞紐必須低於頭心');
    assert.equal(SHIRAKAWA_NPC_NECK.pivotY, CHIBI_NPC_RIG.neckPivotY);
    assert.equal(SHIRAKAWA_NPC_NECK.headRadius, CHIBI_NPC_HEAD_RADIUS);
  });

  it('頸部連接圓柱頂端深嵌頭殼 0.08m、底端插進衣領，旋轉時永遠相連', () => {
    for (const npc of SHIRAKAWA_NPCS) {
      const connector = shirakawaNpcNeckConnector();
      const headBottomY = CHIBI_NPC_RIG.headCenterY - CHIBI_NPC_HEAD_RADIUS;
      assert.ok(connector.topY > headBottomY, `${npc.id} 的頸部圓柱沒有嵌進頭殼`);
      assert.ok(
        Math.abs(connector.topY - (headBottomY + SHIRAKAWA_NPC_NECK.headEmbed)) < 1e-9,
        `${npc.id} 的嵌進深度不是 0.08m`,
      );
      assert.ok(connector.bottomY < SHIRAKAWA_NPC_NECK.pivotY, `${npc.id} 的頸部圓柱沒有插進衣領`);
      assert.ok(connector.height > 0.05, `${npc.id} 的頸部圓柱太短`);
      assert.ok(connector.radius > 0 && connector.radius < SHIRAKAWA_NPC_NECK.headRadius, `${npc.id} 的頸部圓柱比頭殼還粗`);
      assert.ok(Math.abs(connector.localY - (connector.centerY - SHIRAKAWA_NPC_NECK.pivotY)) < 1e-9);
    }
  });

  it('3D 頭部群組直接掛在身體群組內，僅允許旋轉、不得搬動 position', () => {
    const body = read('src/components/islands/shirakawa/npcs/ShirakawaNpcBody.tsx');
    const actor = read('src/components/islands/shirakawa/npcs/ShirakawaNpcActor.tsx');
    const head = read('src/components/world/character/ChibiNpcHead.tsx');
    // 身體群組內先畫軀幹、再掛頭部樞紐：頭是身體的子節點，鞠躬／後退一定連動。
    assert.match(body, /<group ref=\{bodyRef\} name="shirakawa-npc-body">[\s\S]*<ChibiNpcHead[\s\S]*<\/group>/);
    assert.match(body, /headRef=\{headRef\}/);
    assert.match(head, /position=\{\[0, CHIBI_NPC_RIG\.neckPivotY, 0\]\}/);
    assert.match(head, /chibiNpcNeckConnector/);
    assert.match(actor, /head\.current\.rotation\.x = pose\.headNodX/);
    assert.match(actor, /head\.current\.rotation\.z = pose\.headTiltZ/);
    assert.equal(/head\.current\.position/.test(actor), false, '點頭／歪頭不得改動頭部 position');
  });
});
