'use client';

/**
 * 瀬長島海濱廣場的收邊（已停用）。
 *
 * 舊版的低矮花圃分隔帶與零碎斜交石板條全部移除：這些多層疊加的鋪面
 * 與矮牆會和廣場主鋪面產生 Z-fighting，也讓接駁巴士下車落點卡在半空。
 * 現在整座廣場只由 `SenagaPlaza` 的單一層淺暖色石材平面構成，
 * 本模組保留為空實作，避免舊呼叫端匯入時中斷。
 */
export function SenagaPlazaPaving() {
  return null;
}

export default SenagaPlazaPaving;
