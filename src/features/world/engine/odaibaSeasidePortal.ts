/**
 * 御台場海濱公園入口（東京・台場）的純幾何與觸發判定。
 *
 * 自由女神像旁的海濱步道起點由三件東西組成：
 * 1. 木質雙柱拱門（柱腳貼在木棧道甲板上，橫樑咬住兩根柱子）。
 * 2. 拱門上的指示牌「お台場海浜公園｜御台場公園入口」（純觀光導覽標示）。
 * 3. 甲板面上的發光互動光圈：站在圈內即切換進入御台場海濱公園實境沙盒。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { ODAIBA_SEASIDE_PARK as PARK } from '../../../data/world/odaibaLayout';
import { geo, mat, mergeParts, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 10);

/** 和紙牌面厚度，以及文字貼圖層相對和紙面的最小外推量（≥0.02 才不會 Z-Fighting）。 */
const PAPER_THICKNESS = 0.012;
const FACE_GAP = 0.02;

/** 拱門框架：柱腳、橫樑與牌面的唯一座標來源。 */
export function odaibaSeasidePortalFrame(baseY: number) {
  const postTop = baseY + PARK.postHeight;
  const lintelHeight = PARK.postSize * 1.4;
  return {
    baseY,
    postTop,
    /** 橫樑中心：柱頂上方半根樑高，橫樑與柱頂實體重疊。 */
    lintelY: postTop + lintelHeight / 2 - 0.02,
    lintelHeight,
    boardCenterY: postTop + lintelHeight + PARK.boardHeight / 2 - 0.02,
    boardBottomY: postTop + lintelHeight - 0.02,
    /**
     * 和紙牌面中心：往牌框內咬 2mm，兩者不會共面；
     * 文字貼圖平面則再往外 0.02，任何角度都不會鋸齒閃爍。
     */
    faceZ: PARK.boardThickness / 2 + PAPER_THICKNESS / 2 - 0.002,
    textZ: PARK.boardThickness / 2 + PAPER_THICKNESS / 2 - 0.002 + PAPER_THICKNESS / 2 + FACE_GAP,
    /** 地面光圈中心。 */
    ringY: baseY + 0.012,
    /** 兩根木柱的世界座標（供碰撞與測試使用）。 */
    posts: [-1, 1].map((side) => ({
      x: PARK.x + Math.cos(PARK.yaw) * (side * PARK.postSpan) / 2,
      z: PARK.z - Math.sin(PARK.yaw) * (side * PARK.postSpan) / 2,
    })),
  };
}

