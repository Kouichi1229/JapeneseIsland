/**
 * 接駁巴士車內廣播的增益補償（純計算，無瀏覽器 API）。
 *
 * 與ゆいレール廣播相同：帶通濾波會吃掉響度，播放器在 GainNode 補回
 * `OKINAWA_SHUTTLE_BUS_BROADCAST_GAIN` 倍，再串接 DynamicsCompressorNode 防破音。
 * 全站靜音或主音量為 0 時必須歸零，避免「靜音仍聽得到廣播」。
 */
export const OKINAWA_SHUTTLE_BUS_BROADCAST_GAIN = 2.8;

export interface OkinawaShuttleBusBroadcastGainInput {
  /** 全站主音量倍率（0～1）。 */
  volume?: number;
  /** 全站音效開關；false 代表靜音。 */
  enabled?: boolean;
}

export function okinawaShuttleBusBroadcastGain(
  input: OkinawaShuttleBusBroadcastGainInput = {},
): number {
  const { enabled = true, volume = 1 } = input;
  if (!enabled) return 0;
  const safeVolume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;
  if (safeVolume <= 0) return 0;
  return OKINAWA_SHUTTLE_BUS_BROADCAST_GAIN * safeVolume;
}
