import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import KanazawaCertificateSection from '../../components/progress/KanazawaCertificateSection';

(globalThis as unknown as { React: typeof React }).React = React;

const render = (owned: boolean) => renderToStaticMarkup(
  React.createElement(KanazawaCertificateSection, { owned }),
);

describe('冒險者護照・金澤見習修了證書展示', () => {
  it('已領取時顯示證書卡、紀念說明與自由複習入口', () => {
    const html = render(true);
    expect(html).toContain('金澤茶屋街・見習修了證書');
    expect(html).toContain('kanazawa-certificate-art');
    expect(html).toContain('五站見習修了・全街自由複習已解鎖');
    expect(html).toContain('已解鎖');
    expect(html).toContain('kanazawa-certificate-card');
    expect(html).toContain('kanazawa-certificate-wall');
  });

  it('尚未領取時顯示解鎖條件，卡片不可點開', () => {
    const html = render(false);
    expect(html).toContain('尚未解鎖');
    expect(html).toContain('完成金澤茶屋街五站見習');
    expect(html).not.toContain('kanazawa-certificate-review');
    expect(html).toContain('kanazawa-certificate-card is-locked');
  });

  it('手機掌機模式只輸出一張縮小證書卡，不加區塊標頭', () => {
    const html = renderToStaticMarkup(
      React.createElement(KanazawaCertificateSection, { owned: true, compact: true }),
    );
    expect(html).toContain('progress-handheld-certificate');
    expect(html).not.toContain('kanazawa-certificate-wall');
  });
});
