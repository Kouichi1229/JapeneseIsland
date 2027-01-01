// @vitest-environment jsdom
import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import ShirakawaScrambleBoard from '../../components/islands/shirakawa/ShirakawaScrambleBoard';
import { SHIRAKAWA_CHIEF_LESSON } from '../../data/shirakawa/kasetsu';
import { shirakawaScramble } from '../../data/shirakawa/kasetsu/scramble';
import { SHIRAKAWA_COPY } from '../../data/shirakawa/ui';
import { SHIRAKAWA_VIEW_COPY } from '../../data/shirakawa/uiView';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as unknown as { React: typeof React }).React = React;

const QUESTION = SHIRAKAWA_CHIEF_LESSON.questions[0];
const SCRAMBLE = shirakawaScramble(QUESTION.id);
if (!SCRAMBLE) throw new Error('缺少語序積木');

const tileTexts = () => SCRAMBLE.tiles;

/** 待選區的積木按鈕（依正解語塊文字找出畫面上的那一顆）。 */
function poolTile(host: HTMLElement, text: string): HTMLButtonElement {
  const tiles = Array.from(host.querySelectorAll<HTMLButtonElement>('.shirakawa-scramble-pool [data-scramble-tile]'));
  const found = tiles.find((tile) => (tile.textContent ?? '').trim() === text);
  if (!found) throw new Error(`待選區找不到語塊：${text}`);
  return found;
}

function answerOrder(host: HTMLElement): string[] {
  return Array.from(host.querySelectorAll<HTMLButtonElement>('.shirakawa-scramble-answer [data-scramble-tile]'))
    .map((tile) => (tile.textContent ?? '').trim());
}

function slots(host: HTMLElement): HTMLButtonElement[] {
  return Array.from(host.querySelectorAll<HTMLButtonElement>('.shirakawa-scramble-answer [data-scramble-slot]'));
}

describe('村長語序拼圖：手機點選積木＋插入槽', () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(ShirakawaScrambleBoard, {
        question: QUESTION,
        scramble: SCRAMBLE,
        copy: SHIRAKAWA_COPY.zh,
        viewCopy: SHIRAKAWA_VIEW_COPY.zh,
        english: false,
        playerName: '旅人',
        solved: false,
        onSolved: () => {},
        onWrong: () => {},
        onNext: () => {},
        nextLabel: '繼續',
        onReplayVoice: () => {},
      }));
    });
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
  });

  const click = async (node: HTMLElement) => {
    await act(async () => node.click());
  };

  it('選中積木後作答區才出現「＋」插入點', async () => {
    expect(slots(host)).toHaveLength(0);
    await click(poolTile(host, tileTexts()[0]));
    expect(answerOrder(host)).toEqual([tileTexts()[0]]);
    expect(slots(host).length).toBeGreaterThan(0);
  });

  it('點中間的「＋」把選中積木直接插進句子中間，不必清空重排', async () => {
    const [first, second, third] = tileTexts();
    await click(poolTile(host, first));
    await click(poolTile(host, second));
    await click(poolTile(host, third));
    expect(answerOrder(host)).toEqual([first, second, third]);
    // 兩塊積木之間的那個插入點（第一塊之後）＝ index 1。
    const between = slots(host).find((slot) => slot.dataset.scrambleSlot === '1');
    if (!between) throw new Error('缺少中間插入點');
    await click(between);
    expect(answerOrder(host)).toEqual([first, third, second]);
    // 插入完成後選中態清空，插入點收起。
    expect(slots(host)).toHaveLength(0);
  });

  it('點上方已排入的積木直接退回下方待選區', async () => {
    const [first, second] = tileTexts();
    await click(poolTile(host, first));
    await click(poolTile(host, second));
    const answerTile = host.querySelector<HTMLButtonElement>(
      `.shirakawa-scramble-answer [data-scramble-tile]`,
    );
    if (!answerTile) throw new Error('作答區缺少積木');
    await click(answerTile);
    expect(answerOrder(host)).toEqual([second]);
    expect((poolTile(host, first).textContent ?? '').trim()).toBe(first);
  });
});
