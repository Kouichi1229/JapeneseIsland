import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import SiteFooter from '../../components/layout/SiteFooter';
import { SITE_ISLAND_CREATED_AT, SITE_NOTICES } from '../../data/siteNotices';

(globalThis as unknown as { React: typeof React }).React = React;

const ROOT = join(__dirname, '../../..');
const lineCount = (path: string) => readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length;

describe('全站 Footer 正式聲明', () => {
  it('渲染創島日期、語音來源、AI 協作原創聲明與實景地名免責聲明', () => {
    const html = renderToStaticMarkup(React.createElement(SiteFooter));
    expect(html).toContain('2026/12/13');
    expect(html).toContain('AivisSpeech');
    expect(html).toContain('VOICEVOX');
    expect(html).toContain('原創日語學習企劃');
    expect(html).toContain('由創作者主導企劃');
    expect(html).toContain('未使用任何未授權第三方商業素材');
    expect(html).toContain('僅作語言學習與虛擬觀光情境使用');
    expect(html).toContain('無任何隸屬或合作關係');
    expect(html).toContain('開源資料來源與授權宣告');
  });

  it('中英文聲明都保留四項正式資訊', () => {
    expect(SITE_ISLAND_CREATED_AT).toBe('2026/12/13');
    for (const notices of [SITE_NOTICES.zh, SITE_NOTICES.en]) {
      expect(notices.copyright).toContain('2026/12/13');
      expect(notices.voiceCredits).toContain('AivisSpeech');
      expect(notices.voiceCredits).toContain('VOICEVOX');
      expect(notices.aiStatement.length).toBeGreaterThan(30);
      expect(notices.disclaimer.length).toBeGreaterThan(30);
    }
    expect(SITE_NOTICES.zh.copyright).toContain('太陽島（JapeneseIsland）');
  });

  it('語音授權署名完整標註 AivisSpeech: 水巻咲（© TakoeProject）', () => {
    const html = renderToStaticMarkup(React.createElement(SiteFooter));
    expect(html).toContain('2026/12/13');
    expect(html).toContain('AivisSpeech: 水巻咲（© TakoeProject）');
    expect(SITE_NOTICES.zh.voiceCredits).toContain('AivisSpeech: 水巻咲（© TakoeProject）');
    expect(SITE_NOTICES.zh.voiceCredits).toBe(
      'Voice Credits：沖繩旅行島電車／接駁廣播使用 AivisSpeech: 水巻咲（© TakoeProject）製作；首里民宿女將みどり使用 AivisSpeech: AI声優-金苗製作；沖繩島男聲使用 VOICEVOX: 雀松朱司製作；戀愛心動島角色配音使用 VOICEVOX 製作（Momo: 雨晴はう／Ren: 玄野武宏／Kotoha: 冥鳴ひまり／Shion: 剣崎雌雄／Reina: 東北きりたん／Haru: 離途）；金澤茶街敬語語音 Tαkoe:鰻川叶恵、Tαkoe:地良谷詩。',
    );
    expect(SITE_NOTICES.en.voiceCredits).toBe(
      'Voice Credits: Okinawa Travel Island train/shuttle announcements voiced with AivisSpeech: 水巻咲 (© TakoeProject); Shuri inn hostess Midori voiced with AivisSpeech: AI声優-金苗; Okinawa Island male voices powered by VOICEVOX: 雀松朱司; Romance Island character voices powered by VOICEVOX (Momo: 雨晴はう / Ren: 玄野武宏 / Kotoha: 冥鳴ひまり / Shion: 剣崎雌雄 / Reina: 東北きりたん / Haru: 離途); Kanazawa tea street keigo voices Tαkoe:鰻川叶恵、Tαkoe:地良谷詩.',
    );
  });

  it('Footer 相關檔案維持 400 行以內', () => {
    for (const path of [
      'src/components/layout/SiteFooter.tsx',
      'src/components/ui/PokapokaSeal.tsx',
      'src/data/siteNotices.ts',
      'src/tests/app/siteFooter.vitest.ts',
    ]) {
      expect(lineCount(path)).toBeLessThanOrEqual(400);
    }
  });

  it('原創聲明旁渲染數位印章，英文模式補上 Original Creation 小字', () => {
    const html = renderToStaticMarkup(React.createElement(SiteFooter));
    expect(html).toContain('site-footer-creation');
    expect(html).toContain('site-footer-seal');
    expect(html).toContain('<canvas');
    expect(html).not.toContain('Original Creation');
    const source = readFileSync(join(ROOT, 'src/components/layout/SiteFooter.tsx'), 'utf8');
    expect(source).toContain("import PokapokaSeal from '../ui/PokapokaSeal'");
    expect(source).toMatch(/locale === 'en' && <figcaption>Original Creation<\/figcaption>/);
  });
});
