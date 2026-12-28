/**
 * ゆいレール 高架軌道的共用尺寸（純常數）。
 *
 * 月台高度、階梯級距與軌道樑高度同時被引擎（高度／碰撞）與 3D 場景共用，
 * 因此只留在這裡一份，避免月台與列車高度走位。禁止引入 three／React。
 */

/** 月台踏面高度：列車停穩後車門地板與月台齊平。 */
export const OKINAWA_RAIL_PLATFORM_Y = 2.0;

/** 雨棚立柱往月台外側偏移量：立柱落在站名牌左右兩端外側，不遮擋站名。 */
export const OKINAWA_RAIL_CANOPY_POST_INSET = 0.26;

/** 月台階梯：8 階，每階 0.25m（低於引擎 0.3m 的可跨越高度差）。 */
export const OKINAWA_RAIL_STAIR_STEPS = 8;
export const OKINAWA_RAIL_STAIR_RISE = OKINAWA_RAIL_PLATFORM_Y / OKINAWA_RAIL_STAIR_STEPS;
export const OKINAWA_RAIL_STAIR_DEPTH = 0.45;
export const OKINAWA_RAIL_STAIR_RUN = OKINAWA_RAIL_STAIR_STEPS * OKINAWA_RAIL_STAIR_DEPTH;

/** 行駛中的軌道樑高度（跨過街景與屋頂），進站前平滑降到月台高度。 */
export const OKINAWA_RAIL_BEAM_TRANSIT_Y = 4.3;
export const OKINAWA_RAIL_BEAM_STOP_Y = OKINAWA_RAIL_PLATFORM_Y;
/** 月台前後維持低位的長度（公尺）與升降緩衝長度（公尺）。 */
export const OKINAWA_RAIL_BEAM_FLAT_M = 3.2;
export const OKINAWA_RAIL_BEAM_BLEND_M = 4.2;
/** 列車車身底盤離軌道樑頂的高度（讓車輪／裙板看起來貼在樑上）。 */
export const OKINAWA_RAIL_TRAIN_LIFT = 0.06;

/** 月台基座底緣沉入地面的深度。 */
export const OKINAWA_RAIL_STATION_BASE_SINK = 0.08;
/** 月台踏面板厚度；頂面固定在 `OKINAWA_RAIL_PLATFORM_Y`。 */
export const OKINAWA_RAIL_STATION_SLAB_THICKNESS = 0.2;
/** 基座頂面與踏面板底面之間的淨空，避免兩塊量體共面閃爍。 */
export const OKINAWA_RAIL_STATION_BASE_GAP = 0.04;
export const OKINAWA_RAIL_STATION_SLAB_BOTTOM_Y = OKINAWA_RAIL_PLATFORM_Y - OKINAWA_RAIL_STATION_SLAB_THICKNESS;
export const OKINAWA_RAIL_STATION_BASE_TOP_Y = OKINAWA_RAIL_STATION_SLAB_BOTTOM_Y - OKINAWA_RAIL_STATION_BASE_GAP;

/** 軌道樑斷面（寬 × 厚）。 */
export const OKINAWA_RAIL_BEAM_WIDTH = 0.78;
export const OKINAWA_RAIL_BEAM_THICKNESS = 0.34;
