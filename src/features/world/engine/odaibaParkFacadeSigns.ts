/**
 * 御台場沙盒「建築立面匾額（招牌）防遮擋」的純幾何（純數學，禁 three／React）。
 *
 * 六面匾額各有一個「沒有任何木柱、雨庇、木格柵穿過」的安裝面（山牆／陽台外緣／
 * 白牆／門楣雨庇上方／木格柵外推），文字一律日文＋英文兩行。
 * 文字自動縮字的算式也在這裡（`facadeSignTextFit`），3D 貼圖與幾何守門測試共用同一份，
 * 左右安全內邊距因此恆 ≥18%（全形日文字不會被牌框切掉右半邊）。
 */
import {
  ODAIBA_PARK_AQUA_CITY as AQUA,
  ODAIBA_PARK_BOARD_SHED as SHED,
  ODAIBA_PARK_DECKS as DECKS,
  ODAIBA_PARK_MARINE_HOUSE as HOUSE,
  ODAIBA_PARK_OFFICE as OFFICE,
  ODAIBA_PARK_SIGNS,
  ODAIBA_PARK_SURFACE,
  ODAIBA_PARK_WAITING_ROOM as ROOM,
} from '../../../data/world/odaibaParkLayout';
import { odaibaParkMallDoorFrame } from './odaibaParkMallDoor';
import { odaibaParkOfficeFrame } from './odaibaParkOfficeStair';

export type FacadeSignId =
  | 'waitingRoom'
  | 'office'
  | 'boardShed'
  | 'marineHouse'
  | 'aquaCity'
  | 'decks';

/** 匾額的安裝方式：山牆、陽台外緣、白牆、門楣雨庇上方、木格柵外推。 */
export type FacadeSignMount = 'gable' | 'balcony' | 'wall' | 'lintel' | 'standoff';

export type FacadeSignPose = {
  id: FacadeSignId;
  mount: FacadeSignMount;
  /** 匾額中心的世界座標（與 `FacadeBoard` 的 group 位置完全相同）。 */
  position: readonly [number, number, number];
  /** 牌面法線＝`(sin yaw, cos yaw)`；全場立面匾額都朝海（−Z，`yaw = π`）。 */
  yaw: number;
  width: number;
  height: number;
  thickness: number;
  /** 匾額背面所貼的安裝面 Z（越小越靠海）。 */
  mountZ: number;
  /** 文字面（最外側）Z。 */
  faceZ: number;
};

export type FacadeSignBox = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
};

/** 匾額厚度、文字面外推與「正前方必須淨空」的視野深度（公尺）。 */
export const FACADE_SIGN_THICKNESS = 0.05;
export const FACADE_SIGN_CLEAR_DEPTH = 0.45;
/** 匾額左右安全內邊距下限（施工單要求 ≥18%，文字絕不壓線切字）。 */
export const FACADE_SIGN_TEXT_PADDING = 0.18;
/**
 * 文字實際可用寬度（相對看板內框寬度）：`1 − 2 × 內邊距`。
 *
 * 玩法：字級永遠縮到 `textWidthRatio ≤ 0.64`，左右各留 18% 安全內邊距，
 * 中文／日文的全形字（1.0em）也不會被牌框吃掉右半邊。
 */
export const FACADE_SIGN_TEXT_SAFE_WIDTH = 1 - FACADE_SIGN_TEXT_PADDING * 2;
/** 文字行的字級（相對匾額高度）：第一行日文、第二行英文。 */
export const FACADE_SIGN_LINE_SIZES = { ja: 0.34, en: 0.17 } as const;
/** 文字貼圖的長寬比（`drawBoard` 固定 768 × 256）。 */
export const FACADE_SIGN_TEXTURE_ASPECT = 3;

/**
 * 字寬估算法（em）：日文／中文全形字與全形標點算 1.0em，歐文與數字 0.6em、空白 0.3em。
 *
 * 舊版一律用 0.62em 估算，遇到「海浜公園管理事務所」這種全是全形字的牌面，
 * 實際渲染寬度比估算多出六成，字尾就被牌框裁掉（「場」字右半邊被黑框切斷）。
 */
