/**
 * 富士電視台本社大樓的純幾何片段（東京・台場）。
 *
 * 造型拆解（全部由 `FUJI_TV` 的尺寸推導，元件不得自己寫死座標）：
 * 石砌台階廣場 → 左右兩棟對稱的銀白網格高樓（每層腰帶＋直立豎框＋玻璃帶）
 * → 三層橫向空中走廊把雙塔串起來 → 環形基座托住 Hachitama 球體展望室
 * → 球體赤道環形觀景窗帶 → 底座正面「FUJI TV／フジテレビ」門牌。
 * 由下往上每一層都與下一層實體重疊，沒有任何懸空結構。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { FUJI_TV as TV } from '../../../data/world/odaibaLayout';
import { geo, mat, mergeParts, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 16);
const UNIT_SPHERE = geo.sphere(1, 18, 14);

/** 塔身與球體的底面高度（＝台階廣場頂面）。 */
export const FUJI_TV_PODIUM_TOP = TV.podium.height;
/** 球體中心（島內座標）。 */
export const FUJI_TV_SPHERE_CENTER: PartVec3 = [TV.x, TV.sphere.centerY, TV.z];

/**
 * 塔身框架：雙塔、走廊、球體與門牌的唯一座標來源。
 *
 * 雙塔左右對稱（±`tower.halfSpan`），走廊長度由兩塔內側面推導，
 * 球體托環坐在最上層走廊上、球體再套進托環，三層結構因此實體相連。
 */
export function fujiTvFrame() {
  const tower = TV.tower;
  const top = FUJI_TV_PODIUM_TOP + tower.height;
  const innerFace = tower.halfSpan - tower.width / 2;
  const corridorSpan = innerFace * 2;
  const topCorridorY = TV.corridors[TV.corridors.length - 1];
  return {
    podiumTop: FUJI_TV_PODIUM_TOP,
    towerTop: top,
    totalHeight: TV.sphere.centerY + TV.sphere.radius,
    /** 左右兩塔中心 X（島內座標）。 */
    towers: [TV.x - tower.halfSpan, TV.x + tower.halfSpan] as [number, number],
    /** 空中走廊的淨跨距（兩塔內側面之間）。 */
    corridorSpan,
    corridorYs: TV.corridors,
    /** 球體托環：坐在最上層走廊上，頂面伸進球體下緣。 */
    collarBottom: topCorridorY,
    collarTop: topCorridorY + TV.sphere.collarHeight,
    sphereCenter: FUJI_TV_SPHERE_CENTER,
    /** 球體下緣：必須低於托環頂面才算實體相接。 */
    sphereBottom: TV.sphere.centerY - TV.sphere.radius,
    /** 門牌：立柱高度＝牌框下緣。 */
    sign: {
      x: TV.x + TV.sign.x,
      z: TV.z + TV.sign.z,
      postHeight: TV.sign.boardBottomY,
      boardCenterY: TV.sign.boardBottomY + TV.sign.boardHeight / 2,
    },
  };
}

/** 台階廣場：石砌基座 ＋ 正面三階，底緣全部貼地。 */
function podiumParts(): PartGroup[] {
  const podium = TV.podium;
  const steps = TV.steps;
  const stepPoses: PartPose[] = Array.from({ length: steps.count }, (_, index) => {
    const height = steps.height * (index + 1);
    return {
      position: [
        TV.x,
        height / 2,
        TV.z + podium.halfDepth + steps.depth * (steps.count - index) - steps.depth / 2,
      ] as PartVec3,
      scale: [steps.halfWidth * 2, height, steps.depth] as PartVec3,
    };
  });
  return [
    part(UNIT_BOX, mat(TV.colors.podium, { roughness: 0.95, flatShading: true }), {
      position: [TV.x, podium.height / 2, TV.z] as PartVec3,
      scale: [podium.halfWidth * 2, podium.height, podium.halfDepth * 2] as PartVec3,
    }, { receiveShadow: true }),
    part(UNIT_BOX, mat(TV.colors.podiumEdge, { roughness: 0.92, flatShading: true }), stepPoses, { receiveShadow: true }),
  ];
}

/**
 * 單一塔身：主體、玻璃帶、橫向腰帶與直立豎框。
 * 玻璃帶與腰帶都貼在主體表面（略外凸 0.01），不會透空。
 */
