import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import { buildKeepsakeModel, keepsakeSlotPosition } from '@/components/world/keepsakeModels';
import type { LoveNpcId } from '@/features/love/types';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const HEAD_CENTER: [number, number, number] = [0, 1.02, 0];
const HEAD_RADIUS = 0.42;
const BODY_HEIGHT = 1.45;
/**
 * 衣料最前緣：立領 / 連帽的金屬環外緣在角色本地座標約 z≈0.14，
 * 和服領片 / 連帽抽繩到 z≈0.166（見 characterArt.tsx）。
 * 掛載點必須超過這個表面才不會被外套與高領吞掉。
 */
const COAT_SURFACE_Z = 0.17;

const slotOf = (id: LoveNpcId) => keepsakeSlotPosition(id, HEAD_CENTER, HEAD_RADIUS, BODY_HEIGHT);
const boxOf = (id: LoveNpcId) => new THREE.Box3()
  .setFromObject(buildKeepsakeModel(id, HEAD_RADIUS, BODY_HEIGHT).root);
const sizeOf = (id: LoveNpcId) => boxOf(id).getSize(new THREE.Vector3());
/** 掛載後模型最前緣的 Z：必須超過衣料表面才算「浮在衣服外」。 */
const mountedFrontZ = (id: LoveNpcId) => slotOf(id).position[2] + boxOf(id).max.z;

describe('kotoha／shion／reina 信物外推座標不穿模', () => {
  it('三款信物掛載後的最前緣都超過外套與高領表面', () => {
    for (const id of ['kotoha', 'shion', 'reina'] as const) {
      const frontZ = mountedFrontZ(id);
      assert.ok(frontZ > COAT_SURFACE_Z, `${id} 的最前緣 Z=${frontZ} 仍埋在衣料內`);
    }
  });

  it('kotoha 御守移到腰際左外側與前方，避開垂下的手臂與外套下擺', () => {
    const { position } = slotOf('kotoha');
    assert.ok(position[0] >= BODY_HEIGHT * 0.18, `kotoha X=${position[0]} 不夠外側`);
    assert.ok(position[1] > BODY_HEIGHT * 0.4 && position[1] < BODY_HEIGHT * 0.5, 'kotoha 應掛在腰際高度');
    assert.ok(position[2] >= BODY_HEIGHT * 0.12, 'kotoha 應往前推離外套');
  });

  it('shion 胸針落在左胸口並完整浮現在外套表面', () => {
    const { position } = slotOf('shion');
    assert.ok(position[0] > 0, 'shion 應在角色左胸（+X）');
    assert.ok(position[0] < BODY_HEIGHT * 0.1, 'shion 不該飄到肩膀外側');
    assert.ok(position[1] > BODY_HEIGHT * 0.44 && position[1] < BODY_HEIGHT * 0.5, 'shion 應在胸口高度');
    assert.ok(position[2] >= BODY_HEIGHT * 0.14, 'shion 的 Z 軸要超過衣料厚度');
  });

  it('reina 耳機調高到頸部胸前，耳罩前推穿出高領之外', () => {
    const { position, rotation } = slotOf('reina');
    assert.equal(position[0], 0);
    assert.ok(position[1] >= BODY_HEIGHT * 0.545, `reina Y=${position[1]} 太低，會陷進外套`);
    // 頸環與耳罩的半徑讓模型前緣遠遠超過立領外緣（z≈0.17）。
    assert.ok(mountedFrontZ('reina') >= BODY_HEIGHT * 0.14, 'reina 耳罩必須前推到高領之外');
    assert.ok(rotation[0] > 0, 'reina 耳機應微微前傾貼合胸前');
    // Q 版大頭的下巴從 headStartY（0.812）開始，耳機頂端必須留在下巴以下才不會穿模。
    const headBottom = BODY_HEIGHT - BODY_HEIGHT * 0.44;
    assert.ok(position[1] + boxOf('reina').max.y <= headBottom + 0.06, 'reina 耳機不可以切進下巴');
  });

  it('不再使用舊版貼齊衣料的內縮座標（回歸防護）', () => {
    const source = read('src/components/world/keepsakeModels.tsx');
    const slotBlock = source.slice(source.indexOf('export function keepsakeSlotPosition'), source.indexOf('export function KeepsakeAttachment'));
    for (const legacy of ['bodyHeight * 0.035', 'bodyHeight * 0.05,', 'bodyHeight * 0.082', '-bodyHeight * 0.12']) {
      assert.ok(!slotBlock.includes(legacy), `掛載座標仍殘留舊值 ${legacy}`);
    }
  });
});

