import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { TEMPLE_GOSHUIN_IDS } from '@/data/culture/templeGoshuin';
import {
  TEMPLE_SIGNATURE_LAYOUT,
  TEMPLE_SPRINGS,
  templeHasSignature,
  templeSignatureKind,
} from '@/data/culture/templeSignature';
import { templeSignatureCopy } from '@/data/culture/templeSignatureCopy';
import {
  TEMPLE_SIGNATURE_STEPS,
  applyTempleSignatureAction,
  createTempleSignatureState,
  templeSignatureComplete,
  templeSignatureSteps,
} from '@/features/culture/temple/engine/templeSignatureRitual';
import { TEMPLE_STEP_IDS } from '@/data/culture/templePilgrimage';
import { insideTempleIsland, templeIslandWalkable } from '@/features/culture/temple/engine/templeIslandWalk';

const ROOT = join(__dirname, '../../..');

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

describe('四大古剎專屬體驗：每座古剎都有自己的招牌互動', () => {
  it('四座古剎的互動種類各自不同，淺草維持基礎五步', () => {
    assert.equal(templeSignatureKind('asakusa-kinryu'), 'none');
    assert.equal(templeSignatureKind('kyoto-otowa'), 'otowa-springs');
    assert.equal(templeSignatureKind('nara-daibutsu'), 'daibutsu-pillar');
    assert.equal(templeSignatureKind('kamakura-hase'), 'hase-buddha');
    assert.equal(templeHasSignature('asakusa-kinryu'), false);
    for (const id of ['kyoto-otowa', 'nara-daibutsu', 'kamakura-hase'] as const) {
      assert.equal(templeHasSignature(id), true, `${id} 必須有專屬體驗`);
    }
    assert.equal(templeSignatureKind('joya-108-bell'), 'none');
    // 未知 ID 不得拋錯，一律視為沒有額外互動。
    assert.equal(templeSignatureKind('not-a-temple'), 'none');
  });

  it('音羽三泉就是健康／學業／良緣三道泉水', () => {
    assert.deepEqual(TEMPLE_SPRINGS.map((spring) => spring.id), ['health', 'study', 'match']);
    assert.deepEqual(TEMPLE_SPRINGS.map((spring) => spring.nameJa), ['健康', '学業', '良縁']);
    assert.equal(TEMPLE_SIGNATURE_LAYOUT.otowaSprings.length, 3);
  });
});

describe('四大古剎專屬體驗：互動狀態機', () => {
  it('音羽三泉：選一瓢就完成，而且不能改選', () => {
    let state = createTempleSignatureState('otowa-springs');
    assert.equal(templeSignatureComplete(state), false);
    state = applyTempleSignatureAction(state, { type: 'spring', spring: 'study' });
    assert.equal(templeSignatureComplete(state), true);
    assert.equal(state.spring, 'study');
    const again = applyTempleSignatureAction(state, { type: 'spring', spring: 'health' });
    assert.equal(again, state, '已選過的泉水不能改');
    assert.equal(again.spring, 'study');
  });

  it('大佛鼻孔木柱與鎌倉露天大佛：做一次就完成', () => {
    const pillar = applyTempleSignatureAction(createTempleSignatureState('daibutsu-pillar'), { type: 'pillar' });
    assert.equal(templeSignatureComplete(pillar), true);
    const hase = applyTempleSignatureAction(createTempleSignatureState('hase-buddha'), { type: 'pray' });
    assert.equal(templeSignatureComplete(hase), true);
  });

  it('做錯古剎的互動不會被算完成', () => {
    const otowa = createTempleSignatureState('otowa-springs');
    assert.equal(applyTempleSignatureAction(otowa, { type: 'pray' }), otowa);
    assert.equal(applyTempleSignatureAction(otowa, { type: 'pillar' }), otowa);
    const nara = createTempleSignatureState('daibutsu-pillar');
    assert.equal(applyTempleSignatureAction(nara, { type: 'spring', spring: 'match' }), nara);
    const none = createTempleSignatureState('none');
    assert.equal(applyTempleSignatureAction(none, { type: 'pray' }), none);
    assert.equal(templeSignatureComplete(none), false);
  });

  it('專屬體驗完成後直接補滿五步參拜，不必重跑同一套流程', () => {
    const state = applyTempleSignatureAction(createTempleSignatureState('hase-buddha'), { type: 'pray' });
    assert.deepEqual(templeSignatureSteps(state), [...TEMPLE_STEP_IDS]);
    assert.deepEqual([...TEMPLE_SIGNATURE_STEPS], [...TEMPLE_STEP_IDS]);
    assert.deepEqual(templeSignatureSteps(createTempleSignatureState('hase-buddha')), []);
  });
});

