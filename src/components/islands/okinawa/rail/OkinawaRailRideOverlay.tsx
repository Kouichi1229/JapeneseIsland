'use client';

/** 演出字幕只需站名與車內／車內接駁廣播，不綁定實際車站資料。 */
export interface OkinawaRideDestinationCopy {
  nameJa: string;
  nameZh: string;
  announcementJa: string;
  announcementZh: string;
}
import type { ActiveLocale } from '../../../../i18n/types';
import type { OkinawaRailRidePhase } from '../../../../features/okinawa/engine/okinawaYuiRailRide';
import { getOkinawaRailCopy } from './okinawaRailCopy';
import { MonorailIcon, SkipIcon } from './okinawaRailIcons';

/**
 * 車內廣播條：行駛演出期間固定在畫面下方，
 * 顯示日文廣播原文＋中文翻譯、行進進度與「略過演出」小按鈕。
 */
export default function OkinawaRailRideOverlay({
  locale,
  destination,
  phase,
  progress,
  onSkip,
}: {
  locale: ActiveLocale;
  destination: OkinawaRideDestinationCopy;
  phase: OkinawaRailRidePhase;
  progress: number;
  onSkip: () => void;
}) {
  const copy = getOkinawaRailCopy(locale);
  const arriving = phase === 'arrived';
  return <div className="okinawa-rail-broadcast" role="status" aria-live="polite">
    <div className="okinawa-rail-broadcast-bar" aria-hidden="true">
      <span style={{ width: `${Math.round(progress * 100)}%` }} />
    </div>
    <div className="okinawa-rail-broadcast-body">
      <span className="okinawa-rail-broadcast-mark"><MonorailIcon size={18} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-black tracking-[0.18em] text-[#f0c75e]">{copy.rideBadge}</p>
        <p className="font-jp mt-0.5 text-[13px] font-bold leading-snug text-white" lang="ja">
          {arriving ? copy.arrived(destination.nameJa) : destination.announcementJa}
        </p>
        <p className="mt-0.5 text-[11px] leading-snug text-[#e9e2d4]">
          {arriving ? destination.nameZh : destination.announcementZh}
        </p>
      </div>
      <button type="button" className="okinawa-rail-skip" onClick={onSkip}>
        <SkipIcon size={13} /> {copy.skip}
      </button>
    </div>
  </div>;
}