describe('放大後的定情信物尺寸', () => {
  it('kotoha 放大 1.6 倍：紅白繩結御守袋在遠處仍清楚可見', () => {
    const size = sizeOf('kotoha');
    assert.ok(size.x > 0.16, `kotoha 寬度僅 ${size.x}`);
    assert.ok(size.y > 0.5, `kotoha 高度僅 ${size.y}`);
    assert.match(read('src/components/world/keepsakeAccessoryModels.ts'), /bodyHeight \* 0\.66 \* 1\.6/);
  });

  it('shion 放大 1.5 倍：銀羽＋書本徽章完整浮出左胸', () => {
    const size = sizeOf('shion');
    assert.ok(size.x > 0.25, `shion 寬度僅 ${size.x}`);
    assert.ok(size.y > 0.3, `shion 高度僅 ${size.y}`);
    assert.match(read('src/components/world/keepsakeAccessoryModels.ts'), /bodyHeight \* 0\.6 \* 1\.5/);
  });

  it('reina 放大 1.45 倍：加大頸環與耳罩，正面側面都看得見', () => {
    const size = sizeOf('reina');
    assert.ok(size.x > 0.54, `reina 寬度僅 ${size.x}`);
    assert.ok(size.y > 0.2, `reina 高度僅 ${size.y}`);
    assert.ok(size.z > 0.4, `reina 縱深僅 ${size.z}`);
    const source = read('src/components/world/keepsakeAccessoryModels.ts');
    assert.match(source, /bodyHeight \* 0\.7 \* 1\.45/);
    // 雙側耳罩的紫羅蘭星光自發光環。
    assert.match(source, /emissive: '#c084fc'/);
    assert.match(source, /THREE\.TorusGeometry\(0\.043, 0\.0085, 6, 18\)/);
  });
});

describe('信物模型資源生命週期', () => {
  it('外掛模型與螢光棒共用同一套 dispose 契約，且材質不跨模組共用', () => {
    const materials = read('src/components/world/keepsakeMaterials.ts');
    assert.match(materials, /export function disposeKeepsakeObject/);
    assert.match(materials, /child\.geometry\.dispose\(\)/);
    assert.match(materials, /materials\.forEach\(\(material\) => material\.dispose\(\)\)/);
    const keepsakes = read('src/components/world/keepsakeModels.tsx');
    assert.match(keepsakes, /return \(\) => disposeKeepsakeObject\(model\);/);
    const accessory = read('src/components/world/keepsakeAccessoryModels.ts');
    assert.match(accessory, /keepsakeMaterial\(/);
  });

  it('衣櫃試穿與全島角色共用同一個 KeepsakeAttachment 掛載點', () => {
    const body = read('src/components/world/character/ChibiBody.tsx');
    assert.match(body, /<KeepsakeAttachment/);
    assert.match(body, /keepsakeId=\{appearance\.equippedKeepsake \?\? null\}/);
    const preview = read('src/components/world/wardrobe/PreviewStage.tsx');
    assert.match(preview, /<CharacterModel appearance=\{appearance\}/);
    const customizer = read('src/components/world/CharacterCustomizerModal.tsx');
    assert.match(customizer, /<PreviewStage/);
  });
});
