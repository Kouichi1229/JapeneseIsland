'use client';

import { useMemo } from 'react';
import { LOVE_STAGE_STAIR } from '../../../data/love/island';
import { LOVE_GEO, LoveInstanced, loveStandardMaterial, type LoveInstance } from './loveInstancing';

const STAIR_WIDTH = LOVE_STAGE_STAIR.maxX - LOVE_STAGE_STAIR.minX;
const STAIR_CENTER_X = (LOVE_STAGE_STAIR.minX + LOVE_STAGE_STAIR.maxX) / 2;
const STAIR_RUN = LOVE_STAGE_STAIR.bottomZ - LOVE_STAGE_STAIR.topZ;
const STAIR_RISE = LOVE_STAGE_STAIR.topY - LOVE_STAGE_STAIR.bottomY;
const STEP_DEPTH = STAIR_RUN / LOVE_STAGE_STAIR.steps;
const SLOPE = Math.atan2(STAIR_RISE, STAIR_RUN);
/** 階梯踏板下方的實木側板厚度。 */
const STRINGER_THICKNESS = 0.34;

/**
 * 星光舞台側的「上山木質小階梯」。
 *
 * 幾何完全對齊 data/love/island.ts 的 `LOVE_STAGE_STAIR`：
 * 16 階從舞台鋪面 0.5m 爬升到神社高地 6.0m，頂端另鋪一段平台銜接草皮。
 * 高度與扶手碰撞由 loveTerrainRules／loveLayout 負責，這裡只畫實體結構，
 * 因此玩家走上去時雙腳正好落在踏板上。
 */
export default function LoveStageStairs({ night }: { night: boolean }) {
  const steps = useMemo((): LoveInstance[] => Array.from({ length: LOVE_STAGE_STAIR.steps }, (_, index) => {
    const ratio = (index + 0.5) / LOVE_STAGE_STAIR.steps;
    const top = LOVE_STAGE_STAIR.bottomY + ratio * STAIR_RISE;
    const z = LOVE_STAGE_STAIR.bottomZ - (index + 0.5) * STEP_DEPTH;
    const height = top - LOVE_STAGE_STAIR.bottomY + 0.22;
    return {
      position: [STAIR_CENTER_X, top - height / 2, z],
      scale: [STAIR_WIDTH, height, STEP_DEPTH + 0.03],
      color: index % 2 ? '#b98559' : '#a9744f',
    };
  }), []);

  const rails = useMemo((): LoveInstance[] => {
    const posts: LoveInstance[] = [];
    for (let index = 0; index <= 4; index++) {
      const ratio = index / 4;
      const y = LOVE_STAGE_STAIR.bottomY + ratio * STAIR_RISE;
      const z = LOVE_STAGE_STAIR.bottomZ - ratio * STAIR_RUN;
      for (const x of [LOVE_STAGE_STAIR.minX + 0.12, LOVE_STAGE_STAIR.maxX - 0.12]) {
        posts.push({ position: [x, y + 0.52, z], scale: [0.09, 1.04, 0.09] });
      }
    }
    for (const x of [LOVE_STAGE_STAIR.minX + 0.12, LOVE_STAGE_STAIR.maxX - 0.12]) {
      posts.push({ position: [x, LOVE_STAGE_STAIR.topY + 0.52, LOVE_STAGE_STAIR.landingMinZ + 0.5], scale: [0.09, 1.04, 0.09] });
    }
    return posts;
  }, []);

  const plankMaterial = useMemo(() => loveStandardMaterial('#ffffff', { vertexColors: true, roughness: 0.92 }), []);
  const railMaterial = useMemo(() => loveStandardMaterial('#8a5c3e', { roughness: 0.88 }), []);
  const postMaterial = useMemo(() => loveStandardMaterial('#6f4a33', { roughness: 0.9 }), []);
  const deckMaterial = useMemo(() => loveStandardMaterial(night ? '#8a6a54' : '#c99a6a', { roughness: 0.9 }), [night]);

  return <group>
    <LoveInstanced geometry={LOVE_GEO.box} material={plankMaterial} instances={steps} castShadow receiveShadow />
    <LoveInstanced geometry={LOVE_GEO.cylinder} material={postMaterial} instances={rails} castShadow />

    {/* 兩側實木側板：把階梯下方的綠色山壁完全遮住，視覺上是一條完整的登山梯。 */}
    {[LOVE_STAGE_STAIR.minX + 0.05, LOVE_STAGE_STAIR.maxX - 0.05].map((x) => <mesh
      key={x}
      position={[x, LOVE_STAGE_STAIR.bottomY + STAIR_RISE / 2 + 0.16, LOVE_STAGE_STAIR.bottomZ - STAIR_RUN / 2]}
      rotation={[SLOPE, 0, 0]}
      material={deckMaterial}
      dispose={null}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[STRINGER_THICKNESS, 0.5, Math.hypot(STAIR_RUN, STAIR_RISE) + 0.3]} />
    </mesh>)}

    {/* 兩側扶手：與立柱頂端精準接合，斜坡角度與踏板一致。 */}
    {[LOVE_STAGE_STAIR.minX + 0.12, LOVE_STAGE_STAIR.maxX - 0.12].map((x) => <mesh
      key={`rail-${x}`}
      position={[x, LOVE_STAGE_STAIR.bottomY + STAIR_RISE / 2 + 1.04, LOVE_STAGE_STAIR.bottomZ - STAIR_RUN / 2]}
      rotation={[SLOPE, 0, 0]}
      material={railMaterial}
      dispose={null}
      castShadow
    >
      <boxGeometry args={[0.12, 0.12, Math.hypot(STAIR_RUN, STAIR_RISE)]} />
    </mesh>)}

    {/* 頂端平台：從高地東側草皮一路銜接到木階梯走道，不留下任何縫隙。 */}
    <mesh position={[25.6, LOVE_STAGE_STAIR.topY - 0.15, (LOVE_STAGE_STAIR.landingMinZ + LOVE_STAGE_STAIR.landingMaxZ) / 2]} material={deckMaterial} dispose={null} receiveShadow castShadow>
      <boxGeometry args={[4.0, 0.3, LOVE_STAGE_STAIR.landingMaxZ - LOVE_STAGE_STAIR.landingMinZ]} />
    </mesh>
    <mesh position={[25.6, LOVE_STAGE_STAIR.topY + 0.5, LOVE_STAGE_STAIR.landingMinZ]} material={railMaterial} dispose={null}>
      <boxGeometry args={[4.0, 0.12, 0.12]} />
    </mesh>
    <mesh position={[LOVE_STAGE_STAIR.maxX - 0.12, LOVE_STAGE_STAIR.topY + 0.5, LOVE_STAGE_STAIR.landingMinZ + 1.1]} material={railMaterial} dispose={null}>
      <boxGeometry args={[0.12, 0.12, 2.2]} />
    </mesh>
  </group>;
}
