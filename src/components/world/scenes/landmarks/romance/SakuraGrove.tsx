'use client';

import { useMemo } from 'react';
import { LOVE_LANDMARK_PLAN } from '../../../../../features/world/engine/islandLandmarkPlan';
import { LOVE_GEO, LoveInstanced, loveStandardMaterial, type LoveInstance } from '../../../love/loveInstancing';
import { Lantern } from '../../worldDecor';

const { sakura, lanterns, surfaceY } = LOVE_LANDMARK_PLAN;

const TRUNK_MATERIAL = loveStandardMaterial('#8a5a44', { roughness: 0.92, flatShading: true });
const CANOPY_MATERIAL = loveStandardMaterial('#ffffff', { roughness: 0.86, flatShading: true, vertexColors: true });

/** 12 棵大型立體粉櫻：飽滿三層樹冠，環繞教堂與庭園兩側。 */
export default function SakuraGrove() {
  const trunks = useMemo<LoveInstance[]>(() => sakura.map((tree) => ({
    position: [tree.x, surfaceY + 1.3 * tree.scale, tree.z],
    scale: [0.26 * tree.scale, 2.6 * tree.scale, 0.26 * tree.scale],
    rotation: [0, tree.x * 0.4, 0] as [number, number, number],
  })), []);
  const crownCore = useMemo<LoveInstance[]>(() => sakura.map((tree) => ({
    position: [tree.x, surfaceY + 3.6 * tree.scale, tree.z],
    scale: 1.78 * tree.scale,
    color: '#f7b8ce',
  })), []);
  const crownTop = useMemo<LoveInstance[]>(() => sakura.map((tree) => ({
    position: [tree.x + 0.6 * tree.scale, surfaceY + 4.5 * tree.scale, tree.z + 0.34 * tree.scale],
    scale: 1.18 * tree.scale,
    color: '#ffd6e5',
  })), []);
  const crownSide = useMemo<LoveInstance[]>(() => sakura.map((tree) => ({
    position: [tree.x - 0.72 * tree.scale, surfaceY + 4.1 * tree.scale, tree.z - 0.3 * tree.scale],
    scale: 1.02 * tree.scale,
    color: '#f29cbc',
  })), []);

  return <group>
    <LoveInstanced geometry={LOVE_GEO.cylinder} material={TRUNK_MATERIAL} instances={trunks} castShadow />
    <LoveInstanced geometry={LOVE_GEO.sphere} material={CANOPY_MATERIAL} instances={crownCore} castShadow />
    <LoveInstanced geometry={LOVE_GEO.sphere} material={CANOPY_MATERIAL} instances={crownTop} castShadow />
    <LoveInstanced geometry={LOVE_GEO.sphere} material={CANOPY_MATERIAL} instances={crownSide} castShadow />
    {lanterns.map((lantern, index) => <group key={`garden-lantern-${index}`} position={[lantern.x, surfaceY, lantern.z]} scale={2.2}>
      <Lantern position={[0, 0, 0]} night />
    </group>)}
  </group>;
}
