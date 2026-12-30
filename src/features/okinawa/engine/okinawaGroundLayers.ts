/**
 * 沖繩街景地面與道路的分層高度（純常數）。
 *
 * 国際通りの柏油路面、標線與人行道過去擠在 0.006～0.02 之間，
 * 和分區地表底板共面而閃爍。這裡把每一層固定拉開，3D 場景只准引用這些常數，
 * 不得再於元件內硬寫高度。本檔禁止引入 three／React／瀏覽器 API。
 */

/** 基底地面（草地／沙地）踏面。 */
export const OKINAWA_GROUND_BASE_Y = 0;
/** 分區地圖中央的米白色小廣場石板。 */
export const OKINAWA_GROUND_PLAZA_Y = 0.006;
/** 黑色柏油馬路：浮在基底地面之上 2cm。 */
export const OKINAWA_ROAD_SURFACE_Y = 0.02;
/** 雙黃線、車道邊線與斑馬線：再高出柏油 1.5cm。 */
export const OKINAWA_ROAD_MARKING_Y = 0.035;
/** 石板人行道頂面。 */
export const OKINAWA_SIDEWALK_TOP_Y = 0.04;

/** 道路標線材質的深度偏移：即使兩層被相機角度壓扁也不會互相搶深度。 */
export const OKINAWA_ROAD_POLYGON_OFFSET_FACTOR = -1;

/** 相鄰兩層之間至少保留的淨空（公尺）；低於此值就有共面閃爍風險。 */
export const OKINAWA_GROUND_LAYER_CLEARANCE = 0.01;
