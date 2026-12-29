/**
 * English-mode DOM audit: markdown/json report rendering.
 */

import { HAN_PATTERN, KANA_PATTERN } from './rules';
import type { AuditResult, ResidualRecord, SampleSource } from './types';
import { VISIBLE_TEXT_SOURCES } from './types';
import type { UncoveredState } from './plan';

const COVERAGE_DISCLAIMER =
  '本報告只涵蓋腳本能自動開啟的 DOM 狀態；未自動開啟的狀態另列於「未覆蓋狀態」，**不代表全站全覆蓋**。3D Canvas 內繪製的文字也不在 DOM 巡檢範圍。';

function code(value: string): string {
  return `\`${value.replace(/`/g, 'ˋ')}\``;
}

function sourceLabel(source: SampleSource): string {
  return VISIBLE_TEXT_SOURCES.includes(source) ? '可見文字' : source;
}

function isVisibleRecord(record: ResidualRecord): boolean {
  return VISIBLE_TEXT_SOURCES.includes(record.source);
}

function countUnique(records: ResidualRecord[]): number {
  return new Set(records.map((record) => record.text)).size;
}

function countOccurrences(records: ResidualRecord[]): number {
  return records.reduce((sum, record) => sum + record.occurrences, 0);
}

function groupBy<T, K>(items: T[], keyOf: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const bucket = groups.get(key);
    if (bucket) bucket.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}

function renderResidualSection(records: ResidualRecord[], heading: string): string[] {
  const lines: string[] = [];
  if (records.length === 0) {
    lines.push(`## ${heading}`, '', '（無）', '');
    return lines;
  }

  lines.push(
    `## ${heading}`,
    '',
    `去重字串 ${countUnique(records)} 筆，出現 ${countOccurrences(records)} 次。`,
    '',
  );

  const byRoute = groupBy(records, (record) => record.routeId);
  for (const [routeId, routeRecords] of byRoute) {
    lines.push(`### ${routeRecords[0].routeLabel}（${routeId}）`, '');
    const byState = groupBy(routeRecords, (record) => `${record.stateId}|${record.stateLabel}`);
    for (const [, stateRecords] of byState) {
      lines.push(`#### ${stateRecords[0].stateLabel}`, '');
      // Merge the same string found in both viewports so the list stays readable.
      const merged = new Map<string, { text: string; source: SampleSource; occurrences: number; viewports: Set<string>; inDialog: boolean; selectors: string[] }>();
      for (const record of stateRecords) {
        const key = `${record.source}|${record.text}`;
        const entry = merged.get(key);
        if (entry) {
          entry.occurrences += record.occurrences;
          entry.viewports.add(record.viewport);
          entry.inDialog = entry.inDialog || record.inDialog;
          for (const selector of record.selectors) {
            if (entry.selectors.length < 2 && !entry.selectors.includes(selector)) entry.selectors.push(selector);
          }
        } else {
          merged.set(key, {
            text: record.text,
            source: record.source,
            occurrences: record.occurrences,
            viewports: new Set([record.viewport]),
            inDialog: record.inDialog,
            selectors: [...record.selectors],
          });
        }
      }
      const sorted = [...merged.values()].sort(
        (a, b) => b.occurrences - a.occurrences || a.text.localeCompare(b.text),
      );
      for (const entry of sorted) {
        const detail = [
          `×${entry.occurrences}`,
          [...entry.viewports].join('＋'),
          sourceLabel(entry.source),
          entry.inDialog ? '彈窗內' : '頁面內',
          entry.selectors.slice(0, 2).join(' / '),
        ].filter(Boolean).join('；');
        lines.push(`- ${code(entry.text)} — ${detail}`);
      }
      lines.push('');
    }
  }
  return lines;
}

function renderUncoveredTable(staticUncovered: readonly UncoveredState[], result: AuditResult): string[] {
  const lines: string[] = [
    '## 未自動開啟的狀態',
    '',
    '### 固定在計畫外（需要 3D 互動、連續作答、解鎖碼或音訊）',
    '',
    '| 範圍 | 狀態 | 原因 |',
    '| --- | --- | --- |',
  ];
  for (const entry of staticUncovered) {
    lines.push(`| ${entry.scope} | ${entry.label} | ${entry.reason} |`);
  }
  lines.push('', '### 執行時無法開啟（選擇器缺失、逾時或載入失敗）', '');
  if (result.skipped.length === 0) {
    lines.push('（本輪無）');
  } else {
    lines.push('| 島嶼／頁面 | 狀態 | 視埠 | 原因 |', '| --- | --- | --- | --- |');
    for (const skipped of result.skipped) {
      lines.push(
        `| ${skipped.routeLabel} | ${skipped.stateLabel} | ${skipped.viewport} | ${skipped.reason} |`,
      );
    }
  }
  lines.push('');
  return lines;
}