export function facadeSignTextEmWidth(text: string): number {
  let width = 0;
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    if (character === ' ') width += 0.3;
    else if (code < 0x1100) width += 0.6;
    else width += 1;
  }
  return width;
}

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
const FACE = Math.PI;

/**
 * 山牆（妻壁）正面的三角形：底邊高度、頂點高度與底邊半寬。
 *
 * 與 `odaibaParkKit.gableRoof` 同一組公式（屋頂下緣再往下咬 0.06、屋瓦比牆面寬 0.34），
 * 匾額必須完整落在這個三角形內才不會凸出屋瓦邊緣。
 */
export function odaibaParkGableFace({
  z,
  wallTopY,
  roofHeight,
  width,
  depth,
}: {
  z: number;
  wallTopY: number;
  roofHeight: number;
  width: number;
  depth: number;
}) {
  const bottomY = wallTopY - 0.06;
  return {
    z: z - (depth + 0.3) / 2,
    bottomY,
    topY: bottomY + roofHeight,
    baseHalfWidth: (width + 0.34) / 2,
  } as const;
}

/** 山牆在某個高度 `y` 的半寬（三角形斜邊線性收窄）。 */
export function gableHalfWidthAt(face: { bottomY: number; topY: number; baseHalfWidth: number }, y: number): number {
  const span = Math.max(1e-6, face.topY - face.bottomY);
  return face.baseHalfWidth * Math.max(0, 1 - (y - face.bottomY) / span);
}

function pose(
  id: FacadeSignId,
  mount: FacadeSignMount,
  mountZ: number,
  x: number,
  centerY: number,
  width: number,
  height: number,
): FacadeSignPose {
  return {
    id,
    mount,
    position: [x, centerY, mountZ - FACADE_SIGN_THICKNESS / 2],
    yaw: FACE,
    width,
    height,
    thickness: FACADE_SIGN_THICKNESS,
    mountZ,
    faceZ: mountZ - FACADE_SIGN_THICKNESS,
  };
}

/** 候船室的山牆三角形（匾額就掛在這片妻壁上）。 */
export function odaibaParkWaitingRoomGable() {
  return odaibaParkGableFace({
    z: ROOM.z,
    wallTopY: GROUND_Y + ROOM.wallHeight,
    roofHeight: ROOM.roofHeight,
    width: ROOM.width,
    depth: ROOM.depth,
  });
}

/** 艇庫的山牆三角形（敞開式店門上方）。 */
export function odaibaParkBoardShedGable() {
  return odaibaParkGableFace({
    z: SHED.z,
    wallTopY: GROUND_Y + SHED.wallHeight,
    roofHeight: SHED.roofHeight,
    width: SHED.width,
    depth: SHED.depth,
  });
}

/** DECKS 外牆木格柵的最外緣 Z（招牌必須嚴格掛在它之前）。 */
export function odaibaParkDecksGrilleFrontZ(): number {
  const frontZ = DECKS.z - DECKS.depth / 2;
  const grille = DECKS.grille;
  const outer = Math.max(
    grille.fin.offset + grille.fin.depth / 2,
    grille.plank.offset + grille.plank.depth / 2,
    grille.column.offset + grille.column.depth / 2,
  );
  return frontZ - outer;
}

