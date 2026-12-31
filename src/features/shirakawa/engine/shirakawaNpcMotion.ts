/**
 * 白川鄉 7 位冬夜 NPC 的身體微動作曲線（純計算）。
 *
 * 待機時持續呼吸；被搭話時依 `ShirakawaNpcAction` 播放鞠躬、點頭、
 * 驚訝後退或歪頭困惑，動作結束自動回到待機呼吸。3D 元件只把回傳的
 * 數值貼到身體與頭部群組，不在 `useFrame` 裡另寫一套節奏。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { ShirakawaNpcAction, ShirakawaNpcSilhouette } from '../../../data/shirakawa/npcs';

export const SHIRAKAWA_NPC_MOTION = {
  /** 待機呼吸：3.2 秒一個循環，胸腔起伏 1.4%。 */
  breathSeconds: 3.2,
  breathScale: 0.014,
  breathLift: 0.006,
  /** 鞠躬：2 秒、前傾 15 度（0.26 弧度）。 */
  bowSeconds: 2,
  bowAngle: 0.26,
  /** 點頭：1.2 秒內點兩下，最大 0.34 弧度。 */
  nodSeconds: 1.2,
  nodAngle: 0.34,
  nodCycles: 2,
  /** 驚訝後退：1.1 秒退開 0.22 公尺。 */
  stepBackSeconds: 1.1,
  stepBackDistance: 0.22,
  /** 歪頭困惑：1.6 秒傾斜 0.3 弧度。 */
  tiltHeadSeconds: 1.6,
  tiltHeadAngle: 0.3,
} as const;

/**
 * 頸部交接點與頸部連接圓柱（骨架原始座標，公尺）。
 *
 * 頭部旋轉群組的原點必須落在頸部交接點 `pivotY`，頭部網格再相對於它往上偏移
 * `headOffsetY`；這樣點頭、歪頭、鞠躬時頭是繞著脖子轉，底端永遠鎖在衣領上。
 * 圓柱則是雙保險：頂端深嵌進頭殼 `headEmbed`，底端插進衣領 `collarEmbed`，
 * 任何旋轉角度下頭與脖子都不會分離。
 */
export const SHIRAKAWA_NPC_NECK = {
  /** 成人／長者骨架：頭心 1.5m、頸部樞紐 1.4m、頭殼半徑 0.155m。 */
  adult: { pivotY: 1.4, headOffsetY: 0.1, headRadius: 0.155, radius: 0.062 },
  /** Q 版朋友：頭心 1.1316m、頸部樞紐 0.86m、頭殼 0.42m × 頭部縮放 0.846。 */
  chibi: { pivotY: 0.86, headOffsetY: 0.2716, headRadius: 0.3553, radius: 0.088 },
  /** 圓柱頂端嵌進頭殼內部的深度。 */
  headEmbed: 0.08,
  /** 圓柱底端伸進衣領的深度。 */
  collarEmbed: 0.1,
} as const;

export interface ShirakawaNpcNeckConnector {
  /** 圓柱中心高度（骨架原始座標）。 */
  centerY: number;
  /** 圓柱中心相對頭部樞紐的偏移（貼進頭部群組用）。 */
  localY: number;
  topY: number;
  bottomY: number;
  height: number;
  radius: number;
}

/** 依骨架換算頸部連接圓柱：頂端嵌進頭殼、底端插進衣領。 */
export function shirakawaNpcNeckConnector(silhouette: ShirakawaNpcSilhouette): ShirakawaNpcNeckConnector {
  const rig = silhouette === 'chibi' ? SHIRAKAWA_NPC_NECK.chibi : SHIRAKAWA_NPC_NECK.adult;
  const headBottomY = rig.pivotY + rig.headOffsetY - rig.headRadius;
  const topY = headBottomY + SHIRAKAWA_NPC_NECK.headEmbed;
  const bottomY = Math.min(rig.pivotY - SHIRAKAWA_NPC_NECK.collarEmbed, topY - 0.02);
  return {
    centerY: (topY + bottomY) / 2,
    localY: (topY + bottomY) / 2 - rig.pivotY,
    topY,
    bottomY,
    height: topY - bottomY,
    radius: rig.radius,
  };
}

