'use client';

/**
 * 接駁巴士車內字幕層：右上角「略過動畫」＋底部中日／中英雙語到站廣播。
 *
 * 到站台詞沿用三座車站的日文廣播原文；英文模式只顯示英文翻譯，
 * 日文站名仍保留為語言學習內容。動畫與字幕共用同一條 5.5 秒時間軸。
 */
import type { ActiveLocale } from '../../../../i18n/types';
import type { OkinawaRailStation } from '../../../../data/okinawa/railStations';
import { OKINAWA_SHUTTLE_BUS_BOARDING_JA } from '../../../../data/okinawa/shuttleBus';
import type { OkinawaShuttleBusStage } from '../../../../features/okinawa/engine/okinawaShuttleBus';
import { getOkinawaShuttleBusCopy } from './okinawaShuttleBusCopy';
import { BusIcon, SkipIcon } from '../rail/okinawaRailIcons';

export default function SenagaShuttleBusOverlay({
  locale,
  station,
  stage,
  progress,
  onSkip,
}: {
  locale: ActiveLocale;
  station: OkinawaRailStation;
  stage: OkinawaShuttleBusStage;
  progress: number;
  onSkip: () => void;
}) {
  const copy = getOkinawaShuttleBusCopy(locale);
  const boarding = stage === 'boarding';
  return <>
    <button type="button" className="okinawa-rail-skip okinawa-rail-skip-top" onClick={onSkip}>
      <SkipIcon size={14} /> {copy.skip}
    </button>
    <div className="okinawa-rail-broadcast" role="status" aria-live="polite">
      <div className="okinawa-rail-broadcast-bar" aria-hidden="true">
        <span style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <div className="okinawa-rail-broadcast-body">
        <span className="okinawa-rail-broadcast-mark" style={{ background: 'rgba(47, 159, 181, 0.92)' }}>
          <BusIcon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-black tracking-[0.18em] text-[#f0c75e]">{copy.rideBadge}</p>
          <p className="font-jp mt-0.5 text-[13px] font-bold leading-snug text-white" lang="ja">
            {boarding ? OKINAWA_SHUTTLE_BUS_BOARDING_JA : station.announcementJa}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-[#e9e2d4]">
            {boarding ? copy.boarding : locale === 'en' ? station.announcementEn : station.announcementZh}
          </p>
        </div>
      </div>
    </div>
  </>;
}