/** 兩根木柱、橫樑與拱門指示牌（不含貼圖與光圈，貼圖由元件疊上）。 */
export function odaibaSeasidePortalParts({ baseY }: { baseY: number }): PartGroup[] {
  const frame = odaibaSeasidePortalFrame(baseY);
  const yaw = PARK.yaw;
  return mergeParts(
    // 木柱：下端貼齊甲板面，柱頂頂住橫樑。
    part(UNIT_CYLINDER, mat(PARK.colors.wood, { roughness: 0.92, flatShading: true }), [-1, 1].map((side) => ({
      position: [
        PARK.x + Math.cos(yaw) * (side * PARK.postSpan) / 2,
        baseY + PARK.postHeight / 2,
        PARK.z - Math.sin(yaw) * (side * PARK.postSpan) / 2,
      ] as PartVec3,
      rotation: [0, yaw, 0] as PartVec3,
      scale: [PARK.postSize, PARK.postHeight, PARK.postSize] as PartVec3,
    })), { castShadow: true }),
    // 橫樑：跨在兩根柱子之上，長度比柱距多 0.24（兩端各外伸 0.12）。
    part(UNIT_BOX, mat(PARK.colors.woodDark, { roughness: 0.92, flatShading: true }), {
      position: [PARK.x, frame.lintelY, PARK.z] as PartVec3,
      rotation: [0, yaw, 0] as PartVec3,
      scale: [PARK.postSpan + 0.24, frame.lintelHeight, PARK.postSize * 1.1] as PartVec3,
    }, { castShadow: true }),
    // 柱頭斜撐：把橫樑與柱子綁在一起，拱門不會只剩兩根孤柱。
    part(UNIT_BOX, mat(PARK.colors.woodDark, { roughness: 0.92 }), [-1, 1].map((side) => ({
      position: [
        PARK.x + Math.cos(yaw) * (side * (PARK.postSpan / 2 - 0.16)),
        frame.postTop - 0.16,
        PARK.z - Math.sin(yaw) * (side * (PARK.postSpan / 2 - 0.16)),
      ] as PartVec3,
      rotation: [0, yaw, side < 0 ? -Math.PI / 4 : Math.PI / 4] as PartVec3,
      scale: [0.06, 0.42, 0.06] as PartVec3,
    }))),
    // 指示牌牌框（掛在橫樑上，底緣與橫樑頂面重疊 0.02）。
    part(UNIT_BOX, mat(PARK.colors.board, { roughness: 0.9, flatShading: true }), {
      position: [PARK.x, frame.boardCenterY, PARK.z] as PartVec3,
      rotation: [0, yaw, 0] as PartVec3,
      scale: [PARK.boardWidth, PARK.boardHeight, PARK.boardThickness] as PartVec3,
    }, { castShadow: true }),
    // 和紙牌面：文字貼圖再疊在這一層上。
    part(UNIT_BOX, mat(PARK.colors.paper, { roughness: 0.88 }), {
      position: [
        PARK.x + Math.sin(yaw) * frame.faceZ,
        frame.boardCenterY,
        PARK.z + Math.cos(yaw) * frame.faceZ,
      ] as PartVec3,
      rotation: [0, yaw, 0] as PartVec3,
      scale: [PARK.boardWidth * 0.9, PARK.boardHeight * 0.84, PAPER_THICKNESS] as PartVec3,
    }),
    // 柱腳的石砌底座：把拱門牢牢壓在甲板上（不是插進木板縫裡）。
    part(UNIT_BOX, mat('#CFC9BA', { roughness: 0.96, flatShading: true }), [-1, 1].map((side) => ({
      position: [
        PARK.x + Math.cos(yaw) * (side * PARK.postSpan) / 2,
        baseY + 0.02,
        PARK.z - Math.sin(yaw) * (side * PARK.postSpan) / 2,
      ] as PartVec3,
      rotation: [0, yaw, 0] as PartVec3,
      scale: [PARK.postSize * 3, 0.04, PARK.postSize * 3] as PartVec3,
    }))),
  );
}

/** 牌面（指示牌文字）在世界座標中的位置與朝向。 */
export function odaibaSeasidePortalBoardPose(baseY: number): PartPose {
  const frame = odaibaSeasidePortalFrame(baseY);
  return {
    position: [
      PARK.x + Math.sin(PARK.yaw) * frame.textZ,
      frame.boardCenterY,
      PARK.z + Math.cos(PARK.yaw) * frame.textZ,
    ] as PartVec3,
    rotation: [0, PARK.yaw, 0] as PartVec3,
  };
}

/**
 * 入口觸發判定：玩家是否站進發光光圈（純數學，不依賴場景）。
 * `IslandWalkScene` 走進圈內就切換到御台場海濱公園實境沙盒。
 */
export function odaibaSeasidePortalTrigger(x: number, z: number): boolean {
  return Math.hypot(x - PARK.x, z - PARK.z) <= PARK.triggerRadius;
}

/** 觸發光圈的地面姿態（貼在甲板上，不與木板共面閃爍）。 */
export function odaibaSeasidePortalRing(baseY: number): PartPose {
  const frame = odaibaSeasidePortalFrame(baseY);
  return {
    position: [PARK.x, frame.ringY, PARK.z] as PartVec3,
    rotation: [-Math.PI / 2, 0, 0] as PartVec3,
  };
}
