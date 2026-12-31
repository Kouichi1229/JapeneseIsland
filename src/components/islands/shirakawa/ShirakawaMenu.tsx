'use client';

/**
 * 右上角收合式「≡ 選單」：把「返回假設島」與「返回群島地圖」收進來，
 * 離開雪夜合掌村前先跳出二次確認，避免逛到一半誤觸離場。
 */
import { useState } from 'react';
import Link from 'next/link';
import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import { SHIRAKAWA_VOICE_CREDITS } from '../../../data/shirakawa/voiceCredits';
import { GameIcon } from '../../ui/GameIcons';

export default function ShirakawaMenu({ copy, english }: { copy: ShirakawaCopy; english: boolean }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [credits, setCredits] = useState(false);
  return <div className="shirakawa-menu">
    <button
      type="button"
      className="shirakawa-menu-toggle"
      aria-expanded={open}
      onClick={() => { setOpen((current) => !current); setConfirming(false); setCredits(false); }}
    >
      {copy.menuLabel}
    </button>
    {open && <div className="shirakawa-menu-panel" role="dialog" aria-label={copy.menuTitle}>
      <p className="shirakawa-menu-title">{copy.menuTitle}</p>
      {confirming ? <>
        <p className="shirakawa-menu-confirm">{copy.menuConfirmHint}</p>
        <Link href="/island/condition-island" className="shirakawa-menu-item is-danger">
          <GameIcon name="torii" size={13} /> {copy.menuConfirmYes}
        </Link>
        <button type="button" className="shirakawa-menu-item" onClick={() => setConfirming(false)}>
          <GameIcon name="arrowLeft" size={13} /> {copy.menuConfirmNo}
        </button>
      </> : <>
        <button type="button" className="shirakawa-menu-item" onClick={() => setConfirming(true)}>
          <GameIcon name="torii" size={13} /> {copy.menuBackToIsland}
        </button>
        <Link href="/" className="shirakawa-menu-item">
          <GameIcon name="map" size={13} /> {copy.menuBackToMap}
        </Link>
        <button type="button" className="shirakawa-menu-item" onClick={() => setCredits((current) => !current)}>
          <GameIcon name="sound" size={13} /> {copy.menuCreditLabel}
        </button>
        {credits && <div className="shirakawa-menu-credits">
          <p>{copy.creditNote}</p>
          <ul>
            {SHIRAKAWA_VOICE_CREDITS.map((credit) => <li key={credit.voice + credit.roleZh}>
              <span>{english ? credit.roleEn : credit.roleZh}</span>
              <b lang="ja">{credit.voice}</b>
              <small>{credit.files}</small>
            </li>)}
          </ul>
        </div>}
      </>}
    </div>}
  </div>;
}
