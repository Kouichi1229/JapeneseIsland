'use client';

/** 結算畫面：準確度、稱號、金幣與本場統計。 */

import { GameIcon } from '../../ui/GameIcons';
import type { KaraokeResult, PlayMode } from './karaokeTypes';

export function KaraokeResultPanel({
  result,
  mode,
  passedLines,
  totalLines,
  wordsHit,
  totalWords,
  maxCombo,
  onReplay,
  onBackToLibrary,
  onClose,
}: {
  result: KaraokeResult;
  mode: PlayMode;
  passedLines: number;
  totalLines: number;
  wordsHit: number;
  totalWords: number;
  maxCombo: number;
  onReplay: () => void;
  onBackToLibrary: () => void;
  onClose: () => void;
}) {
  return <div className="karaoke-result">
    <p className="eyebrow">RESULT · 紅白歌合戰舞台</p>
    <div className="karaoke-result-score">{result.accuracy}<small>%</small></div>
    <p className="karaoke-result-label">{mode === 'voice' ? '發音單字命中率' : '下落單字命中率'}</p>
    <h3 className="karaoke-result-title">{result.title}</h3>
    <p className="karaoke-result-coins"><GameIcon name="coin" size={13} /> 獲得 {result.coins} 金幣（已寫入 localStorage 存檔）</p>
    <div className="karaoke-result-stats">
      <span className="inline-flex items-center gap-1"><GameIcon name="music" size={12} />過關句數 {passedLines} / {totalLines}</span>
      <span>{mode === 'voice' ? '唸對單字' : '擊中單字卡'} {wordsHit} / {totalWords}</span>
      <span className="inline-flex items-center gap-1"><GameIcon name="flame" size={12} />最高 COMBO {maxCombo}</span>
    </div>
    <div className="karaoke-result-actions">
      <button type="button" className="karaoke-start" onClick={onReplay}><GameIcon name="mic" size={14} /> 再唱一次</button>
      <button type="button" onClick={onBackToLibrary}><GameIcon name="book" size={14} /> 回到歌單</button>
      <button type="button" onClick={onClose}><GameIcon name="arrowLeft" size={14} /> 離開舞台</button>
    </div>
  </div>;
}
