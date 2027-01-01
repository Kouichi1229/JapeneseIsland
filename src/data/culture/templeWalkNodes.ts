/**
 * 古剎・除夜鐘島「沿參道自動走位」的轉角節點（純資料）。
 *
 * 五個參拜點之間不是一直線：山門與寶藏門的門柱、廣場中央的常香爐、
 * 大本堂基壇與鐘樓石階護欄都會擋住直線。這裡把石板參道上可以安全轉彎的
 * 空地節點列出來，`features/culture/temple/engine/templeWalkRoute` 會用
 * 「兩點之間是否全程走得過去」把節點連成路網，找出沿參道的最短路徑。
 *
 * 每個節點都必須站得住（`templeIslandWalkable`），而且彼此不相隔建築；
 * 守門測試會逐一驗證。本檔不得引入 React、Three.js 或瀏覽器 API。
 */

export interface TempleWalkNode {
  id: string;
  x: number;
  z: number;
}

/** 石板參道沿線與各建築前方的轉角節點（島嶼本地座標）。 */
export const TEMPLE_WALK_NODES: readonly TempleWalkNode[] = [
  // 石板參道中線：登島口 → 雷門 → 仲見世 → 寶藏門。
  { id: 'approach-west', x: 16.8, z: 5 },
  { id: 'approach-1', x: 19.6, z: 5 },
  { id: 'approach-2', x: 22.4, z: 5 },
  { id: 'approach-3', x: 25.0, z: 5 },
  { id: 'approach-4', x: 26.6, z: 5 },
  // 常香爐西側：爐體本身是實體碰撞，玩家只能從南北兩側繞過去。
  { id: 'censer-west', x: 28.0, z: 5 },
  { id: 'censer-south', x: 28.0, z: 3.6 },
  { id: 'censer-south-east', x: 29.4, z: 3.6 },
  { id: 'censer-north', x: 28.0, z: 6.6 },
  // 大本堂正面石階與鐘樓石階前方。
  { id: 'hondo-stair', x: 30.6, z: 5 },
  { id: 'bell-stair-foot', x: 29.0, z: 6.6 },
  // 大本堂南側的通道：繞過基壇到納經所前。
  { id: 'south-lane', x: 29.6, z: 0.8 },
  { id: 'nokyosho-front', x: 32.4, z: 0.9 },
] as const;