export function renderReport(result: AuditResult): string {
  const visible = result.residuals.filter(isVisibleRecord);
  const attributes = result.residuals.filter((record) => !isVisibleRecord(record));
  const lines: string[] = [
    '# English 模式 DOM 巡檢報告',
    '',
    `- 執行時間：${result.generatedAt}`,
    `- BASE_URL：${result.baseUrl}`,
    `- 視埠：${result.viewports.map((viewport) => `${viewport.id} ${viewport.width}×${viewport.height}`).join('、')}`,
    `- 計畫狀態數：${result.plannedStates}；成功擷取：${result.capturedStates}；執行時失敗：${result.skipped.length}`,
    `- 固定未覆蓋狀態：${result.staticUncovered.length}`,
    `- 可見文字殘留：去重 ${countUnique(visible)} 筆／出現 ${countOccurrences(visible)} 次`,
    `- 屬性文字殘留：去重 ${countUnique(attributes)} 筆／出現 ${countOccurrences(attributes)} 次`,
    `- 白名單：含假名、\`lang="ja"\`／\`data-japanese\`／\`.font-jp\` 的日文學習內容，以及朱／印裝飾${result.extraAllowlist.length ? `與自訂字串（${result.extraAllowlist.map(code).join('、')}）` : ''}`,
    '',
    `> ${COVERAGE_DISCLAIMER}`,
    '',
    '## 判定規則',
    '',
    `1. 文字含假名（${KANA_PATTERN.source}）→ 視為日文學習內容，列入白名單。`,
    '2. 元素或祖先標記 `lang="ja"`、`data-japanese`、`.font-jp` → 視為日文學習內容，列入白名單。',
    '3. 英文為主、且漢字只出現在引號內（如 `“五段動詞”`）→ 視為引用的日文專有名詞。',
    '4. 文字等於朱／印／型等裝飾字（允許外層標點）→ 視為裝飾，列入白名單。',
    `5. 其餘含漢字（${HAN_PATTERN.source}）且無假名的可見文字 → 殘留。`,
    '6. 只掃描可見元素（display／visibility／opacity／尺寸皆非 0），並另掃 `aria-label`、`title`、`alt`、`placeholder` 與 `document.title`。',
    '',
  ];

  lines.push(...renderResidualSection(visible, '殘留清單（可見文字）'));
  lines.push(...renderResidualSection(attributes, '殘留清單（屬性與頁面標題）'));
  lines.push(...renderUncoveredTable(result.staticUncovered, result));
  lines.push('## 截圖索引', '');
  lines.push(`共 ${result.screenshots.length} 張，明細見 \`screenshot-index.md\`。`, '');
  return lines.join('\n');
}

export function renderUncoveredFile(result: AuditResult): string {
  const lines: string[] = [
    '# English 模式巡檢：未覆蓋狀態',
    '',
    `> ${COVERAGE_DISCLAIMER}`,
    '',
  ];
  lines.push(...renderUncoveredTable(result.staticUncovered, result));
  return lines.join('\n');
}

export function renderScreenshotIndex(result: AuditResult): string {
  const lines: string[] = [
    '# English 模式巡檢截圖索引',
    '',
    `- 執行時間：${result.generatedAt}`,
    `- 共 ${result.screenshots.length} 張`,
    '',
    '| # | 島嶼／頁面 | 狀態 | 視埠 | 尺寸 | 彈窗 | 殘留 | 檔案 |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
  ];
  result.screenshots.forEach((shot, index) => {
    const dialogs = shot.dialogs.length ? shot.dialogs.join('、') : '—';
    lines.push(
      `| ${index + 1} | ${shot.routeLabel} | ${shot.stateLabel} | ${shot.viewport} | ${shot.width}×${shot.height} | ${dialogs} | ${shot.residualCount} | ${code(shot.file)} |`,
    );
  });
  lines.push('');
  return lines.join('\n');
}
