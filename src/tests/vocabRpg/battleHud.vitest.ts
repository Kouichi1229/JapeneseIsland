import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { vocabRpgT } from '../../i18n/vocabRpg';
import { BattleTopBar } from '../../components/vocabRpg/BattleTopBar';
import { HpBars } from '../../components/vocabRpg/HpBars';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const CSS = read('src/styles/vocabRpg.css');
const HAN = /[\u3400-\u9fff]/;
const zhT = (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars);
const enT = (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars);

function barHtml(locale: 'zh' | 'en', combo = 0, fever = false) {
  return renderToStaticMarkup(React.createElement(BattleTopBar, {
    t: locale === 'zh' ? zhT : enT,
    progress: { current: 1, total: 10 },
    combo,
    reachedFever: fever,
    onRetreat: () => {},
  }));
}

describe('戰鬥頂部 HUD 和風質感', () => {
  it('撤退鈕具備離場圖示、和風邊框、立體陰影與按壓回饋', () => {
    const html = barHtml('zh');
    expect(html).toContain('vrpg-retreat-btn');
    expect(html).toContain('vrpg-retreat-icon');
    expect(html).toContain('<svg');
    expect(html).toContain('撤退');
    const button = read('src/components/vocabRpg/BattleTopBar.tsx');
    expect(button).toContain('font-serif font-extrabold tracking-wider');
    expect(CSS).toMatch(/\.vrpg-retreat-btn\{[^}]*border-bottom-width:4px/);
    expect(CSS).toMatch(/\.vrpg-retreat-btn\{[^}]*box-shadow:inset 0 1px 0/);
    expect(CSS).toMatch(/\.vrpg-retreat-btn:active\{[^}]*transform:translateY\(2px\)/);
    expect(CSS).toMatch(/\.vrpg-retreat-btn:active\{[^}]*border-bottom-width:2px/);
  });

  it('關卡進度改為「第 1 / 10 戰」和風卷軸進度牌', () => {
    const html = barHtml('zh');
    expect(html).toContain('第 1 / 10 戰');
    expect(html).toContain('vrpg-stage-scroll');
    expect(CSS).toMatch(/\.vrpg-stage-scroll\{[^}]*background:linear-gradient/);
    expect(CSS).toMatch(/\.vrpg-stage-scroll\{[^}]*inset 0 0 0 1px/);
  });

  it('連擊數為金橘火焰徽章，FEVER 時切換文案與脈動樣式', () => {
    const combo = barHtml('zh', 4, false);
    expect(combo).toContain('4 連擊');
    expect(combo).toContain('vrpg-combo-flame-icon');
    const fever = barHtml('zh', 4, true);
    expect(fever).toContain('vrpg-combo-flame fever');
    expect(fever).toContain('言靈共鳴 FEVER');
    expect(CSS).toMatch(/\.vrpg-combo-flame\{[^}]*background:linear-gradient/);
    expect(CSS).toContain('@keyframes vrpg-flame-pulse');
  });

  it('BattleView 以獨立元件組裝頂列，不再有陽春的 inline 狀態列', () => {
    const battle = read('src/components/vocabRpg/BattleView.tsx');
    expect(battle).toContain('<BattleTopBar');
    expect(battle).not.toContain('<header className="vrpg-topbar">');
  });
});

describe('妖怪討伐銘牌與明朝體字質', () => {
  it('怪物名稱使用和風明朝體字族、粗體、寬字距與立體陰影', () => {
    const html = renderToStaticMarkup(React.createElement(HpBars, {
      t: zhT,
      playerHp: 80,
      playerMaxHp: 100,
      enemyHp: 40,
      enemyMaxHp: 100,
      enemyName: '煩惱達摩',
    }));
    expect(html).toContain('vrpg-enemy-plate');
    expect(html).toContain('font-serif font-extrabold tracking-wider');
    expect(html).toContain('煩惱達摩');
    expect(CSS).toMatch(/\.vrpg-enemy-plate-name\{[^}]*font-family:var\(--font-serif\)/);
    expect(CSS).toMatch(/\.vrpg-enemy-plate-name\{[^}]*text-shadow:/);
    expect(read('src/styles/tokens.css')).toContain("--font-serif:'Shippori Mincho'");
  });

  it('銘牌為深墨褐／暗朱紅和風底＋燙金雙線細框與妖怪階級徽章', () => {
    const html = renderToStaticMarkup(React.createElement(HpBars, {
      t: zhT,
      playerHp: 80,
      playerMaxHp: 100,
      enemyHp: 40,
      enemyMaxHp: 100,
      enemyName: '煩惱達摩',
    }));
    expect(html).toContain('vrpg-enemy-plate-rank');
    expect(html).toContain('妖');
    expect(html).toContain('討伐');
    expect(CSS).toMatch(/\.vrpg-hp\.enemy\{[^}]*background:linear-gradient/);
    expect(CSS).toMatch(/\.vrpg-hp\.enemy\{[^}]*inset 0 0 0 1px rgba\(212,175,55/);
    expect(CSS).toMatch(/\.vrpg-retreat-btn\{[^}]*background:linear-gradient/);
  });

  it('英文模式以 YOKAI／SUBDUE 徽章呈現，零中文殘留', () => {
    const html = renderToStaticMarkup(React.createElement(HpBars, {
      t: enT,
      playerHp: 80,
      playerMaxHp: 100,
      enemyHp: 40,
      enemyMaxHp: 100,
      enemyName: enT('vrpg.yokai.daruma'),
    }));
    expect(html).toContain('YOKAI');
    expect(html).toContain('SUBDUE');
    expect(HAN.test(html.replace(/<[^>]+>/g, ' '))).toBe(false);
  });
});
