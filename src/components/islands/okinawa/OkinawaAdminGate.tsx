'use client';

import Link from 'next/link';
import { useState } from 'react';
import { getOkinawaCopy } from './okinawaCopy';

/** 尚未解鎖時的施工中卡片：輸入店主通關碼即可進場。 */
export default function OkinawaAdminGate({
  onUnlock,
  locale,
}: {
  onUnlock: (code: string) => boolean;
  locale: 'zh-TW' | 'en';
}) {
  const copy = getOkinawaCopy(locale);
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  return <div className="okinawa-under-construction">
    <div className="okinawa-construction-card">
      <span className="okinawa-construction-badge">🚧 {copy.underConstruction.badge}</span>
      <h1 className="mt-2 text-2xl font-black text-[#3d2b1f]">{copy.underConstruction.title}</h1>
      <p className="mt-1 text-sm leading-relaxed text-[#6b5844]">{copy.underConstruction.body}</p>
      <form className="mt-3" onSubmit={(event) => {
        event.preventDefault();
        if (!onUnlock(code)) {
          setError(true);
          return;
        }
        setError(false);
      }}>
        <label className="text-[11px] font-black tracking-wider text-[#8a6a45]" htmlFor="okinawa-owner-code">{copy.underConstruction.codeLabel}</label>
        <div className="mt-1 flex gap-2">
          <input
            id="okinawa-owner-code"
            value={code}
            onChange={(event) => { setCode(event.target.value); setError(false); }}
            placeholder={copy.underConstruction.placeholder}
            className="okinawa-code-input"
            autoComplete="off"
          />
          <button type="submit" className="okinawa-primary">{copy.underConstruction.submit}</button>
        </div>
      </form>
      {error && <p className="mt-1 text-xs font-bold text-[#b3402a]">{copy.underConstruction.wrong}</p>}
      <p className="mt-2 text-[10px] text-[#9b8064]">{copy.underConstruction.hint}</p>
      <p className="mt-1 text-[10px] font-semibold text-[#9b8064]">{copy.underConstruction.ownerNote}</p>
      <Link href="/" className="okinawa-chip mt-3 inline-block">{copy.backToMap}</Link>
    </div>
  </div>;
}
