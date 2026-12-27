import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { OKINAWA_CASUAL_NPCS } from '@/data/okinawa/travelCasualChats';
import { SENAGA_PLAZA_TOURISTS } from '@/data/okinawa/senagaPlaza';
import {
  OKINAWA_CASUAL_GREETINGS,
  OKINAWA_PLAZA_BUSKER_GREETING_ID,
  OKINAWA_PLAZA_GREETINGS,
} from '@/data/okinawa/passerbyGreetings';
import {
  OKINAWA_GREETING_FAR_RADIUS,
  OKINAWA_GREETING_NEAR_RADIUS,
  OKINAWA_PASSERBY_GREETING_IDS,
  missingOkinawaGreetings,
  nextOkinawaGreetingVisible,
  okinawaGreetingLine,
  passerbyGreetingById,
  resolveOkinawaGreeting,
} from '@/features/okinawa/travelChats/passerbyGreeting';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const HAN_OR_CJK_PUNCT = /[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uff00-\uffef]/;
const JAPANESE = /[\u3040-\u30ff\u4e00-\u9fff]/;

describe('路人／隨機觀光客靠近問候：資料完整度', () => {
  it('12 位自由對話 NPC＋3 位廣場遊客＋街頭藝人都有問候台詞', () => {
    assert.equal(OKINAWA_CASUAL_NPCS.length, 12);
    assert.equal(SENAGA_PLAZA_TOURISTS.length, 3);
    assert.equal(OKINAWA_PASSERBY_GREETING_IDS.length, 12 + 3 + 1);
    assert.deepEqual(missingOkinawaGreetings(), []);
  });

  it('每位路人的日文問候都是自然的日文短句，繁中與英文皆非空', () => {
    for (const id of OKINAWA_PASSERBY_GREETING_IDS) {
      const greeting = passerbyGreetingById(id);
      assert.ok(greeting, `${id} 缺少問候台詞`);
      assert.ok(JAPANESE.test(greeting.ja), `${id} 的日文台詞不是日文`);
      assert.ok(greeting.ja.length <= 40, `${id} 的日文問候太長，會遮住畫面`);
      assert.ok(greeting.zh.trim().length > 0 && greeting.en.trim().length > 0, `${id} 缺少翻譯`);
    }
    assert.ok(Object.keys(OKINAWA_CASUAL_GREETINGS).length === 12);
    assert.ok(OKINAWA_PLAZA_GREETINGS[OKINAWA_PLAZA_BUSKER_GREETING_ID]);
  });
});

describe('路人靠近問候：感應半徑與滯留帶', () => {
  it('3.8m 內自動亮起、超過 4.5m 才淡出', () => {
    assert.equal(OKINAWA_GREETING_NEAR_RADIUS, 3.8);
    assert.equal(OKINAWA_GREETING_FAR_RADIUS, 4.5);
    assert.equal(nextOkinawaGreetingVisible(false, 3.8), true);
    assert.equal(nextOkinawaGreetingVisible(false, 3.81), false);
    assert.equal(nextOkinawaGreetingVisible(true, 4.2), true);
    assert.equal(nextOkinawaGreetingVisible(true, 4.5), true);
    assert.equal(nextOkinawaGreetingVisible(true, 4.51), false);
    assert.equal(nextOkinawaGreetingVisible(true, 0.5), true);
  });

  it('氣泡顯示後不會在邊界反覆閃爍（滯留帶維持原狀態）', () => {
    let visible = false;
    const distances = [6, 4.1, 3.9, 3.7, 4.0, 4.4, 4.6, 4.4, 3.7];
    const states = distances.map((distance) => {
      visible = nextOkinawaGreetingVisible(visible, distance);
      return visible;
    });
    assert.deepEqual(states, [false, false, false, true, true, true, false, false, true]);
  });
});

describe('路人靠近問候：多語系內容', () => {
  const id = 'senaga-cafe-clerk';

  it('中文模式回傳日文＋繁中，內容符合在地氛圍', () => {
    const bubble = resolveOkinawaGreeting({ id, visible: true, locale: 'zh-TW' });
    assert.ok(bubble);
    assert.equal(bubble!.id, id);
    assert.equal(bubble!.ja, 'こんにちは！海の風が気持ちいいですね〜');
    assert.equal(bubble!.text, '你好！海風吹起來真舒服呢～');
  });

  it('英文模式回傳日文＋英文，且英文句完全沒有中文字元或中文標點', () => {
    const bubble = resolveOkinawaGreeting({ id, visible: true, locale: 'en' });
    assert.ok(bubble);
    assert.equal(bubble!.ja, OKINAWA_CASUAL_GREETINGS[id].ja);
    assert.equal(bubble!.text, OKINAWA_CASUAL_GREETINGS[id].en);
    assert.equal(HAN_OR_CJK_PUNCT.test(bubble!.text), false, `英文句殘留中文：${bubble!.text}`);
    for (const passerbyId of OKINAWA_PASSERBY_GREETING_IDS) {
      const greeting = passerbyGreetingById(passerbyId)!;
      const line = okinawaGreetingLine(greeting, 'en');
      assert.equal(HAN_OR_CJK_PUNCT.test(line.text), false, `${passerbyId} 的英文句殘留中文：${line.text}`);
      assert.equal(JAPANESE.test(line.ja), true, `${passerbyId} 的日文句遺失`);
    }
  });

  it('英文與繁中兩份翻譯不相同，切換語言時氣泡內容真的會換', () => {
    const zh = resolveOkinawaGreeting({ id: 'sunset-photographer', visible: true, locale: 'zh-TW' })!;
    const en = resolveOkinawaGreeting({ id: 'sunset-photographer', visible: true, locale: 'en' })!;
    assert.notEqual(zh.text, en.text);
    assert.equal(HAN_OR_CJK_PUNCT.test(en.text), false);
  });
});

