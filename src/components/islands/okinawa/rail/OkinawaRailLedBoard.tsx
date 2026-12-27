'use client';

import type { OkinawaRailBroadcast } from '../../../../features/okinawa/engine/okinawaRailBroadcast';
import type { OkinawaRailRideStage } from '../../../../features/okinawa/engine/okinawaRailTimeline';

/**
 * 車門上方的日式 LED 跑馬燈：黑底點陣面板，橘色日文站名＋綠色英文。
 * 只呈現引擎提供的站名資料，不自行合成語音。
 */
export default function OkinawaRailLedBoard({
  broadcast,
  stage,
}: {
  broadcast: OkinawaRailBroadcast;
  stage: OkinawaRailRideStage;
}) {
  return <div className={`okinawa-rail-led is-${stage}`} role="status" aria-live="polite">
    <span className="okinawa-rail-led-glow" aria-hidden="true" />
    <p className="okinawa-rail-led-ja font-jp" lang="ja">{broadcast.ledJa}</p>
    <p className="okinawa-rail-led-en" lang="en">{broadcast.ledEn}</p>
  </div>;
}
