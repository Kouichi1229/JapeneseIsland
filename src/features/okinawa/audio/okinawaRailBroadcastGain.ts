/**
 * ゆいレール 站員廣播的增益補償（純計算，無瀏覽器 API）。
 *
 * 帶通濾波（bandpass）會吃掉不少響度，因此播放器在 GainNode 補回
 * `OKINAWA_RAIL_BROADCAST_GAIN` 倍，再串接 DynamicsCompressorNode 防止破音。
 * 全站靜音或主音量為 0 時必須歸零，避免「靜音仍聽得到廣播」。
 */
export const OKINAWA_RAIL_BROADCAST_GAIN = 2.8;

export interface OkinawaRailBroadcastGainInput {
  /** 全站主音量倍率（0～1）。 */
  volume?: number;
  /** 全站音效開關；false 代表靜音。 */
  enabled?: boolean;
}

export function okinawaRailBroadcastGain(input: OkinawaRailBroadcastGainInput = {}): number {
  const { enabled = true, volume = 1 } = input;
  if (!enabled) return 0;
  const safeVolume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;
  if (safeVolume <= 0) return 0;
  return OKINAWA_RAIL_BROADCAST_GAIN * safeVolume;
}