describe('四大古剎專屬體驗：雙語文案', () => {
  it('中英兩份文案的欄位齊全，英文零中文殘留', () => {
    const zh = templeSignatureCopy('zh-TW');
    const en = templeSignatureCopy('en');
    const keys = Object.keys(zh) as Array<keyof typeof zh>;
    assert.deepEqual(Object.keys(en).sort(), keys.slice().sort());
    const chinese = /[\u4e00-\u9fff]/;
    for (const key of keys) {
      assert.ok(zh[key].length > 0, `${key} 的中文文案是空的`);
      assert.ok(en[key].length > 0, `${key} 的英文文案是空的`);
      assert.equal(chinese.test(en[key]), false, `${key} 的英文文案殘留中文：${en[key]}`);
    }
  });

  it('每座古剎的面板標題都不一樣（不是同一套流程換皮）', () => {
    const copy = templeSignatureCopy('zh-TW');
    const titles = [copy.kinryuTitle, copy.otowaTitle, copy.daibutsuTitle, copy.haseTitle];
    assert.equal(new Set(titles).size, 4);
  });
});

describe('四大古剎專屬體驗：3D 地標擺位', () => {
  it('所有專屬地標都在古寺島台之內，且貼在島面上', () => {
    const points = [
      ...TEMPLE_SIGNATURE_LAYOUT.otowaSprings.map((spring) => [spring.x, spring.z] as const),
      ...TEMPLE_SIGNATURE_LAYOUT.hydrangeas.map((bush) => [bush.x, bush.z] as const),
      [TEMPLE_SIGNATURE_LAYOUT.daibutsu.x, TEMPLE_SIGNATURE_LAYOUT.daibutsu.z] as const,
      [TEMPLE_SIGNATURE_LAYOUT.pillar.x, TEMPLE_SIGNATURE_LAYOUT.pillar.z] as const,
      [TEMPLE_SIGNATURE_LAYOUT.haseBuddha.x, TEMPLE_SIGNATURE_LAYOUT.haseBuddha.z] as const,
      [TEMPLE_SIGNATURE_LAYOUT.otowaStage.x, TEMPLE_SIGNATURE_LAYOUT.otowaStage.z] as const,
    ];
    for (const [x, z] of points) {
      assert.ok(insideTempleIsland(x, z), `(${x}, ${z}) 跑到島外`);
    }
  });

  it('清水舞台懸在玩家頭頂之上，石板參道與石階照樣走得過去', () => {
    const stage = TEMPLE_SIGNATURE_LAYOUT.otowaStage;
    assert.ok(stage.deckY - stage.thickness / 2 > 1.8, '舞台底板必須高於角色身高');
    // 舞台正下方（大本堂正面石階）仍然是可走的石階。
    assert.equal(templeIslandWalkable(stage.x, stage.z), true);
  });

  it('紫陽花叢排在石板參道兩側，不會擋住玩家走的參道', () => {
    for (const bush of TEMPLE_SIGNATURE_LAYOUT.hydrangeas) {
      assert.ok(Math.abs(bush.z - 5) > 2.2, `紫陽花叢 (${bush.x}, ${bush.z}) 壓在石板參道上`);
    }
    assert.ok(TEMPLE_SIGNATURE_LAYOUT.hydrangeas.length >= 8, '參道兩側都要有紫陽花');
    // 兩側都有：z 小於 3 與大於 7 各至少一叢。
    assert.ok(TEMPLE_SIGNATURE_LAYOUT.hydrangeas.some((bush) => bush.z < 3));
    assert.ok(TEMPLE_SIGNATURE_LAYOUT.hydrangeas.some((bush) => bush.z > 7));
  });

  it('三泉並排在大本堂正面，玩家走得到每一個泉口', () => {
    for (const spring of TEMPLE_SIGNATURE_LAYOUT.otowaSprings) {
      assert.equal(templeIslandWalkable(spring.x, spring.z), true, `${spring.id} 泉口走不到`);
    }
  });
});

