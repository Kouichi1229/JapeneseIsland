'use client';

import {
  KOKUSAI_AWNING,
  KOKUSAI_SHOP_CENTER_X,
  KOKUSAI_SHOP_FRONT_X,
  KOKUSAI_SHOPS,
  KOKUSAI_STREET,
  type OkinawaKokusaiShop,
} from '../../../../../data/okinawa/kokusaiDori';
import { Shisa } from '../../okinawaModels';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { ShopWallSign, SodeKanban } from './KokusaiSign';

const WALL_HEIGHT = 2.9;

/** 依店家種類追加門面細節：麵食堂暖簾、伴手禮陳列、花襯衫、石獅子等。 */
function ShopDetail({ shop }: { shop: OkinawaKokusaiShop }) {
  const side = shop.side;
  const frontX = side * (KOKUSAI_SHOP_FRONT_X - 0.02);
  const inward = -side;
  switch (shop.kind) {
    case 'soba':
      return <group>
        {[-0.9, 0, 0.9].map((offset) => <mesh key={`noren-${offset}`} position={[frontX, 2.0, shop.z + offset]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]} material={offset === 0 ? M.clothRed : M.clothBlue}>
          <planeGeometry args={[0.7, 0.7]} />
        </mesh>)}
        {[-0.9, 0.9].map((offset) => <mesh key={`lantern-${offset}`} position={[side * (KOKUSAI_SHOP_FRONT_X - 0.35), 2.5, shop.z + offset]} material={M.glow}>
          <sphereGeometry args={[0.18, 10, 8]} />
        </mesh>)}
        <mesh position={[frontX + inward * 0.15, 0.95, shop.z + 1.2]} material={M.woodDark} castShadow>
          <boxGeometry args={[0.06, 0.7, 0.5]} />
        </mesh>
      </group>;
    case 'beniimo':
      return <group>
        {[-0.8, 0, 0.8].map((offset) => <group key={`tart-${offset}`} position={[side * (KOKUSAI_SHOP_FRONT_X - 0.45), 0.9, shop.z + offset]}>
          <mesh material={M.beniimo} castShadow><boxGeometry args={[0.28, 0.12, 0.34]} /></mesh>
          <mesh position={[0, 0.09, 0]} material={M.clothYellow}><boxGeometry args={[0.22, 0.06, 0.28]} /></mesh>
        </group>)}
        <mesh position={[frontX, 1.7, shop.z]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]} material={M.glass}>
          <planeGeometry args={[shop.width * 0.8, 0.9]} />
        </mesh>
      </group>;
    case 'aloha':
      return <group>
        {[-0.85, -0.28, 0.3, 0.86].map((offset, index) => <mesh
          key={`aloha-shirt-${offset}`}
          position={[frontX, 1.75, shop.z + offset]}
          rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
          material={[M.clothBlue, M.clothYellow, M.clothRed, M.skyBlue][index % 4]}
        >
          <planeGeometry args={[0.44, 0.62]} />
        </mesh>)}
      </group>;
    case 'wagashi':
      return <group>
        <mesh position={[0, 3.18, 0]} material={M.roofDark} castShadow>
          <boxGeometry args={[KOKUSAI_STREET.shopDepth + 0.2, 0.18, shop.width + 0.2]} />
        </mesh>
        <mesh position={[frontX - side * 0.05, 1.5, shop.z]} material={M.gold}>
          <boxGeometry args={[0.05, 0.5, shop.width * 0.5]} />
        </mesh>
        <mesh position={[side * (KOKUSAI_SHOP_FRONT_X - 0.5), 0.85, shop.z]} material={M.glass}>
          <boxGeometry args={[0.7, 0.5, 1.4]} />
        </mesh>
      </group>;
    case 'drugstore':
      return <group>
        {[0, 1, 2].map((index) => <mesh key={`cross-h-${index}`} position={[side * (KOKUSAI_SHOP_FRONT_X - 0.3), 2.55, shop.z + (index - 1) * 0.3]} material={M.leaf}>
          <boxGeometry args={[0.06, 0.16, 0.7]} />
        </mesh>)}
        <mesh position={[side * (KOKUSAI_SHOP_FRONT_X - 0.3), 2.55, shop.z]} material={M.leaf}>
          <boxGeometry args={[0.06, 0.7, 0.16]} />
        </mesh>
      </group>;
    case 'konbini':
      return <group>
        {[1.9, 2.1, 2.3].map((y, index) => <mesh key={`konbini-stripe-${y}`} position={[frontX, y, shop.z]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]} material={index === 1 ? M.clothYellow : M.clothBlue}>
          <planeGeometry args={[shop.width * 0.92, 0.12]} />
        </mesh>)}
        <mesh position={[side * (KOKUSAI_SHOP_FRONT_X - 0.6), 0.55, shop.z + shop.width * 0.3]} material={M.white} castShadow>
          <boxGeometry args={[0.8, 0.9, 0.7]} />
        </mesh>
      </group>;
    case 'shisa':
      return <group>
        {[-0.9, 0.9].map((offset, index) => <group key={`shisa-${offset}`} position={[side * (KOKUSAI_SHOP_FRONT_X - 0.5), 0, shop.z + offset]}>
          <mesh position={[0, 0.24, 0]} material={M.stone} castShadow><boxGeometry args={[0.5, 0.48, 0.5]} /></mesh>
          <Shisa position={[0, 0.48, 0]} rotation={index === 0 ? -Math.PI / 2 : Math.PI / 2} scale={0.55} />
        </group>)}
      </group>;
    default:
      return null;
  }
}

