'use client';

import {
  SENAGA_CLUSTER,
  SENAGA_CLUSTER_SHOPS,
  SENAGA_CLUSTER_UMBRELLAS,
  senagaLevelY,
  type SenagaTerraceShop,
} from '../../../../../data/okinawa/senagaTerrace';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { Billboard } from '../okinawaBillboard';

/** 露天咖啡座的木桌＋兩張椅子，桌上擺著冰飲模型。 */
function CafeTable({ x, z, y }: { x: number; z: number; y: number }) {
  return <group position={[x, y, z]}>
    <mesh position={[0, 0.36, 0]} material={M.woodLight} castShadow receiveShadow><cylinderGeometry args={[0.42, 0.42, 0.07, 12]} /></mesh>
    <mesh position={[0, 0.18, 0]} material={M.woodDark}><cylinderGeometry args={[0.06, 0.08, 0.36, 6]} /></mesh>
    {[-1, 1].map((side) => <group key={`chair-${x}-${side}`} position={[0, 0, side * 0.72]} rotation={[0, side > 0 ? Math.PI : 0, 0]}>
      <mesh position={[0, 0.22, 0]} material={M.wood} castShadow><boxGeometry args={[0.42, 0.06, 0.42]} /></mesh>
      <mesh position={[0, 0.42, -0.18]} material={M.wood} castShadow><boxGeometry args={[0.42, 0.4, 0.06]} /></mesh>
    </group>)}
    {/* 冰飲模型：藍色氣泡飲與熱帶果汁 */}
    <mesh position={[-0.16, 0.52, 0.05]} material={M.skyBlue}><cylinderGeometry args={[0.07, 0.06, 0.22, 8]} /></mesh>
    <mesh position={[0.14, 0.5, -0.06]} material={M.clothYellow}><cylinderGeometry args={[0.07, 0.06, 0.18, 8]} /></mesh>
    <mesh position={[-0.16, 0.64, 0.05]} material={M.white}><sphereGeometry args={[0.04, 6, 5]} /></mesh>
  </group>;
}

/** 手工義式冰淇淋冰櫃、塔可飯展示與咖啡吧檯。 */
function ShopCounter({ shop }: { shop: SenagaTerraceShop }) {
  const baseY = senagaLevelY(shop.level);
  const signZ = shop.z + shop.depth / 2 + 0.02;
  return <group position={[shop.x, baseY, shop.z]}>
    <mesh position={[0, 0.95, 0]} material={M.white} castShadow receiveShadow>
      <boxGeometry args={[shop.width, 1.9, shop.depth]} />
    </mesh>
    <mesh position={[0, 1.98, 0]} material={M.aegeanDeep} castShadow>
      <boxGeometry args={[shop.width + 0.24, 0.16, shop.depth + 0.24]} />
    </mesh>
    {/* 藍框窗與吧檯面 */}
    <mesh position={[0, 1.25, shop.depth / 2 + 0.01]} material={M.aegean}>
      <boxGeometry args={[shop.width * 0.8, 0.8, 0.06]} />
    </mesh>
    <mesh position={[0, 1.25, shop.depth / 2 + 0.04]} material={M.glass}>
      <boxGeometry args={[shop.width * 0.68, 0.66, 0.03]} />
    </mesh>
    <mesh position={[0, 1.02, shop.depth / 2 + 0.18]} material={M.woodLight} castShadow>
      <boxGeometry args={[shop.width + 0.1, 0.08, 0.34]} />
    </mesh>
    {shop.kind === 'gelato' && [-0.4, 0, 0.4].map((offset) => <mesh key={`gelato-${offset}`} position={[offset, 1.12, shop.depth / 2 + 0.16]} material={offset === 0 ? M.beniimo : offset < 0 ? M.skyBlue : M.clothYellow}>
      <sphereGeometry args={[0.09, 8, 6]} />
    </mesh>)}
    {shop.kind === 'taco' && [-0.3, 0.3].map((offset) => <mesh key={`taco-${offset}`} position={[offset, 1.1, shop.depth / 2 + 0.16]} material={M.clothYellow}>
      <cylinderGeometry args={[0.16, 0.16, 0.06, 10]} />
    </mesh>)}
    {shop.kind === 'cafe' && [-0.35, 0.35].map((offset) => <mesh key={`cup-${offset}`} position={[offset, 1.1, shop.depth / 2 + 0.16]} material={M.white}>
      <cylinderGeometry args={[0.08, 0.07, 0.12, 8]} />
    </mesh>)}
    <Billboard text={shop.nameJa.split(' ')[0]} color={shop.accent} width={Math.max(1.4, shop.width)} height={0.34} position={[0, 2.16, signZ]} rotation={0} fontSize={46} />
  </group>;
}

/** 露台上的海景桌椅、冰淇淋店、塔可飯店與咖啡座。 */
export function SenagaShops() {
  return <group>
    {SENAGA_CLUSTER_SHOPS.map((shop) => <ShopCounter key={shop.id} shop={shop} />)}
    {/* 每層遮陽傘下都有一組海景咖啡座 */}
    {SENAGA_CLUSTER_UMBRELLAS.map(({ x, z, y }, index) => <CafeTable
      key={`cafe-table-${index}`}
      x={x + (index % 2 === 0 ? -0.2 : 0.2)}
      z={z - 0.45}
      y={y}
    />)}
    {/* 沙廣場前的藍白招牌與立式菜單板 */}
    <Billboard text="ウミカジテラス" color="#1f6fb2" width={3.4} height={0.5} position={[SENAGA_CLUSTER.centerX, 2.2, SENAGA_CLUSTER.frontZ + 1.4]} rotation={Math.PI} />
    {[-1, 1].map((side) => <group key={`menu-board-${side}`} position={[SENAGA_CLUSTER.centerX + side * 2.2, 0, SENAGA_CLUSTER.frontZ + 0.7]} rotation={[0, side > 0 ? -0.4 : 0.4, 0]}>
      <mesh position={[0, 0.55, 0]} material={M.woodDark} castShadow><boxGeometry args={[0.5, 1.0, 0.06]} /></mesh>
      <mesh position={[0, 0.62, 0.035]} material={M.white}><planeGeometry args={[0.4, 0.7]} /></mesh>
    </group>)}
  </group>;
}
