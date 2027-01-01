/**
 * 白川鄉「望遠鏡賞景」與「語塊拖曳」的介面文案（繁中／英文）。
 *
 * `ui.ts` 的主文案表已達單檔行數上限，這裡只放本單新增的兩組字串；
 * 兩張表都是純資料、都由 `getShirakawaCopy` 同一個 locale 切換，
 * `.tsx` 一律不得留中文常值。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */

export interface ShirakawaViewCopy {
  /** 望遠鏡賞景模式的標題、操作提示與結束鈕。 */
  binocularTitle: string;
  binocularHint: string;
  binocularDragHint: string;
  binocularExit: string;
  binocularEntered: string;
  /** 右下角倍率按鈕的分組標籤與 ＋／－ 的無障礙名稱。 */
  binocularZoomGroup: string;
  binocularZoomIn: string;
  binocularZoomOut: string;
  /** 村長語序拼圖的拖曳說明。 */
  scrambleDragHint: string;
  /** 手機單手操作：選中語塊後點擊作答區「＋」插入點的說明與無障礙名稱。 */
  scrambleInsertHint: string;
  scrambleInsertSlot: string;
  /** 和田家室內說明卡在手機收合成迷你膠囊時的「? 提示」按鈕。 */
  interiorHintToggle: string;
}

export const SHIRAKAWA_VIEW_COPY: { zh: ShirakawaViewCopy; en: ShirakawaViewCopy } = {
  zh: {
    binocularTitle: '雙筒望遠鏡賞景',
    binocularHint: '長焦視角俯瞰山谷合掌村與莊川',
    binocularDragHint: '拖曳／滑動可上下左右環視，滾輪／雙指可縮放倍率',
    binocularExit: '✕ 結束眺望',
    binocularEntered: '免費體驗：鏡頭已經切到望遠鏡的長焦視角，慢慢環視山谷吧。',
    binocularZoomGroup: '倍率調整',
    binocularZoomIn: '拉近倍率',
    binocularZoomOut: '拉遠倍率',
    scrambleDragHint: '也可以按住語塊拖曳：拖到上方兩塊之間就能插入，拖回下方就能退回。',
    scrambleInsertHint: '先點一個語塊，再點上方的 ＋ 就能直接插進句子中間。',
    scrambleInsertSlot: '插入此位置',
    interiorHintToggle: '提示',
  },
  en: {
    binocularTitle: 'Binocular lookout',
    binocularHint: 'A telephoto sweep over the valley village and the Shokawa',
    binocularDragHint: 'Drag or swipe to look up, down and around; scroll or pinch to zoom',
    binocularExit: '✕ End the lookout',
    binocularEntered: 'Free to try: the lens is on the valley now, pan around at your own pace.',
    binocularZoomGroup: 'Magnification',
    binocularZoomIn: 'Zoom in',
    binocularZoomOut: 'Zoom out',
    scrambleDragHint: 'You can also press and drag a tile: drop it between two tiles above to insert, or drag it back down to return it.',
    scrambleInsertHint: 'Tap a tile, then tap a + between two tiles above to drop it straight into the middle.',
    scrambleInsertSlot: 'Insert at this position',
    interiorHintToggle: 'Hints',
  },
};

export function getShirakawaViewCopy(locale: string): ShirakawaViewCopy {
  return locale === 'en' ? SHIRAKAWA_VIEW_COPY.en : SHIRAKAWA_VIEW_COPY.zh;
}