/**
 * 連棟商家：一棟店面量體＋紅瓦屋頂＋遮陽棚＋整面玻璃櫥窗，
 * 外牆掛直立式日文招牌，門前再依店家種類擺放陳列與道具。
 */
export function KokusaiShopRow() {
  return <group>
    {KOKUSAI_SHOPS.map((shop) => {
      const side = shop.side;
      const centerX = side * KOKUSAI_SHOP_CENTER_X;
      const frontX = side * (KOKUSAI_SHOP_FRONT_X + 0.06);
      return <group key={shop.id}>
        <mesh position={[centerX, WALL_HEIGHT / 2, shop.z]} material={M.plaster} castShadow receiveShadow>
          <boxGeometry args={[KOKUSAI_STREET.shopDepth, WALL_HEIGHT, shop.width]} />
        </mesh>
        <mesh position={[centerX, WALL_HEIGHT + 0.1, shop.z]} material={M.roof} castShadow>
          <boxGeometry args={[KOKUSAI_STREET.shopDepth + 0.55, 0.22, shop.width + 0.45]} />
        </mesh>
        <mesh position={[centerX, WALL_HEIGHT + 0.02, shop.z]} material={M.roofDark}>
          <boxGeometry args={[KOKUSAI_STREET.shopDepth + 0.7, 0.1, shop.width + 0.6]} />
        </mesh>
        {/* 一樓玻璃櫥窗與木門 */}
        <mesh position={[side * (KOKUSAI_SHOP_FRONT_X - 0.01), 1.15, shop.z]} rotation={[0, 0, 0]} material={M.glass}>
          <boxGeometry args={[0.06, 1.5, shop.width * 0.82]} />
        </mesh>
        <mesh position={[side * (KOKUSAI_SHOP_FRONT_X - 0.02), 0.85, shop.z - shop.width * 0.32]} material={M.woodDark}>
          <boxGeometry args={[0.08, 1.6, 0.5]} />
        </mesh>
        {/* 遮陽棚：條紋帆布伸到人行道上空（尺寸與招牌稽核共用 KOKUSAI_AWNING） */}
        <mesh
          position={[side * (KOKUSAI_SHOP_FRONT_X - KOKUSAI_AWNING.inset), KOKUSAI_AWNING.centerY, shop.z]}
          rotation={[0, 0, side * KOKUSAI_AWNING.tilt]}
          material={M.white}
          castShadow
        >
          <boxGeometry args={[KOKUSAI_AWNING.depth, KOKUSAI_AWNING.canopyThickness, shop.width * KOKUSAI_AWNING.widthRatio]} />
        </mesh>
        {[-KOKUSAI_AWNING.stripeRatio, KOKUSAI_AWNING.stripeRatio].map((ratio) => <mesh
          key={`awning-stripe-${ratio}`}
          position={[side * (KOKUSAI_SHOP_FRONT_X - KOKUSAI_AWNING.inset), KOKUSAI_AWNING.stripeCenterY, shop.z + ratio * shop.width]}
          rotation={[0, 0, side * KOKUSAI_AWNING.tilt]}
          material={shop.accent === '#8e3f7a' ? M.beniimo : M.clothRed}
        >
          <boxGeometry args={[KOKUSAI_AWNING.depth + 0.02, KOKUSAI_AWNING.stripeThickness, KOKUSAI_AWNING.stripeDepth]} />
        </mesh>)}
        {shop.signStyle === 'vertical'
          ? <SodeKanban text={shop.signJa} color={shop.accent} z={shop.z} side={side} />
          : <ShopWallSign
            text={shop.signJa}
            color={shop.accent}
            x={side * (KOKUSAI_SHOP_FRONT_X - 0.05)}
            z={shop.z}
            side={side}
            width={Math.min(shop.width * 0.86, 3.0)}
            height={0.34}
            y={2.7}
          />}
        <ShopDetail shop={shop} />
      </group>;
    })}
  </group>;
}