function towerParts(centerX: number, night: boolean): PartGroup[] {
  const tower = TV.tower;
  const depthFront = tower.depth / 2 + 0.012;
  const glass = mat(night ? TV.colors.glassNight : TV.colors.glass, {
    roughness: 0.32,
    metalness: 0.4,
    emissive: night ? '#FFC069' : '#20313A',
    emissiveIntensity: night ? 0.9 : 0.18,
  });
  /** 每層樓的玻璃帶（前後兩面各一條）。 */
  const bandHeight = (tower.height / TV.floors) * 0.42;
  const glassPoses: PartPose[] = [];
  for (let floor = 0; floor < TV.floors; floor += 1) {
    const y = FUJI_TV_PODIUM_TOP + (tower.height / TV.floors) * (floor + 0.5);
    for (const side of [-1, 1]) {
      glassPoses.push({
        position: [centerX, y, TV.z + side * depthFront] as PartVec3,
        scale: [tower.width * 0.78, bandHeight, 0.03] as PartVec3,
      });
      glassPoses.push({
        position: [centerX + side * (tower.width / 2 + 0.012), y, TV.z] as PartVec3,
        scale: [0.03, bandHeight, tower.depth * 0.78] as PartVec3,
      });
    }
  }
  /** 橫向腰帶：樓層分隔線（前後左右四面）。 */
  const beltPoses: PartPose[] = [];
  for (let level = 0; level <= TV.floors; level += 1) {
    const y = FUJI_TV_PODIUM_TOP + (tower.height / TV.floors) * level;
    beltPoses.push({
      position: [centerX, y, TV.z] as PartVec3,
      scale: [tower.width + 0.05, 0.07, tower.depth + 0.05] as PartVec3,
    });
  }
  /** 直立豎框：讓塔身讀得出「銀白網格立面」。 */
  const mullionPoses: PartPose[] = [];
  const columns = 4;
  for (let index = 0; index <= columns; index += 1) {
    const offset = -tower.width / 2 + (tower.width / columns) * index;
    for (const side of [-1, 1]) {
      mullionPoses.push({
        position: [centerX + offset, FUJI_TV_PODIUM_TOP + tower.height / 2, TV.z + side * (tower.depth / 2 + 0.02)] as PartVec3,
        scale: [0.05, tower.height, 0.04] as PartVec3,
      });
      mullionPoses.push({
        position: [centerX + side * (tower.width / 2 + 0.02), FUJI_TV_PODIUM_TOP + tower.height / 2, TV.z + offset * (tower.depth / tower.width)] as PartVec3,
        scale: [0.04, tower.height, 0.05] as PartVec3,
      });
    }
  }
  return [
    part(UNIT_BOX, mat(TV.colors.silver, { roughness: 0.44, metalness: 0.38, flatShading: true }), {
      position: [centerX, FUJI_TV_PODIUM_TOP + tower.height / 2, TV.z] as PartVec3,
      scale: [tower.width, tower.height, tower.depth] as PartVec3,
    }, { castShadow: true }),
    part(UNIT_BOX, glass, glassPoses),
    part(UNIT_BOX, mat(TV.colors.silverDark, { roughness: 0.5, metalness: 0.3 }), beltPoses),
    part(UNIT_BOX, mat(TV.colors.mullion, { roughness: 0.42, metalness: 0.45 }), mullionPoses),
  ];
}

/** 三層橫向空中走廊：樓板 ＋ 上下白框，兩端咬進塔身。 */
function corridorParts(night: boolean): PartGroup[] {
  const frame = fujiTvFrame();
  const corridor = TV.corridor;
  const slabs: PartPose[] = [];
  const rails: PartPose[] = [];
  const glass: PartPose[] = [];
  for (const y of frame.corridorYs) {
    slabs.push({
      position: [TV.x, y, TV.z] as PartVec3,
      scale: [frame.corridorSpan + 0.1, corridor.height * 0.32, corridor.depth] as PartVec3,
    });
    glass.push({
      position: [TV.x, y + corridor.height * 0.5, TV.z] as PartVec3,
      scale: [frame.corridorSpan, corridor.height * 0.62, corridor.depth * 0.86] as PartVec3,
    });
    for (const side of [-1, 1]) {
      rails.push({
        position: [TV.x, y + corridor.height * 0.34, TV.z + side * (corridor.depth / 2 + 0.01)] as PartVec3,
        scale: [frame.corridorSpan + 0.1, corridor.height * 0.16, 0.04] as PartVec3,
      });
    }
  }
  return [
    part(UNIT_BOX, mat(TV.colors.silver, { roughness: 0.46, metalness: 0.34 }), slabs),
    part(UNIT_BOX, mat(TV.colors.silverDark, { roughness: 0.44, metalness: 0.36 }), rails),
    part(UNIT_BOX, mat(night ? TV.colors.glassNight : TV.colors.glass, {
      roughness: 0.3,
      metalness: 0.4,
      emissive: night ? '#FFC069' : '#20313A',
      emissiveIntensity: night ? 0.8 : 0.16,
    }), glass),
  ];
}

