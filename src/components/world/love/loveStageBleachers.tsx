'use client';

/**
 * 夜海星光舞台前的「兩階木棧看台」。
 *
 * 前排是貼地的低台、後排再墊高一階且側面一路封板落地，兩階都是完整實體，
 * 不再有懸空木板；台面上各排一張平整木長椅（完整椅背、沒有細木棍穿插），
 * 椅面鋪粉櫻色（#F9A8D4）與海藍色（#7DD3FC）相間的小坐墊。
 * 看台左右兩端各立一根木矮柱，柱頂是暖黃發光的星光燈籠（emissive＋GlowOrb，
 * 不新增 PointLight）。尺寸與碰撞座標全部取自 data/love/stageBleachers。
 */
import { useMemo } from 'react';
import { LOVE_STAGE_BLEACHER as B } from '../../../data/love/stageBleachers';
import { loveBleacherBaseExtent, type LoveBleacherBaseExtent } from '../../../features/love/engine/loveStageBleachers';
import { GlowOrb, LOVE_GEO, LoveInstanced, loveStandardMaterial, type LoveInstance } from './loveInstancing';
import { getLoveGroundHeight } from './loveLayout';

type Vec3 = [number, number, number];

export const BLEACHER_CUSHION_COLORS = { pink: '#F9A8D4', blue: '#7DD3FC' } as const;
const CUSHION_COUNT = 11;
const WOOD_TOP = '#b98559';
const WOOD_ALT = '#a9744f';
const WOOD_SIDE = '#8a5c3e';
const WOOD_FRAME = '#6f4a33';
const LANTERN_GLOW = '#ffcf8a';

type Tier = { z: number; width: number; depth: number; top: number; base: LoveBleacherBaseExtent };

function bleacherTiers(): [Tier, Tier] {
  const tier = (z: number, source: typeof B.front | typeof B.back): Tier => {
    // 取該階後緣的地面高度：鋪面外側地面較低，底座必須一路封板到那裡。
    const ground = Math.min(B.groundY, getLoveGroundHeight(B.centerX, source.z + source.depth / 2));
    return {
      z,
      width: source.width,
      depth: source.depth,
      top: source.top,
      base: loveBleacherBaseExtent(B.groundY, source.top, ground),
    };
  };
  return [tier(0, B.front), tier(B.back.z - B.front.z, B.back)];
}

/** 台面上的平整木長椅：厚實座板＋整片椅背＋兩側實木側板（無細木棍）。 */
export function BleacherBench({
  position,
  width = 4,
  color = WOOD_TOP,
  rotationY = 0,
}: {
  position: Vec3;
  width?: number;
  color?: string;
  rotationY?: number;
}) {
  const seat = B.seatTop;
  const wood = loveStandardMaterial(color, { roughness: 0.88 });
  const frame = loveStandardMaterial(WOOD_FRAME, { roughness: 0.9 });
  return <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, seat - 0.06, 0]} castShadow receiveShadow material={wood} dispose={null}>
      <boxGeometry args={[width, 0.12, 0.58]} />
    </mesh>
    <mesh position={[0, seat + 0.36, -0.26]} castShadow material={wood} dispose={null}>
      <boxGeometry args={[width, 0.6, 0.1]} />
    </mesh>
    {[-1, 1].map((side) => <mesh
      key={side}
      position={[side * (width / 2 - 0.17), (seat + 0.66) / 2, -0.02]}
      castShadow
      material={frame}
      dispose={null}
    >
      <boxGeometry args={[0.32, seat + 0.66, 0.54]} />
    </mesh>)}
  </group>;
}