describe('路人靠近問候：隱藏時機', () => {
  it('走遠或尚未感應時回傳 null', () => {
    assert.equal(resolveOkinawaGreeting({ id: 'senaga-cafe-clerk', visible: false, locale: 'zh-TW' }), null);
  });

  it('進入正式對話視窗時氣泡自動收起，即使還站在感應圈內', () => {
    assert.equal(
      resolveOkinawaGreeting({ id: 'senaga-cafe-clerk', visible: true, locale: 'zh-TW', talking: true }),
      null,
    );
  });

  it('未知路人不會冒出空氣泡', () => {
    assert.equal(resolveOkinawaGreeting({ id: 'unknown-passersby', visible: true, locale: 'zh-TW' }), null);
  });
});

describe('路人靠近問候：3D 組裝與分層', () => {
  const files = [
    'src/data/okinawa/passerbyGreetings.ts',
    'src/features/okinawa/travelChats/passerbyGreeting.ts',
    'src/components/islands/okinawa/casual/usePasserbyGreeting.ts',
    'src/components/islands/okinawa/casual/OkinawaGreetingBubble.tsx',
    'src/components/islands/okinawa/casual/OkinawaCasualNpcs.tsx',
    'src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx',
    'src/components/islands/okinawa/zones/senaga/SenagaPlazaDecor.tsx',
    'src/components/islands/okinawa/OkinawaStreetScene.tsx',
    'src/tests/okinawa/okinawaPasserbyGreeting.test.ts',
  ];

  it('所有新增與修改的檔案都 ≤ 400 行', () => {
    for (const path of files) {
      const lines = read(path).replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行`);
    }
  });

  it('感應邏輯是純計算，問候台詞是純資料', () => {
    const engine = stripComments(read('src/features/okinawa/travelChats/passerbyGreeting.ts'));
    assert.equal(/from\s+['"](three|react|@react-three)/.test(engine), false);
    assert.equal(/document\.|localStorage|window\./.test(engine), false);
    const data = stripComments(read('src/data/okinawa/passerbyGreetings.ts'));
    assert.equal(/from\s+['"](three|react|@react-three)/.test(data), false);
    assert.equal(/document\.|localStorage|window\./.test(data), false);
  });

  it('3D 場景用共用玩家追蹤器感應，並在 NPC、遊客與街頭藝人身上掛氣泡', () => {
    const hook = stripComments(read('src/components/islands/okinawa/casual/usePasserbyGreeting.ts'));
    assert.match(hook, /OKINAWA_PLAYER_TRACKER/);
    assert.match(hook, /nextOkinawaGreetingVisible/);
    assert.match(hook, /resolveOkinawaGreeting/);
    const bubble = stripComments(read('src/components/islands/okinawa/casual/OkinawaGreetingBubble.tsx'));
    assert.match(bubble, /NpcSpeechBubble/);
    for (const path of [
      'src/components/islands/okinawa/casual/OkinawaCasualNpcs.tsx',
      'src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx',
      'src/components/islands/okinawa/zones/senaga/SenagaPlazaDecor.tsx',
    ]) {
      const code = stripComments(read(path));
      assert.match(code, /usePasserbyGreeting/, `${path} 未接上靠近問候感應`);
      assert.match(code, /OkinawaGreetingBubble/, `${path} 未渲染問候氣泡`);
    }
  });

  it('對話面板開啟時場景把正在對話的 NPC 傳給問候氣泡層，避免兩個氣泡打架', () => {
    const scene = stripComments(read('src/components/islands/okinawa/OkinawaStreetScene.tsx'));
    assert.match(scene, /talkingId={dialogueFocusId}/);
    const npcs = stripComments(read('src/components/islands/okinawa/casual/OkinawaCasualNpcs.tsx'));
    assert.match(npcs, /talkingId/);
  });
});
