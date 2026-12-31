/**
 * 玩家 Q 版主角在冬夜合掌村走動的設定（純資料）。
 *
 * 走動速度、碰撞半徑、抵達判定與過肩跟隨鏡頭的高度集中在這裡，
 * 走面計算（`features/shirakawa/engine/`）、3D 角色與守門測試共用同一份數值。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */

export const SHIRAKAWA_PLAYER = {
  /** 肩寬碰撞半徑（公尺）：比成人 NPC 略窄，鑽得過三小屋的 2m 棟距。 */
  radius: 0.3,
  /** 腳底接觸陰影半徑。 */
  shadowRadius: 0.34,
  /** 鍵盤與虛擬搖桿的行走速度（公尺／秒）。 */
  walkSpeed: 3.1,
  /** 點擊雪地自動走位的速度（公尺／秒）。 */
  autoWalkSpeed: 3.9,
  /** 抵達判定半徑：進到這個距離就停下。 */
  arriveRadius: 0.24,
  /** 單幀位移上限：分頁切回來不會一瞬間穿過建築。 */
  maxStep: 0.2,
  /** 出生點離分區邊界的淨距（公尺）。 */
  edgeMargin: 1.4,
} as const;

/** 過肩／第三人稱跟隨鏡頭：目標高度、距離、俯仰範圍與平滑係數。 */
export const SHIRAKAWA_FOLLOW_CAMERA = {
  /** 鏡頭看向的高度（約胸口）。 */
  targetHeight: 1.05,
  /** 鏡頭離角色的水平距離。 */
  distance: 4.6,
  /** 鏡頭高度（角色腳底往上）。 */
  lift: 2.15,
  /** 滑鼠／雙指拖曳可調整的距離與俯仰範圍。 */
  minDistance: 1.5,
  maxDistance: 8.2,
  minPolarAngle: 0.42,
  maxPolarAngle: 1.36,
  /** 每秒跟隨平滑係數。 */
  smoothing: 7.2,
} as const;

/** 和田家室內：走動夾制與固定安全機位的注視混合比例。 */
export const SHIRAKAWA_INTERIOR_WALK = {
  /** 玩家碰撞半徑（室內走道窄，比戶外再收一點）。 */
  radius: 0.26,
  /** 撞到圍爐裏邊框或坐墊時的推出距離。 */
  seatPadding: 0.06,
  /** 鏡頭看向玩家頭頂的混合比例（0＝全看圍爐裏，1＝完全跟著玩家）。 */
  lookBlend: 0.6,
} as const;