/** 全場六面建築匾額的姿態（3D 幾何與守門測試共用同一份）。 */
export function odaibaParkFacadeSigns(): FacadeSignPose[] {
  const waitingGable = odaibaParkWaitingRoomGable();
  const shedGable = odaibaParkBoardShedGable();
  const office = odaibaParkOfficeFrame();
  const officeMidX = (office.balcony.posts[0].x + office.balcony.posts[1].x) / 2;
  const door = odaibaParkMallDoorFrame();
  const decksFloor = DECKS.height / DECKS.floors;
  // 招牌夾在 2F 與 3F 的水平木板帶之間：下緣離 2F 木板帶頂面 3cm，高度 0.85m。
  const decksPlankTop = GROUND_Y + decksFloor * 2 - 0.18 + 0.1;
  const decksSignHeight = 0.85;
  return [
    // ① 候船室：藍色雨庇正上方的山牆，雨庇與斜撐都在它下面。
    pose('waitingRoom', 'gable', waitingGable.z, ROOM.x,
      waitingGable.bottomY + 0.14 + 0.25, 1.9, 0.5),
    // ② 管理事務所：2F 陽台正中央外緣，剛好落在兩根落地木柱的正中間。
    pose('office', 'balcony', office.balcony.minZ, officeMidX,
      office.balcony.topY + 0.02 + 0.31, 2.6, 0.62),
    // ③ 艇庫：敞開式店門上方的山牆。
    pose('boardShed', 'gable', shedGable.z, SHED.x,
      shedGable.bottomY + 0.12 + 0.21, 1.7, 0.42),
    // ④ Marine House：木百葉帶上方的白牆（落地玻璃與百葉都在它下面）。
    pose('marineHouse', 'wall', HOUSE.z - HOUSE.depth / 2, HOUSE.x,
      (HOUSE.facade.louverTop + GROUND_Y + HOUSE.wallHeight - 0.06) / 2, 2.6, 0.4),
    // ⑤ AQUA CITY：門楣雨庇正上方唯一的整合主招牌（與 `odaibaParkMallDoorFrame` 同一份）。
    pose('aquaCity', 'lintel', door.frontZ, door.centerX, door.sign.position[1], door.sign.width, door.sign.height),
    // ⑥ DECKS：整塊外推到木格柵最前方 0.14m（含支架），Z 嚴格小於所有木料外緣。
    pose('decks', 'standoff', odaibaParkDecksGrilleFrontZ() - 0.14, DECKS.x,
      decksPlankTop + 0.03 + decksSignHeight / 2, 4.6, decksSignHeight),
  ];
}

/** 依 id 取得單一匾額的姿態。 */
export function odaibaParkFacadeSignPose(id: FacadeSignId): FacadeSignPose {
  const sign = odaibaParkFacadeSigns().find((entry) => entry.id === id);
  if (!sign) throw new Error(`沒有登記匾額 ${id}`);
  return sign;
}

/** 匾額本體的包圍盒（含 1cm 安裝咬合量）。 */
export function facadeSignBoardBox(sign: FacadeSignPose): FacadeSignBox {
  return {
    minX: sign.position[0] - sign.width / 2,
    maxX: sign.position[0] + sign.width / 2,
    minY: sign.position[1] - sign.height / 2,
    maxY: sign.position[1] + sign.height / 2,
    minZ: sign.faceZ,
    maxZ: sign.mountZ + 0.01,
  };
}

/**
 * 匾額正前方必須保持淨空的視野盒（任何物件穿進來就代表字被擋住）。
 *
 * 只量到**牌面本身**（`faceZ`）為止：匾額背面所貼的牆體、山牆與支架都在牌面之後，
 * 不算遮擋；牌面前方 `depth` 公尺內只要有任何木柱、雨庇或木格柵就是不合格。
 */
export function facadeSignViewBox(sign: FacadeSignPose, depth = FACADE_SIGN_CLEAR_DEPTH): FacadeSignBox {
  const board = facadeSignBoardBox(sign);
  return { ...board, minZ: board.minZ - depth, maxZ: board.minZ };
}

/** 兩個軸向包圍盒是否相交（共面不算相交）。 */
export function facadeBoxesOverlap(a: FacadeSignBox, b: FacadeSignBox): boolean {
  return a.minX < b.maxX && a.maxX > b.minX
    && a.minY < b.maxY && a.maxY > b.minY
    && a.minZ < b.maxZ && a.maxZ > b.minZ;
}

/** 所有擋在匾額文字面前的片段（回傳「哪一面牌、第幾個方塊」）。 */
export function facadeSignOcclusions(
  signs: readonly FacadeSignPose[],
  boxes: readonly FacadeSignBox[],
): Array<{ sign: FacadeSignId; index: number }> {
  const found: Array<{ sign: FacadeSignId; index: number }> = [];
  for (const sign of signs) {
    const view = facadeSignViewBox(sign);
    boxes.forEach((box, index) => {
      if (facadeBoxesOverlap(view, box)) found.push({ sign: sign.id, index });
    });
  }
  return found;
}

