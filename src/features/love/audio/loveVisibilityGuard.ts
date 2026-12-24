/**
 * 戀愛心動島音訊生命週期守衛（比照主島 BgmManager 的規範）。
 *
 * 切換分頁、縮到背景、pagehide 或視窗失焦時，立刻暫停 BGM 與正在播放的語音；
 * 回到前景（document.hidden === false／focus／pageshow）且仍停留在島上、
 * 非靜音狀態時自動續播。離開島嶼時由呼叫端解除綁定並 stopLoveBgm／stopLoveVoice。
 */
import { resumeLoveBgm, suspendLoveBgm } from './loveAudioManager';
import { resumeLoveVoice, suspendLoveVoice } from './loveVoicePlayer';

let bound = false;

function suspendLoveAudio() {
  suspendLoveVoice();
  suspendLoveBgm();
}

function resumeLoveAudio() {
  resumeLoveBgm();
  resumeLoveVoice();
}

/** 冪等：重複呼叫只會綁定一次；回傳解除綁定的函式。 */
export function bindLoveAudioVisibilityGuard(): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return () => {};
  if (bound) return () => {};
  bound = true;

  const onVisibilityChange = () => {
    if (document.hidden) suspendLoveAudio();
    else resumeLoveAudio();
  };
  const onPageHide = () => suspendLoveAudio();
  const onBlur = () => suspendLoveAudio();
  const onFocus = () => {
    if (!document.hidden) resumeLoveAudio();
  };
  const onPageShow = () => {
    if (!document.hidden) resumeLoveAudio();
  };

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', onPageHide);
  window.addEventListener('blur', onBlur);
  window.addEventListener('focus', onFocus);
  window.addEventListener('pageshow', onPageShow);

  return () => {
    bound = false;
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pagehide', onPageHide);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('focus', onFocus);
    window.removeEventListener('pageshow', onPageShow);
  };
}
