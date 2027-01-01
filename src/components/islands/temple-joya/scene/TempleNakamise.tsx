"use client";

/**
 * ② 仲見世通：石板參道兩側對稱排列四座小巧和風紅白棚架店鋪。
 *
 * 攤位量體、遮雨棚配色與面向全部讀 `SENSOJI_NAKAMISE_SHOPS`：
 * 石基座深嵌島面（Y = 0）、柱腳坐在基座上、屋簷壓在柱頂、招牌鎖在屋簷下緣，
 * 攤位全部落在參道走廊（z 3～7）之外，玩家走在參道上不會撞到攤位。
 */
import { SENSOJI_NAKAMISE_SHOPS, SENSOJI_SHOP_PROFILE as P, type SensojiShop } from "@/data/culture/templeSensojiPlan";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";

/** 紅白條紋遮雨棚：斜向條紋用兩色方塊交錯排出，遠看就是仲見世的招牌配色。 */
function Awning({ shop }: { shop: SensojiShop }) {
  const stripes = 6;
  const width = shop.width + P.eaveOverhang * 2;
  const step = width / stripes;
  return <group position={[0, P.eaveY, 0]}>
    <mesh rotation={[-0.24, 0, 0]} castShadow>
      <boxGeometry args={[width, 0.06, shop.depth * 0.62]} />
      <meshStandardMaterial color={shop.awning[1]} roughness={0.9} flatShading />
    </mesh>
    {Array.from({ length: stripes }, (_, index) => (
      <mesh
        key={`awning-stripe-${shop.id}-${index}`}
        position={[-width / 2 + step * (index + 0.5), 0.035, 0]}
        rotation={[-0.24, 0, 0]}
      >
        <boxGeometry args={[step * 0.52, 0.02, shop.depth * 0.6]} />
        <meshStandardMaterial color={shop.awning[0]} roughness={0.88} flatShading />
      </mesh>
    ))}
  </group>;
}

function ShopStall({ shop }: { shop: SensojiShop }) {
  const halfWidth = shop.width / 2;
  const halfDepth = shop.depth / 2;
  const counterY = P.counterHeight;
  return <group position={[shop.x, 0, shop.z]} rotation={[0, shop.facing, 0]}>
    {/* 石基座與地板：貼地不浮空 */}
    <mesh position={[0, 0.06, 0]} material={M.rim} receiveShadow>
      <boxGeometry args={[shop.width + 0.24, 0.12, shop.depth + 0.24]} />
    </mesh>
    <mesh position={[0, 0.14, 0]} material={M.lightWood} receiveShadow>
      <boxGeometry args={[shop.width, 0.04, shop.depth]} />
    </mesh>
    {/* 背牆與左右側牆：正面敞開，攤位從參道看進去是櫃檯 */}
    <mesh position={[0, shop.height / 2, -halfDepth + 0.08]} material={M.plaster} castShadow>
      <boxGeometry args={[shop.width, shop.height, 0.16]} />
    </mesh>
    {[-1, 1].map((side) => <mesh
      key={`shop-wall-${shop.id}-${side}`}
      position={[side * (halfWidth - 0.07), shop.height / 2, 0]}
      material={M.plaster}
    >
      <boxGeometry args={[0.14, shop.height, shop.depth]} />
    </mesh>)}
    {/* 四根柱腳：坐在基座上，撐住屋簷 */}
    {[-1, 1].map((sideX) => [-1, 1].map((sideZ) => <mesh
      key={`shop-post-${shop.id}-${sideX}-${sideZ}`}
      position={[sideX * (halfWidth - P.pillarSection), P.eaveY / 2, sideZ * (halfDepth - P.pillarSection)]}
      material={M.darkWood}
      castShadow
    >
      <boxGeometry args={[P.pillarSection, P.eaveY, P.pillarSection]} />
    </mesh>))}
    {/* 櫃檯與暖簾 */}
    <mesh position={[0, counterY, halfDepth - P.counterDepth / 2]} material={M.lightWood} castShadow>
      <boxGeometry args={[shop.width - 0.2, 0.1, P.counterDepth]} />
    </mesh>
    <mesh position={[0, counterY / 2, halfDepth - 0.06]} material={M.wood}>
      <boxGeometry args={[shop.width - 0.2, counterY - 0.1, 0.1]} />
    </mesh>
    <mesh position={[0, P.eaveY - P.norenHeight / 2 - 0.06, halfDepth - 0.04]} material={M.banner}>
      <boxGeometry args={[shop.width - 0.5, P.norenHeight, 0.04]} />
    </mesh>
    {/* 招牌：鎖在屋簷下緣，不會浮空 */}
    <mesh position={[0, P.eaveY - 0.1, halfDepth + 0.02]} material={M.darkWood}>
      <boxGeometry args={[P.signWidth, P.signHeight, 0.06]} />
    </mesh>
    <Awning shop={shop} />
    {/* 黑瓦小屋頂：蓋在柱頂上，出簷略大於攤位 */}
    <mesh position={[0, P.eaveY + 0.12, 0]} material={M.tile} castShadow>
      <boxGeometry args={[shop.width + 0.5, 0.14, shop.depth + 0.4]} />
    </mesh>
    <mesh position={[0, P.eaveY + 0.24, 0]} material={M.tile}>
      <boxGeometry args={[shop.width * 0.62, P.roofRise * 0.4, shop.depth * 0.5]} />
    </mesh>
    <mesh position={[0, P.eaveY + 0.3, 0]} material={M.tileRidge}>
      <boxGeometry args={[0.34, 0.12, shop.depth * 0.9]} />
    </mesh>
  </group>;
}

export default function TempleNakamise() {
  return <group name="temple-nakamise">
    {SENSOJI_NAKAMISE_SHOPS.map((shop) => <ShopStall key={shop.id} shop={shop} />)}
  </group>;
}