/**
 * 匾額文字的自動縮字與左右安全內邊距（與 `OdaibaParkSigns.drawBoard` 同一組算式）。
 *
 * `size` 是字級相對匾額高度的比例；字寬用 `facadeSignTextEmWidth()` 逐字估算
 * （全形字 1.0em、歐文 0.6em），字級一律縮到 `textWidthRatio ≤ 0.64`，
 * 回傳的 `paddingRatio` 因此恆 ≥0.18（施工單要求左右各 ≥18% 安全內邊距）。
 */
export function facadeSignTextFit({
  text,
  characters,
  size,
  textureAspect = FACADE_SIGN_TEXTURE_ASPECT,
}: {
  /** 牌面文字（有的話一律以逐字字寬估算為準）。 */
  text?: string;
  /** 只給字數時的退化估算（全形字 1.0em）。 */
  characters?: number;
  size: number;
  textureAspect?: number;
}) {
  const emWidth = Math.max(1, text === undefined ? (characters ?? 1) : facadeSignTextEmWidth(text));
  const fit = Math.min(1, (textureAspect * FACADE_SIGN_TEXT_SAFE_WIDTH) / (emWidth * size));
  const textWidthRatio = (emWidth * size * fit) / textureAspect;
  return { fit, textWidthRatio, paddingRatio: (1 - textWidthRatio) / 2 };
}

const LABEL_KEY: Record<FacadeSignId, keyof typeof ODAIBA_PARK_SIGNS> = {
  waitingRoom: 'waitingRoom',
  office: 'office',
  boardShed: 'boardShed',
  marineHouse: 'marineHouse',
  aquaCity: 'aquaCity',
  decks: 'decks',
};