/** 兩階木棧看台、粉藍坐墊與兩側星光燈柱。 */
export function AudienceBleachers({ position, night = false }: { position: Vec3; night?: boolean }) {
  const tiers = useMemo(bleacherTiers, []);
  const deckPlanks = useMemo((): LoveInstance[] => {
    const list: LoveInstance[] = [];
    for (const tier of tiers) {
      const rows = 6;
      for (let row = 0; row < rows; row += 1) {
        const z = tier.z - tier.depth / 2 + ((row + 0.5) * tier.depth) / rows;
        list.push({
          position: [0, tier.top - 0.02, z],
          scale: [tier.width - 0.12, 0.05, tier.depth / rows - 0.04],
          color: row % 2 ? WOOD_TOP : WOOD_ALT,
        });
      }
    }
    return list;
  }, [tiers]);
  const skirtBoards = useMemo((): LoveInstance[] => {
    const list: LoveInstance[] = [];
    for (const tier of tiers) {
      for (const side of [-1, 1]) {
        for (let index = 0; index < 4; index += 1) {
          const z = tier.z - tier.depth / 2 + ((index + 0.5) * tier.depth) / 4;
          list.push({
            position: [side * (tier.width / 2 + 0.04), tier.base.centerY, z],
            scale: [0.09, tier.base.height, 0.09],
            color: index % 2 ? WOOD_SIDE : WOOD_FRAME,
          });
        }
      }
      list.push({
        position: [0, tier.base.centerY, tier.z - tier.depth / 2 - 0.06],
        scale: [tier.width + 0.1, tier.base.height * 0.82, 0.1],
        color: WOOD_SIDE,
      });
    }
    return list;
  }, [tiers]);
  const cushions = useMemo((): LoveInstance[] => {
    const list: LoveInstance[] = [];
    const span = B.front.width - 4.4;
    tiers.forEach((tier, tierIndex) => {
      for (let index = 0; index < CUSHION_COUNT; index += 1) {
        const pink = (index + tierIndex) % 2 === 0;
        list.push({
          position: [
            -span / 2 + (index / (CUSHION_COUNT - 1)) * span,
            tier.top + B.seatTop + 0.04,
            tier.z + B.benchOffsetZ,
          ],
          scale: [0.62, 0.08, 0.46],
          color: pink ? BLEACHER_CUSHION_COLORS.pink : BLEACHER_CUSHION_COLORS.blue,
        });
      }
    });
    return list;
  }, [tiers]);

  const bodyMaterial = loveStandardMaterial(night ? '#8a6a54' : '#c99a6a', { roughness: 0.92 });
  const plankMaterial = loveStandardMaterial('#ffffff', { vertexColors: true, roughness: 0.9 });
  const cushionMaterial = loveStandardMaterial('#ffffff', { vertexColors: true, roughness: 0.72 });
  const postMaterial = loveStandardMaterial(WOOD_FRAME, { roughness: 0.9 });
  const lanternMaterial = loveStandardMaterial(night ? '#ffe9c2' : '#f6e7cf', {
    emissive: night ? LANTERN_GLOW : '#000000',
    emissiveIntensity: night ? 1.5 : 0,
    roughness: 0.35,
    toneMapped: false,
  });
  const backTier = tiers[1];

  return <group position={position}>
    {/* 兩階實體底座：前排貼地、後排再墊高一階且側面完整封板落地，絕不懸空。 */}
    {tiers.map((tier) => <mesh
      key={`base-${tier.z}`}
      position={[0, tier.base.centerY, tier.z]}
      castShadow
      receiveShadow
      material={bodyMaterial}
      dispose={null}
    >
      <boxGeometry args={[tier.width, tier.base.height, tier.depth]} />
    </mesh>)}
    <LoveInstanced geometry={LOVE_GEO.box} material={plankMaterial} instances={deckPlanks} receiveShadow />
    <LoveInstanced geometry={LOVE_GEO.box} material={plankMaterial} instances={skirtBoards} castShadow />
    <LoveInstanced geometry={LOVE_GEO.box} material={cushionMaterial} instances={cushions} />

    {/* 後排長椅：與前排可入座長椅同一款平整木椅背。 */}
    <BleacherBench
      position={[0, backTier.top, backTier.z + B.benchOffsetZ]}
      width={backTier.width - 1.2}
      color={WOOD_ALT}
      rotationY={Math.PI}
    />

    {/* 左右兩端星光燈柱：木矮柱＋柱頂暖黃燈籠，晚上開演唱會最有氣氛。 */}
    {[-1, 1].map((side) => <group key={`post-${side}`} position={[side * B.postOffsetX, 0, 0]}>
      <mesh position={[0, B.postHeight / 2, 0]} castShadow material={postMaterial} dispose={null}>
        <cylinderGeometry args={[0.11, 0.14, B.postHeight, 8]} />
      </mesh>
      <mesh position={[0, B.postHeight, 0]} material={postMaterial} dispose={null}>
        <boxGeometry args={[0.3, 0.06, 0.3]} />
      </mesh>
      <mesh position={[0, B.postHeight + 0.17, 0]} material={lanternMaterial} dispose={null}>
        <sphereGeometry args={[0.17, 10, 8]} />
      </mesh>
      {night && <GlowOrb position={[0, B.postHeight + 0.17, 0]} color={LANTERN_GLOW} size={0.44} opacity={0.3} />}
    </group>)}
  </group>;
}
