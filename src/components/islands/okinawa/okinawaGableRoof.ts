/**
 * 沖繩紅瓦「切妻造」兩坡屋頂的純幾何。
 *
 * 屋脊在中央最高，前後兩片斜板往兩側屋簷斜降（Λ 形）；共用紅瓦屋宅與
 * 海關航廈都由此取得斜板座標與傾角，避免兩處各自寫死旋轉正負號而做出 V 形。
 */

export type GableRoofPanel = {
  /** 斜板中心座標（屋頂群組座標）。 */
  position: [number, number, number];
  /** 繞 X 軸傾角：內緣抬向屋脊，外緣落在屋簷。 */
  rotationX: number;
};

export type GableRoof = {
  /** 依序為 -Z 斜面與 +Z 斜面，兩片內緣在屋脊相接。 */
  panels: [GableRoofPanel, GableRoofPanel];
  /** 屋脊（斜板內緣頂面）高度。 */
  ridgeY: number;
  /** 屋簷外緣底面高度。 */
  eaveY: number;
  /** 屋脊到屋簷的水平距離。 */
  halfSpan: number;
  /** 斜板中心高度。 */
  panelCenterY: number;
  /** 屋脊處的斜板底面高度。 */
  soffitAtRidgeY: number;
  tilt: number;
};

export function gableRoof({
  halfDepth,
  thickness,
  tilt,
  ridgeY,
}: {
  /** 斜板沿斜面深度的一半。 */
  halfDepth: number;
  thickness: number;
  tilt: number;
  ridgeY: number;
}): GableRoof {
  const halfSpan = halfDepth * Math.cos(tilt);
  const rise = halfDepth * Math.sin(tilt);
  const halfThickness = (thickness / 2) * Math.cos(tilt);
  const panelCenterY = ridgeY - rise - halfThickness;
  const panel = (side: -1 | 1): GableRoofPanel => ({
    position: [0, panelCenterY, side * halfSpan],
    rotationX: side * tilt,
  });
  return {
    panels: [panel(-1), panel(1)],
    ridgeY,
    eaveY: panelCenterY - rise - halfThickness,
    halfSpan,
    panelCenterY,
    soffitAtRidgeY: ridgeY - thickness * Math.cos(tilt),
    tilt,
  };
}

/**
 * 斜板底面在指定 z 的高度。牆面與屋簷的淨空由此確認，
 * 牆角不會穿出斜屋面。
 */
export function gableRoofSoffitY(roof: GableRoof, z: number): number {
  return roof.soffitAtRidgeY - Math.abs(z) * Math.tan(roof.tilt);
}

/** 共用紅瓦屋宅（`OkinawaHouse`）的屋頂設定：屋簷需壓在白牆（頂高 1.36）之上。 */
export const OKINAWA_HOUSE_ROOF = gableRoof({
  halfDepth: 0.55,
  thickness: 0.14,
  tilt: 0.5,
  ridgeY: 1.96,
});

/** 海關航廈藍屋頂設定：屋簷需壓在航廈白牆（頂高 0.98）之上。 */
export const OKINAWA_AIRPORT_ROOF = gableRoof({
  halfDepth: 0.45,
  thickness: 0.1,
  tilt: 0.42,
  ridgeY: 1.32,
});

/** 屋脊壓條中心與頂面高度；屋頂石獅子坐在壓條上。 */
export const OKINAWA_HOUSE_RIDGE_CAP_HEIGHT = 0.1;
export const OKINAWA_HOUSE_RIDGE_CAP_Y = OKINAWA_HOUSE_ROOF.ridgeY + OKINAWA_HOUSE_RIDGE_CAP_HEIGHT / 2;
export const OKINAWA_HOUSE_RIDGE_TOP_Y = OKINAWA_HOUSE_RIDGE_CAP_Y + OKINAWA_HOUSE_RIDGE_CAP_HEIGHT / 2;

export const OKINAWA_AIRPORT_RIDGE_CAP_HEIGHT = 0.1;
export const OKINAWA_AIRPORT_RIDGE_CAP_Y = OKINAWA_AIRPORT_ROOF.ridgeY + OKINAWA_AIRPORT_RIDGE_CAP_HEIGHT / 2;

export type GableRoofPanelAcrossX = {
  /** 斜板中心座標（屋頂群組座標）。 */
  position: [number, number, number];
  /** 繞 Z 軸傾角：內緣抬向屋脊，外緣落在屋簷。 */
  rotationZ: number;
};

export type GableRoofAcrossX = {
  /** 依序為 -X 斜面與 +X 斜面，兩片內緣在屋脊相接。 */
  panels: [GableRoofPanelAcrossX, GableRoofPanelAcrossX];
  ridgeY: number;
  eaveY: number;
  halfSpan: number;
  panelCenterY: number;
  tilt: number;
};

/** 屋脊沿 Z 軸、斜面往 ±X 斜降的切妻屋頂（例如やちむん工坊）。 */
export function gableRoofAcrossX({
  halfWidth,
  thickness,
  tilt,
  ridgeY,
}: {
  /** 斜板沿斜面寬度的一半。 */
  halfWidth: number;
  thickness: number;
  tilt: number;
  ridgeY: number;
}): GableRoofAcrossX {
  const halfSpan = halfWidth * Math.cos(tilt);
  const rise = halfWidth * Math.sin(tilt);
  const halfThickness = (thickness / 2) * Math.cos(tilt);
  const panelCenterY = ridgeY - rise - halfThickness;
  const panel = (side: -1 | 1): GableRoofPanelAcrossX => ({
    position: [side * halfSpan, panelCenterY, 0],
    rotationZ: -side * tilt,
  });
  return {
    panels: [panel(-1), panel(1)],
    ridgeY,
    eaveY: panelCenterY - rise - halfThickness,
    halfSpan,
    panelCenterY,
    tilt,
  };
}
