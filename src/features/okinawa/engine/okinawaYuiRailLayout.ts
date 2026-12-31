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
/** 雨棚離踏面的高度：紅瓦屋頂中心、白色天花板中心與天花板厚度。 */
export const OKINAWA_RAIL_CANOPY_ROOF_RISE = 1.94;
export const OKINAWA_RAIL_CANOPY_SOFFIT_RISE = 1.85;
export const OKINAWA_RAIL_CANOPY_SOFFIT_THICKNESS = 0.05;
/** 白色天花板的底面：列車車頂與乘客頭頂都必須留在這條線以下。 */
export const OKINAWA_RAIL_CANOPY_UNDERSIDE_Y =
  OKINAWA_RAIL_PLATFORM_Y + OKINAWA_RAIL_CANOPY_SOFFIT_RISE - OKINAWA_RAIL_CANOPY_SOFFIT_THICKNESS / 2;

/** 月台階梯：8 階，每階 0.25m（低於引擎 0.3m 的可跨越高度差）。 */
export const OKINAWA_RAIL_STAIR_STEPS = 8;
export const OKINAWA_RAIL_STAIR_RISE = OKINAWA_RAIL_PLATFORM_Y / OKINAWA_RAIL_STAIR_STEPS;
export const OKINAWA_RAIL_STAIR_DEPTH = 0.45;
export const OKINAWA_RAIL_STAIR_RUN = OKINAWA_RAIL_STAIR_STEPS * OKINAWA_RAIL_STAIR_DEPTH;

/**
 * 行駛中的軌道樑高度（跨過街景與店頂，但低於天際線）。
 *
 * 兩個相鄰車站之間以一段平滑的駝峰連接：月台前後 1.8m 保持與踏面同高（列車正在
 * 月台旁上下客），再以 smoothstep 上升到巡航高度；巡航高度若在兩站之間放不下，
 * 就由兩端的緩坡在跨距中點自然交會，因此永遠是連續的圓滑山脊，不會出現折角駝峰。
 */
export const OKINAWA_RAIL_BEAM_TRANSIT_Y = 3.6;
export const OKINAWA_RAIL_BEAM_STOP_Y = OKINAWA_RAIL_PLATFORM_Y;
/** 月台前後維持與踏面同高的長度（公尺）；車頭車尾最多只離樑 5cm，看起來仍貼在樑上。 */
export const OKINAWA_RAIL_BEAM_FLAT_M = 1.8;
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

/**
 * 終點站緩衝止衝擋：橫跨樑頂的紅白擋塊。
 * 深度只用來往軌道內側退縮，擋塊不會伸出路線終點而侵入月台外側的民宅。
 */
export const OKINAWA_RAIL_BUFFER_STOP_WIDTH = OKINAWA_RAIL_BEAM_WIDTH + 0.06;
export const OKINAWA_RAIL_BUFFER_STOP_HEIGHT = 0.34;
export const OKINAWA_RAIL_BUFFER_STOP_DEPTH = 0.2;