export interface ShirakawaNpcPose {
  /** 身體上下位移（公尺）。 */
  bodyY: number;
  /** 胸腔起伏縮放。 */
  bodyScaleY: number;
  /** 前傾（弧度，正值向前鞠躬）。 */
  leanX: number;
  /** 頭部點頭（弧度）。 */
  headNodX: number;
  /** 頭部側傾（弧度）。 */
  headTiltZ: number;
  /** 身體前後退讓（公尺，負值向後）。 */
  stepZ: number;
}

const STILL: ShirakawaNpcPose = {
  bodyY: 0,
  bodyScaleY: 1,
  leanX: 0,
  headNodX: 0,
  headTiltZ: 0,
  stepZ: 0,
};

/** 動作長度（秒）；待機呼吸永不結束，回傳 Infinity。 */
export function shirakawaNpcActionSeconds(action: ShirakawaNpcAction): number {
  switch (action) {
    case 'bow': return SHIRAKAWA_NPC_MOTION.bowSeconds;
    case 'nod': return SHIRAKAWA_NPC_MOTION.nodSeconds;
    case 'stepBack': return SHIRAKAWA_NPC_MOTION.stepBackSeconds;
    case 'tiltHead': return SHIRAKAWA_NPC_MOTION.tiltHeadSeconds;
    default: return Infinity;
  }
}

/** 動作是否已播完（待機永遠回傳 false）。 */
export function shirakawaNpcActionDone(action: ShirakawaNpcAction, elapsed: number): boolean {
  const seconds = shirakawaNpcActionSeconds(action);
  return Number.isFinite(seconds) && elapsed >= seconds;
}

/** 0 → 1 → 0 的平滑包絡：起點與終點都停在 0，動作結束不會突然彈回。 */
function envelope(progress: number): number {
  const clamped = Math.min(1, Math.max(0, progress));
  return Math.sin(Math.PI * clamped);
}

/** 待機呼吸：所有動作都會疊加的基礎律動。 */
function breathing(elapsed: number): ShirakawaNpcPose {
  const phase = (elapsed / SHIRAKAWA_NPC_MOTION.breathSeconds) * Math.PI * 2;
  const breath = Math.sin(phase);
  return {
    ...STILL,
    bodyY: breath * SHIRAKAWA_NPC_MOTION.breathLift,
    bodyScaleY: 1 + breath * SHIRAKAWA_NPC_MOTION.breathScale,
    headTiltZ: breath * 0.02,
  };
}

/** 指定動作在 `elapsed` 秒時的姿態；待機只回傳呼吸律動。 */
export function shirakawaNpcPose(action: ShirakawaNpcAction, elapsed: number): ShirakawaNpcPose {
  const base = breathing(elapsed);
  if (action === 'idle') return base;
  const seconds = shirakawaNpcActionSeconds(action);
  if (!Number.isFinite(seconds) || elapsed >= seconds) return base;
  const progress = elapsed / seconds;
  const strength = envelope(progress);
  switch (action) {
    case 'bow':
      return { ...base, leanX: SHIRAKAWA_NPC_MOTION.bowAngle * strength };
    case 'nod':
      return {
        ...base,
        headNodX: SHIRAKAWA_NPC_MOTION.nodAngle
          * Math.abs(Math.sin(progress * Math.PI * SHIRAKAWA_NPC_MOTION.nodCycles))
          * strength,
      };
    case 'stepBack':
      return { ...base, stepZ: -SHIRAKAWA_NPC_MOTION.stepBackDistance * strength, leanX: -0.06 * strength };
    case 'tiltHead':
      return { ...base, headTiltZ: base.headTiltZ + SHIRAKAWA_NPC_MOTION.tiltHeadAngle * strength };
    default:
      return base;
  }
}
