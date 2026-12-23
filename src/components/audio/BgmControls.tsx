'use client';

import { useBgm } from './bgmContext';
import { GameIcon } from '../ui/GameIcons';

/** 首頁右上角的 [ 🎵 BGM | 🔊 音效 ] 控制膠囊；compact 只顯示圖示，供手機迷你狀態列使用。 */
export function BgmControls({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  const { bgmOn, sfxOn, toggleBgm, toggleSfx } = useBgm();
  return <div className={`bgm-capsule ${className}`} role="group" aria-label="背景音樂與音效控制">
    <button
      type="button"
      className={bgmOn ? 'is-on' : ''}
      aria-pressed={bgmOn}
      aria-label={bgmOn ? '關閉背景音樂' : '開啟背景音樂'}
      onClick={toggleBgm}
      title={bgmOn ? '關閉背景音樂' : '開啟背景音樂'}
    >{compact ? <GameIcon name="music" size={16} /> : <><GameIcon name="music" size={14} /> BGM {bgmOn ? '開' : '關'}</>}</button>
    <span className="bgm-capsule-divider" aria-hidden="true" />
    <button
      type="button"
      className={sfxOn ? 'is-on' : ''}
      aria-pressed={sfxOn}
      aria-label={sfxOn ? '關閉互動音效' : '開啟互動音效'}
      onClick={toggleSfx}
      title={sfxOn ? '關閉互動音效' : '開啟互動音效'}
    >{compact ? <GameIcon name={sfxOn ? 'sound' : 'mute'} size={16} /> : <><GameIcon name={sfxOn ? 'sound' : 'mute'} size={14} /> 音效 {sfxOn ? '開' : '關'}</>}</button>
  </div>;
}
