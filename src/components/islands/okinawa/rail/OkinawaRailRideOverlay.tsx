'use client';

import type { ActiveLocale } from '../../../../i18n/types';
import type { OkinawaRailBroadcast } from '../../../../features/okinawa/engine/okinawaRailBroadcast';
import type { OkinawaRailRideStage } from '../../../../features/okinawa/engine/okinawaRailTimeline';
import { getOkinawaRailCopy } from './okinawaRailCopy';
import { MonorailIcon, SkipIcon } from './okinawaRailIcons';
import OkinawaRailLedBoard from './OkinawaRailLedBoard';

/**
 * 乘車演出字幕層：頂部 LED 跑馬燈＋底部站員廣播（日文原文＋中文翻譯）。
 *
 * 廣播文字與 MP3 都來自 `features/okinawa/engine/okinawaRailBroadcast.ts`；
 * 這裡只負責呈現，音檔缺失時字幕與進度條仍照常播放。
 * 「略過動畫」固定在右上角，尊重想快速切換地圖的玩家。
 */
export default function OkinawaRailRideOverlay({
  locale,
  broadcast,
  stage,
  progress,
  onSkip,
}: {
  locale: ActiveLocale;
  broadcast: OkinawaRailBroadcast;
  stage: OkinawaRailRideStage;
  progress: number;
  onSkip: () => void;
}) {
  const copy = getOkinawaRailCopy(locale);
  const boarding = stage === 'boarding';
  return <>
    <button type="button" className="okinawa-rail-skip okinawa-rail-skip-top" onClick={onSkip}>
      <SkipIcon size={14} /> {copy.skip}
    </button>
    <OkinawaRailLedBoard broadcast={broadcast} stage={stage} />
    <div className="okinawa-rail-broadcast" role="status" aria-live="polite">
      <div className="okinawa-rail-broadcast-bar" aria-hidden="true">
        <span style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <div className="okinawa-rail-broadcast-body">
        <span className="okinawa-rail-broadcast-mark"><MonorailIcon size={18} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-black tracking-[0.18em] text-[#f0c75e]">{copy.rideBadge}</p>
          <p className="font-jp mt-0.5 text-[13px] font-bold leading-snug text-white" lang="ja">
            {boarding ? copy.boardingJa : broadcast.lineJa}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-[#e9e2d4]">
            {boarding ? copy.boarding : broadcast.lineZh}
          </p>
        </div>
      </div>
    </div>
  </>;
}
