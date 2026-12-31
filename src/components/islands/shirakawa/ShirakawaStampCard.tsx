'use client';

import { useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import {
  SHIRAKAWA_GOLD_STAMP,
  SHIRAKAWA_STAMPS,
  SHIRAKAWA_STAMP_TOTAL,
} from '../../../data/shirakawa/stamps';
import { fillShirakawaTemplate } from '../../../features/shirakawa/engine/shirakawaKasetsuCopy';

/**
 * 點燈印章卡：主畫面左上角的進度膠囊，點擊展開六枚和風印章的收集狀態。
 *
 * 印章只是這趟雪夜旅程的收集進度，寫入的是當趟狀態，不新增任何存檔 key；
 * 金色合掌達人印章在村長九題全數通過後才會出現在卡片下緣。
 */
export default function ShirakawaStampCard({
  copy,
  english,
  earned,
  goldEarned,
}: {
  copy: ShirakawaCopy;
  english: boolean;
  /** 已蓋章的站號。 */
  earned: readonly number[];
  goldEarned: boolean;
}) {
  const [open, setOpen] = useState(false);
  const count = earned.length;
  const label = fillShirakawaTemplate(copy.stampCardProgress, {
    current: count,
    total: SHIRAKAWA_STAMP_TOTAL,
  });

  return <div className={`shirakawa-stamp-card${open ? ' is-open' : ''}`}>
    <button
      type="button"
      className="shirakawa-stamp-toggle"
      aria-expanded={open}
      onClick={() => setOpen((current) => !current)}
    >
      <span aria-hidden="true">❄️</span> {label}
    </button>

    {open && <div className="shirakawa-stamp-panel">
      <p className="shirakawa-stamp-title">
        <GameIcon name="snow" size={12} /> {copy.stampCardTitle}
      </p>
      <ul className="shirakawa-stamp-grid">
        {SHIRAKAWA_STAMPS.map((stamp) => {
          const owned = earned.includes(stamp.station);
          return <li key={stamp.station} className={`shirakawa-stamp-slot${owned ? ' is-earned' : ''}`}>
            <span className="shirakawa-stamp-mark" lang="ja" aria-hidden="true">{stamp.sealJa}</span>
            <span className="shirakawa-stamp-name">
              {english ? stamp.nameEn : stamp.nameZh}
              <small>{owned ? stamp.emoji : copy.stampLocked}</small>
            </span>
          </li>;
        })}
      </ul>
      {goldEarned && <p className="shirakawa-stamp-gold">
        <span aria-hidden="true">{SHIRAKAWA_GOLD_STAMP.emoji}</span>
        {english ? SHIRAKAWA_GOLD_STAMP.nameEn : SHIRAKAWA_GOLD_STAMP.nameZh}
      </p>}
      <p className="shirakawa-stamp-hint">{copy.stampCardHint}</p>
    </div>}
  </div>;
}
