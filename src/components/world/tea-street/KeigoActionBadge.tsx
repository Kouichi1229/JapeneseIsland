'use client';

import { KEIGO_UI } from '../../../data/keigo/ui';
import type { KeigoActionCue as KeigoActionCueData } from '../../../data/keigo';

/**
 * 實境小動作演出徽章：端菓子、接茶碗、蓋印貼公告時在浮層頂部亮一次，
 * 配合店員的點頭／鞠躬，讓「說對話」變成看得到的動作。
 */
export default function KeigoActionBadge({
  cue,
  english,
}: {
  cue: KeigoActionCueData;
  english: boolean;
}) {
  return <div className="keigo-action-badge" role="status">
    <span className="keigo-action-emoji" aria-hidden="true">{cue.emoji}</span>
    <span className="keigo-action-text">
      <span className="keigo-action-eyebrow">{english ? 'On stage' : KEIGO_UI.actionEyebrow}</span>
      <span className="keigo-action-label">{english ? cue.labelEn : cue.labelZh}</span>
    </span>
  </div>;
}
