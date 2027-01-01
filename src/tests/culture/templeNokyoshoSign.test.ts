import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { TEMPLE_NOKYOSHO } from '@/data/culture/templeIsland';
import { TEMPLE_SIGNATURE_LAYOUT } from '@/data/culture/templeSignature';
import {
  TEMPLE_NOKYOSHO_SIGN_BOARD,
  TEMPLE_SIGN_POST_CLEAR_ZONE,
  templeNokyoshoSignCenter,
  templeNokyoshoSignClearance,
  templeNokyoshoSignRect,
  templeVerticalPosts,
} from '@/features/culture/temple/engine/templeNokyoshoSign';
import { templeIslandWalkable } from '@/features/culture/temple/engine/templeIslandWalk';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('納經所招牌：木柱不得穿過牌面', () => {
  it('招牌掛在納經所正面門楣下方正中央，牌面完整落在牆面之內', () => {
    const center = templeNokyoshoSignCenter();
    assert.equal(center.x, (TEMPLE_NOKYOSHO.body.x0 + TEMPLE_NOKYOSHO.body.x1) / 2);
    assert.ok(center.z > TEMPLE_NOKYOSHO.body.z1, '招牌要掛在正面牆外');
    assert.ok(center.y + TEMPLE_NOKYOSHO_SIGN_BOARD.height / 2 < TEMPLE_NOKYOSHO_SIGN_BOARD.lintelY);
    const rect = templeNokyoshoSignRect();
    assert.ok(rect.x0 > TEMPLE_NOKYOSHO.body.x0 && rect.x1 < TEMPLE_NOKYOSHO.body.x1);
    assert.ok(rect.y1 > rect.y0);
  });

  it('同一深度帶上的木柱全部退到牌面左右邊框之外', () => {
    const rect = templeNokyoshoSignRect();
    const clearances = templeNokyoshoSignClearance();
    assert.ok(clearances.length > 0, '深度帶裡至少要檢查到清水舞台的懸造柱');
    for (const entry of clearances) {
      assert.equal(entry.clear, true, `${entry.id} 穿過招牌（淨距 ${entry.gapX.toFixed(3)}m）`);
      assert.ok(entry.gapX > 0.15, `${entry.id} 離招牌邊框只有 ${entry.gapX.toFixed(3)}m，太貼近`);
    }
    // 京都清水舞台的懸造柱一定要被檢查到，否則這道守門等於沒開。
    for (const side of [-1, 1]) {
      const post = templeVerticalPosts().find((entry) => entry.x === TEMPLE_SIGNATURE_LAYOUT.otowaStage.x + side * TEMPLE_SIGNATURE_LAYOUT.otowaStage.halfWidth
        && Math.abs(entry.z - rect.z) <= TEMPLE_SIGN_POST_CLEAR_ZONE);
      assert.ok(post, `懸造柱 x=${TEMPLE_SIGNATURE_LAYOUT.otowaStage.x + side * TEMPLE_SIGNATURE_LAYOUT.otowaStage.halfWidth} 沒有落在招牌深度帶上`);
    }
  });

  it('清水舞台與音羽三泉整組收在招牌左側，玩家仍走得到每一口泉水', () => {
    const stage = TEMPLE_SIGNATURE_LAYOUT.otowaStage;
    const rect = templeNokyoshoSignRect();
    assert.ok(stage.x + stage.halfWidth + stage.pillarRadius < rect.x0, '舞台右緣（含柱身）必須在招牌左緣之外');
    assert.equal(templeIslandWalkable(stage.x, stage.z), true, '舞台正下方仍要是可走的石板參道');
    const stoneRadius = 0.5;
    for (const spring of TEMPLE_SIGNATURE_LAYOUT.otowaSprings) {
      assert.equal(templeIslandWalkable(spring.x, spring.z), true, `${spring.id} 泉口走不到`);
      assert.ok(spring.x - stoneRadius > stage.x - stage.halfWidth, `${spring.id} 泉口跑出舞台底板外`);
      assert.ok(spring.x + stoneRadius <= stage.x + stage.halfWidth + 1e-9, `${spring.id} 泉口跑出舞台底板外`);
    }
  });

  it('3D 納經所招牌與舞台木柱都讀同一份資料，元件內不再硬寫座標', () => {
    const nokyosho = read('src/components/islands/temple-joya/scene/TempleNokyosho.tsx');
    assert.match(nokyosho, /templeNokyoshoSignCenter/);
    assert.match(nokyosho, /TEMPLE_NOKYOSHO_SIGN_BOARD/);
    assert.equal(/const width = 1\.5;/.test(nokyosho), false, '招牌寬度不得寫死在元件內');
    const stage = read('src/components/islands/temple-joya/scene/TempleOtowaStage.tsx');
    assert.match(stage, /stage\.pillarRadius/);
  });
});
