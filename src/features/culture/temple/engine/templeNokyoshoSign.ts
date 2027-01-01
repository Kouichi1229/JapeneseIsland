/**
 * 納經所招牌的淨空稽核（純計算）。
 *
 * 「納経所」木牌掛在納經所正面門楣下方正中央。任何立在招牌同一深度帶上的
 * 垂直木柱（京都清水舞台的懸造高柱、鐘樓四根柱子、本堂柱列…）都必須退到
 * 招牌左右邊框之外，否則柱子會切過牌面、把字遮掉一半。
 * 3D 元件與守門測試共用這一組尺寸，元件內不寫座標。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TEMPLE_BELL_TOWER, TEMPLE_HONDO, TEMPLE_NOKYOSHO } from '../../../../data/culture/templeIsland';
import { KYOTO_TEMPLE_LAYOUT } from '../../../../data/culture/templeGroups';
import { TEMPLE_SIGNATURE_LAYOUT } from '../../../../data/culture/templeSignature';

/** 招牌牌面：寬 1.5m、高 0.62m，掛在正面門楣（2.16m）下方 2cm。 */
export const TEMPLE_NOKYOSHO_SIGN_BOARD = {
  width: 1.5,
  height: 0.62,
  thickness: 0.07,
  /** 正面門楣高度：招牌上緣挨著它。 */
  lintelY: 2.16,
  /** 門楣與招牌上緣的間隙。 */
  lintelGap: 0.02,
  /** 招牌離牆面的距離。 */
  wallGap: 0.02,
} as const;

/**
 * 會被拿來比對的木柱深度帶（公尺）：只檢查招牌前後 1.2m 內的柱子。
 * 站在這個帶內的柱子不管從哪個角度看都會壓在牌面上，必須完全退開。
 */
export const TEMPLE_SIGN_POST_CLEAR_ZONE = 1.2;

/** 招牌中心（世界座標）。 */
export function templeNokyoshoSignCenter() {
  const top = TEMPLE_NOKYOSHO_SIGN_BOARD.lintelY - TEMPLE_NOKYOSHO_SIGN_BOARD.lintelGap;
  return {
    x: (TEMPLE_NOKYOSHO.body.x0 + TEMPLE_NOKYOSHO.body.x1) / 2,
    y: top - TEMPLE_NOKYOSHO_SIGN_BOARD.height / 2,
    z: TEMPLE_NOKYOSHO.body.z1 + TEMPLE_NOKYOSHO_SIGN_BOARD.wallGap,
  };
}

/** 招牌牌面在 X／Y 方向佔掉的範圍（`z` 為牌面所在的牆面深度）。 */
export function templeNokyoshoSignRect() {
  const center = templeNokyoshoSignCenter();
  const halfWidth = TEMPLE_NOKYOSHO_SIGN_BOARD.width / 2;
  const halfHeight = TEMPLE_NOKYOSHO_SIGN_BOARD.height / 2;
  return {
    x0: center.x - halfWidth,
    x1: center.x + halfWidth,
    y0: center.y - halfHeight,
    y1: center.y + halfHeight,
    z: center.z,
  };
}

/** 可能遮住招牌的垂直木柱（柱心、柱半徑）。 */
export interface TempleVerticalPost {
  id: string;
  x: number;
  z: number;
  radius: number;
}

const OTTOWA = TEMPLE_SIGNATURE_LAYOUT.otowaStage;

/** 京都清水舞台的四根懸造高柱：撐起懸空舞台的巨型木柱。 */
function otowaStagePosts(): TempleVerticalPost[] {
  const radius = OTTOWA.pillarRadius;
  return [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => ({
    id: `otowa-stage-pillar-${sideX}-${sideZ}`,
    x: OTTOWA.x + sideX * OTTOWA.halfWidth,
    z: OTTOWA.z + sideZ * (OTTOWA.halfDepth - 0.16),
    radius,
  })));
}

/** 鐘樓四根粗木柱與本堂正面柱列：四座古剎共用同一組量體。 */
function towerAndHallPosts(): TempleVerticalPost[] {
  const platform = TEMPLE_BELL_TOWER.platform;
  const pillarRadius = TEMPLE_BELL_TOWER.pillarSection / 2;
  const bellPosts = [
    platform.x0 + TEMPLE_BELL_TOWER.pillarInset,
    platform.x1 - TEMPLE_BELL_TOWER.pillarInset,
  ].flatMap((x, column) => [
    platform.z0 + TEMPLE_BELL_TOWER.pillarInset,
    platform.z1 - TEMPLE_BELL_TOWER.pillarInset,
  ].map((z, row) => ({ id: `bell-tower-pillar-${column}${row}`, x, z, radius: pillarRadius })));
  const hall = KYOTO_TEMPLE_LAYOUT.hall;
  const body = TEMPLE_HONDO.body;
  const depth = body.z1 - body.z0;
  const hallPosts = Array.from({ length: hall.columnCount }, (_, index) => ({
    id: `hondo-column-${index}`,
    x: body.x0 - hall.columnSection / 2,
    z: body.z0 + 0.45 + (index * (depth - 0.9)) / (hall.columnCount - 1),
    radius: hall.columnSection / 2,
  }));
  return [...bellPosts, ...hallPosts];
}

/** 所有垂直木柱：舞台懸造柱、鐘樓柱、本堂柱列。 */
export function templeVerticalPosts(): TempleVerticalPost[] {
  return [...otowaStagePosts(), ...towerAndHallPosts()];
}

export interface TempleSignClearance {
  id: string;
  /** 柱面到牌面邊框的最短橫向淨距（公尺，正值代表退到牌面之外）。 */
  gapX: number;
  clear: boolean;
}

/**
 * 招牌淨空稽核：同一深度帶上的木柱必須全部退到牌面左右邊框之外。
 * 回傳的每一根柱子都要 `clear === true`，招牌三個字才不會被切掉。
 */
export function templeNokyoshoSignClearance(): TempleSignClearance[] {
  const rect = templeNokyoshoSignRect();
  return templeVerticalPosts()
    .filter((post) => Math.abs(post.z - rect.z) <= TEMPLE_SIGN_POST_CLEAR_ZONE)
    .map((post) => {
      const gapX = Math.max(rect.x0 - (post.x + post.radius), post.x - post.radius - rect.x1);
      return { id: post.id, gapX, clear: gapX > 0 };
    });
}
