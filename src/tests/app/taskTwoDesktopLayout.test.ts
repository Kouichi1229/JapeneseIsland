import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const LOVE_CSS = read('src/styles/love.css');
const LANDSCAPE_CSS = read('src/styles/loveMobileLandscape.css');
const OKINAWA_CSS = read('src/styles/okinawa.css');
const INN_CSS = read('src/styles/okinawaInn.css');
const INN_PANEL = read('src/components/islands/okinawa/shuri/ShuriInnStayPanel.tsx');
const CASUAL_CARD = read('src/components/islands/okinawa/casual/OkinawaCasualChatCard.tsx');

const DESKTOP = '@media (min-width: 761px) and (min-height: 541px)';

describe('任務二：桌機斷點調整，手機橫式維持現況', () => {
  it('民宿學習卡：桌機半透明毛玻璃、高度不超過畫面一半、可收合成小標籤', () => {
    assert.match(INN_CSS, new RegExp(DESKTOP.replace(/[()]/g, '\\$&')));
    assert.match(INN_CSS, /\.okinawa-inn-card \{[^}]*max-height: 50dvh;[^}]*backdrop-filter: blur/);
    assert.match(INN_CSS, /\.okinawa-inn-collapse \{[^}]*display: grid;/);
    assert.match(INN_PANEL, /const \[collapsed, setCollapsed\] = useState\(false\)/);
    assert.match(INN_PANEL, /className="okinawa-inn-tab"/);
    assert.match(INN_PANEL, /className="okinawa-inn-collapse"/);
    // 手機橫式仍維持原本的近全高卡片。
    assert.match(INN_CSS, /@media \(orientation: landscape\) and \(max-height: 520px\)[\s\S]*?max-height: calc\(100dvh - 12px\)/);
  });

  it('路人對話：桌機底部小條不超過 35% 且半透明，日文改用 ruby', () => {
    assert.match(OKINAWA_CSS, new RegExp(DESKTOP.replace(/[()]/g, '\\$&')));
    assert.match(OKINAWA_CSS, /\.okinawa-dialogue-card \{[^}]*max-height: 35dvh[^}]*backdrop-filter: blur/);
    assert.match(OKINAWA_CSS, /\.okinawa-furigana rt \{/);
    assert.match(CASUAL_CARD, /<OkinawaFuriganaText text=\{line\.jp\} \/>/);
  });

  it('玲奈卡拉 OK 條：桌機縮小透明、按鈕一列、打 Call 收起資訊列讓舞台可見', () => {
    assert.match(LOVE_CSS, /\.love-karaoke-actions \{[^}]*flex-wrap: nowrap/);
    assert.match(LOVE_CSS, /\.love-karaoke\.is-cheering \.love-karaoke-offsets \{[^}]*display: none/);
    assert.match(LOVE_CSS, /\.love-karaoke\.is-cheering \.love-karaoke-head[\s\S]*?display: none/);
    assert.match(LOVE_CSS, /\.love-karaoke \{[^}]*backdrop-filter: blur\(16px\)/);
  });

  it('戀愛島桌機：選項浮層與對話框同寬同中心線、場景滿版、立繪不擠壓對話框', () => {
    assert.match(LOVE_CSS, /--love-heart-panel-w: min\(780px, calc\(100vw - 96px\)\);/);
    assert.match(LOVE_CSS, /\.love-heart-script \{[^}]*width: var\(--love-heart-panel-w\);/);
    assert.match(LOVE_CSS, /\.love-heart-options \{[^}]*width: var\(--love-heart-panel-w\);/);
    assert.match(LOVE_CSS, /\.love-heart-letterbox \{\s*height: 0;/);
    assert.match(LOVE_CSS, /\.love-heart-portrait \{[^}]*position: absolute;/);
    // 手機橫式不套用新的面板寬度。
    assert.equal(/--love-heart-panel-w/.test(LANDSCAPE_CSS), false);
  });
});
