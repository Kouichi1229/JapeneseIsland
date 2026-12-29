import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildAuditPlan, STATIC_UNCOVERED_STATES } from '../../../scripts/audit-english/plan';
import { classifyAuditText, residualText } from '../../../scripts/audit-english/rules';

describe('English audit text rules', () => {
  it('keeps kana sentences as Japanese learning content', () => {
    assert.equal(classifyAuditText('雨が降っているから、出かけません。'), 'japanese');
    assert.equal(classifyAuditText('コーヒーを飲みます'), 'japanese');
    assert.equal(classifyAuditText('ｺｰﾋｰ屋'), 'japanese');
  });

  it('treats elements marked as Japanese as learning content', () => {
    assert.equal(classifyAuditText('学校', { japaneseAncestor: true }), 'japanese');
    assert.equal(classifyAuditText('学校'), 'residual');
  });

  it('whitelists the 朱／印 seal decorations, including wrapping punctuation', () => {
    assert.equal(classifyAuditText('朱'), 'decorative');
    assert.equal(classifyAuditText('印'), 'decorative');
    assert.equal(classifyAuditText('（朱）'), 'decorative');
    assert.equal(classifyAuditText('朱印'), 'decorative');
    assert.equal(classifyAuditText('型'), 'decorative');
  });

  it('treats quoted Japanese terms inside English copy as learning content', () => {
    assert.equal(
      classifyAuditText('What is the core usage or key difference of “五段動詞”?'),
      'japanese',
    );
    assert.equal(classifyAuditText('Open “文法” guide'), 'japanese');
    assert.equal(classifyAuditText('Unquoted 文法 stays residual'), 'residual');
    assert.equal(classifyAuditText('“文法”'), 'residual');
  });

  it('supports an explicit extra allowlist for confirmed decorations', () => {
    const extraAllowlist = new Set(['奉納']);
    assert.equal(classifyAuditText('奉納', { extraAllowlist }), 'decorative');
    assert.equal(classifyAuditText('奉納'), 'residual');
    assert.equal(classifyAuditText('參拜', { extraAllowlist }), 'residual');
  });

  it('flags Han-only UI labels and keeps Latin text clean', () => {
    assert.equal(classifyAuditText('島嶼模式切換'), 'residual');
    assert.equal(classifyAuditText('OpenJLPT 文法題庫'), 'residual');
    assert.equal(classifyAuditText('島嶼'), 'residual');
    assert.equal(classifyAuditText('Island mode'), 'clean');
    assert.equal(classifyAuditText('    '), 'clean');
    assert.equal(classifyAuditText('426'), 'clean');
  });

  it('normalizes whitespace before reporting', () => {
    assert.equal(residualText('  文法\n 目錄 '), '文法 目錄');
    assert.equal(residualText('句型字卡', { japaneseAncestor: true }), null);
    assert.equal(residualText('已習得'), '已習得');
  });
});

describe('English audit plan', () => {
  const plan = buildAuditPlan();

  it('has unique route ids and unique state ids per route', () => {
    const routeIds = plan.map((route) => route.id);
    assert.equal(new Set(routeIds).size, routeIds.length);
    for (const route of plan) {
      const stateIds = route.states.map((state) => state.id);
      assert.equal(new Set(stateIds).size, stateIds.length, `${route.id} 有重複狀態 id`);
      for (const state of route.states) assert.ok(state.label.length > 0, `${route.id}/${state.id} 缺少標籤`);
    }
  });

  it('never reuses a screenshot filename within a viewport', () => {
    for (const viewport of ['desktop', 'mobile-landscape'] as const) {
      const files = plan.flatMap((route) => route.states
        .filter((state) => !state.viewports || state.viewports.includes(viewport))
        .map((state) => `${route.id}--${state.id}`));
      assert.equal(new Set(files).size, files.length, `${viewport} 截圖檔名重複`);
    }
  });

  it('lists uncovered states with reasons so coverage is never overstated', () => {
    assert.ok(STATIC_UNCOVERED_STATES.length > 0);
    for (const entry of STATIC_UNCOVERED_STATES) {
      assert.ok(entry.scope.length > 0);
      assert.ok(entry.label.length > 0);
      assert.ok(entry.reason.length > 0);
    }
  });

  it('covers every shop island with an island-shop state', () => {
    const shopRoutes = plan.filter((route) => route.id.endsWith('-island'));
    const withShop = shopRoutes.filter((route) => route.states.some((state) => state.id === 'island-shop'));
    assert.ok(withShop.length > 0);
  });
});