/** 立面匾額稽核（守門測試要求空陣列）：位置、避柱、避雨庇、避格柵與文字內邊距。 */
export function odaibaParkFacadeSignAudit(): string[] {
  const problems: string[] = [];
  const signs = odaibaParkFacadeSigns();
  const byId = new Map(signs.map((sign) => [sign.id, sign]));
  if (signs.length !== 6) problems.push(`立面匾額只有 ${signs.length} 面`);
  for (const sign of signs) {
    if (Math.abs(sign.yaw - FACE) > 1e-9) problems.push(`${sign.id} 的牌面沒有正對海灣步道`);
    const board = facadeSignBoardBox(sign);
    if (board.maxZ - board.minZ > 0.2) problems.push(`${sign.id} 的匾額太厚（浮離牆面）`);
    const label = ODAIBA_PARK_SIGNS[LABEL_KEY[sign.id]];
    for (const [key, size] of [['ja', FACADE_SIGN_LINE_SIZES.ja], ['en', FACADE_SIGN_LINE_SIZES.en]] as const) {
      const text = 'en' in label ? String(label[key]) : '';
      const { paddingRatio } = facadeSignTextFit({ text, size });
      if (paddingRatio < FACADE_SIGN_TEXT_PADDING - 1e-9) {
        problems.push(`${sign.id} 的 ${key} 文字左右內邊距只有 ${(paddingRatio * 100).toFixed(1)}%`);
      }
    }
  }

  // ① 候船室：匾額完整落在山牆三角形內，而且整個在本來會切字的藍色雨庇之上。
  const waiting = byId.get('waitingRoom');
  const waitingGable = odaibaParkWaitingRoomGable();
  if (waiting) {
    const box = facadeSignBoardBox(waiting);
    if (box.minY <= waitingGable.bottomY + 0.05) problems.push('候船室匾額還压在屋簷與藍色雨庇上');
    if (gableHalfWidthAt(waitingGable, box.maxY) < waiting.width / 2 + 0.05) problems.push('候船室匾額凸出山牆三角形');
    if (Math.abs(waiting.position[0] - ROOM.x) > 1e-9) problems.push('候船室匾額沒有置中');
  }

  // ② 管理事務所：匾額量到兩根落地木柱的正中央，左右都不碰柱子。
  const officeSign = byId.get('office');
  const officeFrame = odaibaParkOfficeFrame();
  if (officeSign) {
    const posts = officeFrame.balcony.posts;
    const midX = (posts[0].x + posts[1].x) / 2;
    if (Math.abs(officeSign.position[0] - midX) > 1e-9) problems.push('事務所匾額不在兩根陽台木柱正中央');
    for (const post of posts) {
      if (Math.abs(officeSign.position[0] - post.x) < officeSign.width / 2 + officeFrame.balcony.postSize) {
        problems.push('事務所匾額壓到陽台木柱（文字會被柱子切斷）');
      }
    }
    const box = facadeSignBoardBox(officeSign);
    if (box.minY < officeFrame.balcony.topY + 0.01) problems.push('事務所匾額陷進陽台樓板');
    if (box.maxY > officeFrame.balcony.topY + OFFICE.balconyRail) problems.push('事務所匾額高過陽台扶手');
    if (officeSign.mountZ < officeFrame.balcony.minZ - 0.01) problems.push('事務所匾額沒有貼在陽台正中央外緣');
  }

  // ③ 艇庫：匾額落在山牆內，敞開式店門的淨空完全不受影響。
  const shed = byId.get('boardShed');
  const shedGable = odaibaParkBoardShedGable();
  if (shed) {
    const box = facadeSignBoardBox(shed);
    if (box.minY <= shedGable.bottomY + 0.02) problems.push('艇庫匾額壓在屋簷上');
    if (gableHalfWidthAt(shedGable, box.maxY) < shed.width / 2 + 0.05) problems.push('艇庫匾額凸出山牆三角形');
  }

  // ④ Marine House：匾額夾在木百葉帶與屋簷之間。
  const house = byId.get('marineHouse');
  if (house) {
    const box = facadeSignBoardBox(house);
    if (box.minY < GROUND_Y + HOUSE.facade.louverTop) problems.push('Marine House 匾額壓到木百葉');
    if (box.maxY > GROUND_Y + HOUSE.wallHeight - 0.06) problems.push('Marine House 匾額高過牆頂');
  }

  // ⑤ AQUA CITY：門楣雨庇正上方只有一塊整合主招牌，不擋門、不疊牌。
  const aqua = byId.get('aquaCity');
  const door = odaibaParkMallDoorFrame();
  if (aqua) {
    const box = facadeSignBoardBox(aqua);
    if (Math.abs(aqua.position[0] - door.centerX) > 1e-9) problems.push('AQUA CITY 主招牌沒有對準門心');
    if (box.minY < door.canopy.topY) problems.push('AQUA CITY 主招牌壓在門楣雨庇上');
    if (box.minX >= door.minX || box.maxX <= door.maxX) problems.push('AQUA CITY 主招牌沒有比門框寬');
    if (signs.filter((sign) => sign.id === 'aquaCity').length !== 1) problems.push('AQUA CITY 疊了第二塊牌');
    if (box.maxY > GROUND_Y + AQUA.height - 1) problems.push('AQUA CITY 主招牌高過商場天際線');
  }

  // ⑥ DECKS：牌面與整塊匾額都在木格柵最外緣之前，招牌區間內沒有木板帶穿過。
  const decks = byId.get('decks');
  if (decks) {
    const grilleFrontZ = odaibaParkDecksGrilleFrontZ();
    if (decks.faceZ >= grilleFrontZ - 0.02) problems.push('DECKS 招牌沒有推到木格柵最前方');
    if (facadeSignBoardBox(decks).maxZ >= grilleFrontZ) problems.push('DECKS 招牌還嵌在木格柵裡');
    const floorHeight = DECKS.height / DECKS.floors;
    for (let index = 1; index <= DECKS.floors; index += 1) {
      const plankY = GROUND_Y + index * floorHeight - 0.18;
      if (plankY > facadeSignBoardBox(decks).minY - 0.1 && plankY < facadeSignBoardBox(decks).maxY + 0.1) {
        problems.push(`DECKS 的水平木板帶（y=${plankY.toFixed(2)}）穿過招牌`);
      }
    }
    if (decks.position[1] + decks.height / 2 > GROUND_Y + DECKS.height) problems.push('DECKS 招牌高過屋簷');
  }
  return problems;
}