describe('四大古剎專屬體驗：接線', () => {
  it('整座 3D 建築群隨圖鑑選的古剎切換，四座古剎彼此獨立', () => {
    const scene = stripComments(read('src/components/islands/temple-joya/scene/TempleIslandScene.tsx'));
    assert.match(scene, /templeBuildingGroup\(templeId/);
    for (const [group, component] of [
      ['asakusa-kinryu', 'AsakusaTempleGroup'],
      ['kyoto-otowa', 'KyotoTempleGroup'],
      ['nara-daibutsu', 'NaraTempleGroup'],
      ['kamakura-hase', 'KamakuraTempleGroup'],
    ] as const) {
      assert.match(scene, new RegExp(`group === "${group}" && <${component}`), `${group} 沒有掛上自己的建築群`);
    }
    // 雷門、仲見世通與寶藏門只屬於淺草，另外三座古剎不得共用。
    for (const file of ['KyotoTempleGroup', 'NaraTempleGroup', 'KamakuraTempleGroup']) {
      const source = stripComments(read(`src/components/islands/temple-joya/scene/${file}.tsx`));
      for (const shared of ['TempleSanmon', 'TempleNakamise', 'TempleHozomon']) {
        assert.equal(source.includes(shared), false, `${file} 不得共用 ${shared}`);
      }
    }
    const kyoto = stripComments(read('src/components/islands/temple-joya/scene/KyotoTempleGroup.tsx'));
    assert.match(kyoto, /TempleOtowaStage/);
    const nara = stripComments(read('src/components/islands/temple-joya/scene/NaraTempleGroup.tsx'));
    assert.match(nara, /BronzeBuddha/);
    assert.match(nara, /NostrilPillar/);
    const kamakura = stripComments(read('src/components/islands/temple-joya/scene/KamakuraTempleGroup.tsx'));
    assert.match(kamakura, /OpenAirBuddha/);
    assert.match(kamakura, /HydrangeaBush/);
    const page = read('src/components/islands/temple-joya/TempleIslandPage.tsx');
    assert.match(page, /templeId=\{temple\.selectedTempleId\}/);
  });

  it('專屬體驗面板提供招牌互動與一鍵領印', () => {
    const panel = stripComments(read('src/components/islands/temple-joya/panels/TempleSignaturePanel.tsx'));
    assert.match(panel, /TEMPLE_SPRINGS\.map/);
    assert.match(panel, /onPickSpring/);
    assert.match(panel, /onCrawlPillar/);
    assert.match(panel, /onPrayBuddha/);
    assert.match(panel, /onClaimGoshuin/);
    assert.match(panel, /temple-signature-claim/);
    const entry = stripComments(read('src/components/islands/temple-joya/panels/TemplePilgrimagePanel.tsx'));
    assert.match(entry, /temple-signature-entry/);
    assert.match(entry, /onOpenSignature/);
  });

  it('領印條件接受「專屬體驗完成」，並把該寺五步一次補滿', () => {
    const hook = stripComments(read('src/features/culture/temple/hooks/useTempleWorship.ts'));
    assert.match(hook, /!templeSealClaimable\(completedSteps\) && !signature\.complete/);
    assert.match(hook, /if \(signature\.complete\) updateSteps\(selectedTempleId, \[\.\.\.TEMPLE_SIGNATURE_STEPS\]\)/);
    assert.match(hook, /useTempleSignature\(\{/);
    const signature = stripComments(read('src/features/culture/temple/hooks/useTempleSignature.ts'));
    assert.match(signature, /applyTempleSignatureAction/);
    assert.match(signature, /onComplete\(\)/);
  });

  it('四座古剎的御朱印 ID 都對得到互動設定', () => {
    for (const id of TEMPLE_GOSHUIN_IDS) {
      assert.ok(['none', 'otowa-springs', 'daibutsu-pillar', 'hase-buddha'].includes(templeSignatureKind(id)), `${id} 沒有互動設定`);
    }
  });
});
