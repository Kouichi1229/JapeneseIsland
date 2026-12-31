'use client';

/**
 * 茶街右上角的收合式「≡ 選單」。
 *
 * 離開茶屋街的出口收在這裡，按下「返回敬語島」會先問一次二次確認，
 * 避免在店內誤觸把未完成的見習進度重置掉。
 */
import { useEffect, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import { KEIGO_UI_TEXT, keigoUiText } from '../../../data/keigo/ui';

export default function TeaStreetMenu({
  english,
  returnLabel,
  onLeave,
}: {
  english: boolean;
  /** 已經依 returnMode 翻好的返回按鈕文字。 */
  returnLabel: string;
  onLeave: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      if (confirming) setConfirming(false);
      else setOpen(false);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [confirming, open]);

  const close = () => {
    setOpen(false);
    setConfirming(false);
  };

  return <>
    <button
      type="button"
      className="tea-street-menu-toggle"
      aria-expanded={open}
      onClick={() => (open ? close() : setOpen(true))}
    >
      <GameIcon name={open ? 'close' : 'list'} size={13} /> {keigoUiText(KEIGO_UI_TEXT.menuToggle, english)}
    </button>
    {open && <>
      <button type="button" className="tea-street-menu-scrim" aria-label={keigoUiText(KEIGO_UI_TEXT.menuClose, english)} onClick={close} />
      <div className="tea-street-menu" role="dialog" aria-label={keigoUiText(KEIGO_UI_TEXT.menuTitle, english)}>
        <p className="tea-street-menu-title"><GameIcon name="list" size={12} /> {keigoUiText(KEIGO_UI_TEXT.menuTitle, english)}</p>
        {confirming
          ? <div className="tea-street-menu-confirm">
            <p>{keigoUiText(KEIGO_UI_TEXT.leaveConfirmBody, english)}</p>
            <div className="tea-street-menu-confirm-actions">
              <button type="button" className="tea-street-menu-item is-danger" onClick={onLeave}>
                {keigoUiText(KEIGO_UI_TEXT.leaveConfirmYes, english)}
              </button>
              <button type="button" className="tea-street-menu-item" onClick={() => setConfirming(false)}>
                {keigoUiText(KEIGO_UI_TEXT.leaveConfirmNo, english)}
              </button>
            </div>
          </div>
          : <button type="button" className="tea-street-menu-item" onClick={() => setConfirming(true)}>
            <GameIcon name="map" size={13} /> {returnLabel || keigoUiText(KEIGO_UI_TEXT.leaveStreet, english)}
          </button>}
      </div>
    </>}
  </>;
}
