'use client';

import {
  SENAGA_CLUSTER,
  SENAGA_DECK,
  SENAGA_DECK_BINOCULAR,
  SENAGA_PARAPET,
} from '../../../../../data/okinawa/senagaTerrace';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { SenagaCoinBinocular } from './SenagaCoinBinocular';
import { SenagaParapet } from './SenagaParapet';

/**
 * 頂樓觀景平台：白色水泥平台＋四周純白女兒牆與愛琴海藍扶手，
 * 平台上只留一台單柱式海投幣望遠鏡，沒有棚架、雜亂木柱或屋頂棕櫚樹。
 */
export function SenagaTopDeck() {
  const { centerX } = SENAGA_CLUSTER;
  const { halfWidth, depth, z, y } = SENAGA_DECK;
  const inset = SENAGA_PARAPET.thickness / 2;
  return <group>
    <mesh position={[centerX, y / 2, z]} material={M.white} castShadow receiveShadow>
      <boxGeometry args={[halfWidth * 2, y, depth]} />
    </mesh>
    <mesh position={[centerX, y - 0.02, z]} material={M.stoneLight} receiveShadow>
      <boxGeometry args={[halfWidth * 2 - 0.12, 0.04, depth - 0.12]} />
    </mesh>
    <SenagaParapet x={centerX} z={z - depth / 2 + inset} y={y} length={halfWidth * 2} />
    <SenagaParapet
      x={centerX - halfWidth + inset}
      z={z}
      y={y}
      length={depth}
      rotation={Math.PI / 2}
    />
    <SenagaParapet
      x={centerX + halfWidth - inset}
      z={z}
      y={y}
      length={depth}
      rotation={Math.PI / 2}
    />
    <SenagaCoinBinocular
      x={SENAGA_DECK_BINOCULAR.x}
      z={SENAGA_DECK_BINOCULAR.z}
      y={SENAGA_DECK_BINOCULAR.y}
      rotation={SENAGA_DECK_BINOCULAR.rotation}
    />
  </group>;
}
