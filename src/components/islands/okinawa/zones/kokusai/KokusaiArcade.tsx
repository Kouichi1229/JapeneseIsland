'use client';

import { KOKUSAI_ARCADE, KOKUSAI_SHOP_FRONT_X } from '../../../../../data/okinawa/kokusaiDori';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { Billboard } from './KokusaiBillboard';

const DEPTH = 3.6;
const CENTER_X = KOKUSAI_SHOP_FRONT_X + DEPTH / 2;
const HALF_WIDTH = KOKUSAI_ARCADE.width / 2;

/** 拱廊入口的藍天白雲頂棚：藍底＋幾朵白雲，走進室內也有南島天空。 */
function SkyCeiling() {
  const clouds = [
    { x: 0.9, z: -0.7, scale: 1.0 },
    { x: 2.4, z: 0.6, scale: 0.8 },
    { x: 1.6, z: -0.1, scale: 0.55 },
  ];
  return <group position={[CENTER_X, KOKUSAI_ARCADE.height - 0.12, KOKUSAI_ARCADE.z]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={M.skyBlue}>
      <planeGeometry args={[DEPTH, KOKUSAI_ARCADE.width]} />
    </mesh>
    {clouds.map((cloud, index) => <mesh key={`arcade-cloud-${index}`} position={[cloud.x, -0.02, cloud.z]} rotation={[Math.PI / 2, 0, 0]} material={M.white}>
      <circleGeometry args={[0.42 * cloud.scale, 10]} />
    </mesh>)}
  </group>;
}

/**
 * 藍天白雲拱廊「平和通り／市場本通り」入口。
 * 玩家可以從東側人行道走進拱廊，底牆會擋住去路（碰撞箱在 worldProps）。
 */
export function KokusaiArcade() {
  const z = KOKUSAI_ARCADE.z;
  return <group>
    {[-1, 1].map((side) => <group key={`arcade-post-${side}`} position={[KOKUSAI_SHOP_FRONT_X, 0, z + side * KOKUSAI_ARCADE.postInset]}>
      <mesh position={[0, KOKUSAI_ARCADE.height / 2, 0]} material={M.white} castShadow>
        <boxGeometry args={[0.34, KOKUSAI_ARCADE.height, 0.34]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} material={M.aegean} castShadow>
        <boxGeometry args={[0.46, 0.36, 0.46]} />
      </mesh>
      <mesh position={[0, KOKUSAI_ARCADE.height - 0.2, 0]} material={M.aegeanDeep}>
        <sphereGeometry args={[0.19, 10, 8]} />
      </mesh>
    </group>)}
    {/* 拱廊側牆與底牆 */}
    {[-1, 1].map((side) => <mesh key={`arcade-wall-${side}`} position={[CENTER_X, 1.4, z + side * HALF_WIDTH]} material={M.plaster} castShadow receiveShadow>
      <boxGeometry args={[DEPTH, 2.8, 0.18]} />
    </mesh>)}
    <mesh position={[CENTER_X + DEPTH / 2 + 0.1, 1.5, z]} material={M.plaster} castShadow>
      <boxGeometry args={[0.2, 3.0, KOKUSAI_ARCADE.width]} />
    </mesh>
    <SkyCeiling />
    {/* 入口拱門與招牌 */}
    <mesh position={[KOKUSAI_SHOP_FRONT_X - 0.05, KOKUSAI_ARCADE.height, z]} material={M.white} castShadow>
      <boxGeometry args={[0.28, 0.34, KOKUSAI_ARCADE.width + 0.5]} />
    </mesh>
    <mesh position={[KOKUSAI_SHOP_FRONT_X - 0.2, KOKUSAI_ARCADE.height + 0.2, z]} rotation={[0, -Math.PI / 2, 0]} material={M.aegean}>
      <planeGeometry args={[KOKUSAI_ARCADE.width, 0.9]} />
    </mesh>
    <Billboard text="平和通り" color="#2f6fb0" width={2.2} height={0.4} position={[KOKUSAI_SHOP_FRONT_X - 0.24, KOKUSAI_ARCADE.height + 0.2, z + 0.7]} rotation={-Math.PI / 2} />
    <Billboard text="市場本通り" color="#3f7d54" width={2.2} height={0.4} position={[KOKUSAI_SHOP_FRONT_X - 0.24, KOKUSAI_ARCADE.height + 0.2, z - 0.7]} rotation={-Math.PI / 2} />
  </group>;
}
