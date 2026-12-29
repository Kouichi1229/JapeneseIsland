'use client';

/**
 * 車內乘車過場：藍色高背座椅的巴士內裝提示＋雙語字幕＋右上角略過動畫。
 * 3D 車內鏡頭由 `OkinawaStreetScene` 依同一條（對齊廣播的）時間軸擺放；
 * 這裡只負責顯示目的地、階段字幕與進度，不含中文殘留。
 */
import type { ActiveLocale } from '../../../../i18n/types';
import type { OkinawaShuttleDestination } from '../../../../data/okinawa/shuttleBus';
import type { OkinawaShuttleBusStage } from '../../../../features/okinawa/engine/okinawaShuttleBus';
import { getOkinawaShuttleBusCopy } from './okinawaShuttleBusCopy';

export default function SenagaShuttleBusOverlay({
  locale,
  destination,
  stage,
  progress,
  onSkip,
}: {
  locale: ActiveLocale;
  destination: OkinawaShuttleDestination;
  stage: OkinawaShuttleBusStage;
  progress: number;
  onSkip: () => void;
}) {
  const copy = getOkinawaShuttleBusCopy(locale);
  const line = stage === 'boarding'
    ? copy.boarding
    : stage === 'arriving' ? copy.arriving : copy.cruise;
  const destinationName = locale === 'zh-TW' ? destination.nameZh : destination.nameEn;
  return <div className="okinawa-shuttle-bus-overlay" aria-live="polite">
    <div className="okinawa-shuttle-bus-overlay-top">
      <p className="okinawa-shuttle-bus-overlay-destination">
        <span className="font-jp" lang="ja">{destination.nameJa}</span>
        <span className="opacity-80"> ・ {destinationName}</span>
      </p>
      <button type="button" className="okinawa-shuttle-bus-skip" onClick={onSkip}>
        {copy.skip}
      </button>
    </div>
    <div className="okinawa-shuttle-bus-overlay-bottom">
      <p className="okinawa-shuttle-bus-overlay-line">{line}</p>
      {locale === 'zh-TW'
        ? <p className="okinawa-shuttle-bus-overlay-announcement" lang="zh-Hant">{destination.announcementZh}</p>
        : <>
          <p className="okinawa-shuttle-bus-overlay-announcement font-jp" lang="ja">{destination.announcementJa}</p>
          <p className="okinawa-shuttle-bus-overlay-announcement" lang="en">{destination.announcementEn}</p>
        </>}
      <div className="okinawa-shuttle-bus-overlay-progress" aria-hidden="true">
        <span style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
    </div>
  </div>;
}