/** Hachitama 球體展望室：托環基座 ＋ 銀灰球體 ＋ 赤道環形觀景窗帶。 */
function sphereParts(night: boolean): PartGroup[] {
  const frame = fujiTvFrame();
  const sphere = TV.sphere;
  return [
    // 托環：坐在最上層空中走廊上，頂面伸進球體下緣（實體相接）。
    part(UNIT_CYLINDER, mat(TV.colors.sphereEdge, { roughness: 0.4, metalness: 0.5, flatShading: true }), {
      position: [TV.x, (frame.collarBottom + frame.collarTop) / 2, TV.z] as PartVec3,
      scale: [sphere.collarRadius, frame.collarTop - frame.collarBottom, sphere.collarRadius] as PartVec3,
    }, { castShadow: true }),
    part(UNIT_SPHERE, mat(TV.colors.sphere, {
      roughness: 0.26,
      metalness: 0.72,
      emissive: night ? '#3F7F9C' : '#506474',
      emissiveIntensity: night ? 0.8 : 0.14,
    }), {
      position: FUJI_TV_SPHERE_CENTER,
      scale: sphere.radius,
    }, { castShadow: true }),
    // 赤道環形觀景窗帶：深色玻璃腰帶 ＋ 上下兩道金屬壓條。
    part(UNIT_CYLINDER, mat(TV.colors.glass, { roughness: 0.2, metalness: 0.45 }), {
      position: FUJI_TV_SPHERE_CENTER,
      scale: [sphere.bandRadius, sphere.bandHeight, sphere.bandRadius] as PartVec3,
    }),
    part(geo.torus(sphere.ringTube, sphere.ringTube * 0.55, 6, 28), mat(TV.colors.sphereEdge, { roughness: 0.24, metalness: 0.8 }), [
      { position: [TV.x, TV.sphere.centerY + sphere.bandHeight / 2, TV.z] as PartVec3, rotation: [Math.PI / 2, 0, 0] as PartVec3 },
      { position: [TV.x, TV.sphere.centerY - sphere.bandHeight / 2, TV.z] as PartVec3, rotation: [Math.PI / 2, 0, 0] as PartVec3 },
    ]),
    // 球體正面的小型航空警示燈。
    part(geo.sphere(0.07, 8, 6), mat('#FF5748', { emissive: '#FF2D22', emissiveIntensity: night ? 2.4 : 0.7 }), {
      position: [TV.x, TV.sphere.centerY, TV.z + sphere.bandRadius] as PartVec3,
    }),
  ];
}

/** 底座正面的「FUJI TV／フジテレビ」門牌：雙柱 ＋ 牌框 ＋ 和紙牌面。 */
function signParts(): PartGroup[] {
  const frame = fujiTvFrame();
  const sign = TV.sign;
  const posts = [-1, 1].map((side) => ({
    position: [frame.sign.x + (side * sign.postSpan) / 2, frame.sign.postHeight / 2, frame.sign.z] as PartVec3,
    scale: [sign.postSize, frame.sign.postHeight, sign.postSize] as PartVec3,
  }));
  return [
    part(UNIT_CYLINDER, mat(TV.colors.frame, { roughness: 0.55, metalness: 0.35 }), posts, { castShadow: true }),
    part(UNIT_BOX, mat(TV.colors.frame, { roughness: 0.5, metalness: 0.3 }), {
      position: [frame.sign.x, frame.sign.boardCenterY, frame.sign.z] as PartVec3,
      scale: [sign.boardWidth, sign.boardHeight, sign.boardThickness] as PartVec3,
    }, { castShadow: true }),
    part(UNIT_BOX, mat('#FAF5EB', { roughness: 0.86 }), {
      position: [frame.sign.x, frame.sign.boardCenterY, frame.sign.z + sign.boardThickness / 2 + 0.004] as PartVec3,
      scale: [sign.boardWidth * 0.9, sign.boardHeight * 0.82, 0.012] as PartVec3,
    }),
  ];
}

/** 富士電視台本社大樓的完整片段（台階廣場＋雙塔＋空中走廊＋球體＋門牌）。 */
export function fujiTvParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  const frame = fujiTvFrame();
  return mergeParts(
    podiumParts(),
    ...frame.towers.map((centerX) => towerParts(centerX, night)),
    corridorParts(night),
    sphereParts(night),
    signParts(),
  );
}

/** 門牌牌面貼圖的世界座標（`FujiTvBoard` 與測試共用）。 */
export function fujiTvBoardPose(): PartPose {
  const frame = fujiTvFrame();
  return {
    position: [frame.sign.x, frame.sign.boardCenterY, frame.sign.z + TV.sign.boardThickness / 2 + 0.012] as PartVec3,
    rotation: [0, 0, 0] as PartVec3,
  };
}
