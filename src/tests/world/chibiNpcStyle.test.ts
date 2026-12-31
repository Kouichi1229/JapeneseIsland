import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SHIRAKAWA_NPCS, shirakawaNpc } from '@/data/shirakawa/npcs';
import { SHIRAKAWA_NPC_LOOKS } from '@/data/shirakawa/npcLooks';
import { CHIBI_NPC_HEAD_RADIUS, CHIBI_NPC_RIG, chibiNpcNeckConnector } from '@/data/character/chibiNpcRig';
import { KEIGO_FRIEND_RIG } from '@/data/keigo/friendLook';
import { SHOP_INTERIOR_IDS, getShopInterior } from '@/features/world/engine/teaStreetShopInteriors';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const lineCount = (path: string) => read(path).replace(/\n$/, '').split('\n').length;

/** 本單新增與修改的檔案：一律必須 ≤ 400 行。 */
const TOUCHED_FILES = [
  'src/data/character/chibiNpcRig.ts',
  'src/data/shirakawa/npcs.ts',
  'src/data/shirakawa/npcLooks.ts',
  'src/features/shirakawa/engine/shirakawaNpcMotion.ts',
  'src/features/shirakawa/engine/shirakawaNpcPlacement.ts',
  'src/features/world/engine/teaStreetShopInteriorSpec.ts',
  'src/features/world/engine/teaStreetShopInteriorData.ts',
  'src/features/world/engine/teaStreetShopAnimations.ts',
  'src/components/world/character/ChibiHead.tsx',
  'src/components/world/character/ChibiNpcBody.tsx',
  'src/components/world/character/ChibiNpcHead.tsx',
  'src/components/world/character/ChibiNpcHeadwear.tsx',
  'src/components/world/character/chibiNpcKimono.tsx',
  'src/components/world/character/chibiNpcWinter.tsx',
  'src/components/world/tea-street/interior/ShopInteriorNpc.tsx',
  'src/components/islands/shirakawa/npcs/ShirakawaNpcBody.tsx',
  'src/components/islands/shirakawa/npcs/ShirakawaNpcProps.tsx',
  'src/components/islands/shirakawa/npcs/ShirakawaNpcActor.tsx',
];

describe('雙島 NPC 動森 Q 版化・骨架與檔案規模', () => {
  it('本單新增與修改的檔案全部在 400 行以內', () => {
    const over = TOUCHED_FILES
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('玩家、同行朋友與所有 NPC 共用同一副三頭身骨架', () => {
    assert.equal(CHIBI_NPC_RIG.height, KEIGO_FRIEND_RIG.height);
    assert.equal(CHIBI_NPC_RIG.headCenterY, KEIGO_FRIEND_RIG.headCenterY);
    assert.equal(CHIBI_NPC_RIG.headScale, KEIGO_FRIEND_RIG.headScale);
    assert.ok(Math.abs(CHIBI_NPC_HEAD_RADIUS - 0.42 * KEIGO_FRIEND_RIG.headScale) < 1e-9);
    const connector = chibiNpcNeckConnector();
    assert.ok(connector.topY > CHIBI_NPC_RIG.headCenterY - CHIBI_NPC_HEAD_RADIUS);
    assert.ok(connector.bottomY < CHIBI_NPC_RIG.neckPivotY);
    assert.ok(connector.height > 0.05 && connector.radius < CHIBI_NPC_HEAD_RADIUS);
  });

  it('共用骨架資料維持純資料層，不得引入 React 或 three', () => {
    const rig = read('src/data/character/chibiNpcRig.ts');
    assert.equal(/from\s+['"]react['"]|from\s+['"]three['"]|from\s+['"]@react-three/.test(rig), false);
    assert.equal(/localStorage|window\./.test(rig), false);
    const looks = read('src/data/shirakawa/npcLooks.ts');
    assert.equal(/from\s+['"]react['"]|from\s+['"]three['"]/.test(looks), false);
  });
});

describe('任務 A：金澤四間店內店員改用玩家同款 Q 版', () => {
  it('店員元件同時使用 ChibiNpcBody 與 ChibiNpcHead，名牌高度改用三頭身骨架', () => {
    const source = read('src/components/world/tea-street/interior/ShopInteriorNpc.tsx');
    assert.match(source, /ChibiNpcBody/);
    assert.match(source, /ChibiNpcHead/);
    assert.match(source, /CHIBI_NPC_RIG\.height/);
    assert.equal(/0\.152|0\.156/.test(source), false, '店員仍是舊版長身木偶的頭殼尺寸');
  });

  it('頭部樞紐掛在身體群組內，點頭／鞠躬／低頭只寫旋轉', () => {
    const source = read('src/components/world/tea-street/interior/ShopInteriorNpc.tsx');
    assert.match(source, /<group ref=\{body\} name="shop-npc-body">[\s\S]*<ChibiNpcHead[\s\S]*<\/group>/);
    assert.match(source, /head\.current\.rotation\.x = nod \+ lookDownAngle\(t\)/);
    assert.match(source, /body\.current\.rotation\.x = bow \+ nod \* 0\.25/);
    assert.equal(/head\.current\.position/.test(source), false, '頭部不得被搬動 position');
  });

  it('四間店員保留各自的和服配色、腰帶與胸前道具', () => {
    const shops = SHOP_INTERIOR_IDS.map((id) => getShopInterior(id));
    assert.equal(new Set(shops.map((shop) => shop.npc.outfit.garment)).size, 4);
    assert.equal(new Set(shops.map((shop) => shop.npc.outfit.prop)).size, 4);
    const wagashi = getShopInterior('wagashi').npc.outfit;
    assert.ok(wagashi.apron, '和菓子店要有白圍裙');
    assert.ok(wagashi.headscarf, '和菓子店要有頭巾');
    assert.equal(getShopInterior('tea-house').npc.outfit.prop, 'matcha-bowl');
    const inn = getShopInterior('inn').npc.outfit;
    assert.ok(inn.obi, '町家旅館要有金腰帶');
    assert.ok(getShopInterior('meeting').npc.outfit.haori, '老舖要有黑羽織');
  });
});

describe('任務 B：白川鄉 7 位 NPC 改用 Q 版並鎖死頭頸', () => {
  it('7 位 NPC 全部是 chibi 骨架，且都備妥五官與衣著', () => {
    assert.equal(SHIRAKAWA_NPCS.length, 7);
    for (const npc of SHIRAKAWA_NPCS) {
      assert.equal(npc.silhouette, 'chibi', `${npc.id} 不是 Q 版骨架`);
      assert.ok(npc.look.style === 'kimono' || npc.look.style === 'winter');
      assert.ok(npc.look.face.eyeStyle && npc.look.face.mouthStyle, `${npc.id} 缺少 Q 版五官`);
      assert.equal(npc.look, SHIRAKAWA_NPC_LOOKS[npc.id]);
    }
  });

  it('3D 元件使用共用身體與頭部，且頭部群組在身體群組內', () => {
    const body = read('src/components/islands/shirakawa/npcs/ShirakawaNpcBody.tsx');
    assert.match(body, /ChibiNpcBody/);
    assert.match(body, /<group ref=\{bodyRef\} name="shirakawa-npc-body">[\s\S]*<ChibiNpcHead[\s\S]*<\/group>/);
    const actor = read('src/components/islands/shirakawa/npcs/ShirakawaNpcActor.tsx');
    assert.match(actor, /CHIBI_NPC_RIG\.height/);
    assert.equal(/BASE_HEIGHT|NpcTorso|silhouette === 'chibi' \? 1/.test(actor), false, '仍是舊版成人骨架');
  });

  it('頭部樞紐原點就是頸部樞紐，群組內掛著頸部連接圓柱', () => {
    const head = read('src/components/world/character/ChibiNpcHead.tsx');
    assert.match(head, /position=\{\[0, CHIBI_NPC_RIG\.neckPivotY, 0\]\}/);
    assert.match(head, /chibiNpcNeckConnector\(\)/);
    assert.match(head, /CHIBI_NPC_HEAD_OFFSET_Y/);
    assert.equal(/name="npc-head-scale"[\s\S]{0,80}position=\{\[0, 0, 0\]\}/.test(head), false);
  });
});

describe('任務 C：橋邊朋友改中性少年旅伴造型', () => {
  it('炭灰反摺毛帽、墨綠連帽羽絨外套、米白圍巾與深灰長褲', () => {
    const friend = shirakawaNpc('d-bridge-friend');
    assert.ok(friend);
    assert.equal(friend.look.hat, 'beanie');
    assert.equal(friend.look.hatColor, '#3A4048');
    assert.equal(friend.look.coat, '#2E4438');
    assert.equal(friend.look.hood, friend.look.coat);
    assert.equal(friend.look.trousers, '#3A3D42');
    assert.equal(friend.look.scarf, '#F1E8D8');
    assert.ok(friend.look.zipper, '羽絨外套要是拉鍊款式');
    assert.equal(friend.look.skirt, undefined, '不得再有裙擺');
    assert.equal(friend.look.style, 'winter');
    assert.equal(friend.prop, 'cups');
  });

  it('短碎髮、清澈大眼與自然微笑，移除女性腮紅', () => {
    const friend = shirakawaNpc('d-bridge-friend');
    assert.ok(friend);
    assert.equal(friend.look.blush, false);
    assert.equal(friend.look.face.hairStyle, 'short');
    assert.equal(friend.look.face.eyeStyle, 1);
    assert.equal(friend.look.face.mouthStyle, 1);
    assert.equal(friend.look.hair, '#3B2A20');
    const body = read('src/components/islands/shirakawa/npcs/ShirakawaNpcBody.tsx');
    assert.match(body, /blush=\{npc\.look\.blush !== false\}/);
    assert.equal(/ChibiBeanie|Blush/.test(body), false, '仍是舊版荷葉邊毛帽或腮紅貼片');
  });
});
