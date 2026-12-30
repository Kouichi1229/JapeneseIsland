'use client';

/**
 * 竹富島水牛車造景：木質雙輪車架與頂棚。
 *
 * 車頭朝 local +z，兩側大木輪各自帶六根輻條；頂棚用兩片斜屋板夾出屋脊，
 * 乘車處木牌已升級為獨立元件 `buffaloCartSign.tsx`。
 */

const CART_WOOD = '#8a6240';
const CART_WOOD_DARK = '#6b4a35';
const CART_CLOTH = '#b8452f';

function CartWheel({ x }: { x: number }) {
  return <group position={[x, 0.36, 0]} rotation={[0, Math.PI / 2, 0]}>
    <mesh castShadow>
      <torusGeometry args={[0.34, 0.045, 8, 20]} />
      <meshStandardMaterial color={CART_WOOD_DARK} roughness={0.88} />
    </mesh>
    {[0, 1, 2].map((index) => {
      const angle = (index / 3) * Math.PI;
      return <mesh key={`spoke-${x}-${index}`} rotation={[0, 0, angle]}>
        <boxGeometry args={[0.66, 0.035, 0.035]} />
        <meshStandardMaterial color={CART_WOOD} roughness={0.9} />
      </mesh>;
    })}
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.075, 0.075, 0.12, 10]} />
      <meshStandardMaterial color="#5a3a24" roughness={0.9} />
    </mesh>
  </group>;
}

export function BuffaloCart({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
}: {
  position?: [number, number, number];
  rotation?: number;
  scale?: number;
}) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <CartWheel x={-0.5} />
    <CartWheel x={0.5} />
    <mesh position={[0, 0.36, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.04, 0.04, 1.0, 8]} />
      <meshStandardMaterial color="#5a3a24" roughness={0.92} />
    </mesh>

    <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.92, 0.08, 1.25]} />
      <meshStandardMaterial color={CART_WOOD} roughness={0.92} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`cart-rail-${side}`} position={[side * 0.43, 0.75, 0]} castShadow>
      <boxGeometry args={[0.06, 0.2, 1.25]} />
      <meshStandardMaterial color={CART_WOOD_DARK} roughness={0.9} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`cart-board-${side}`} position={[0, 0.75, side * 0.61]} castShadow>
      <boxGeometry args={[0.92, 0.2, 0.06]} />
      <meshStandardMaterial color={CART_WOOD_DARK} roughness={0.9} />
    </mesh>)}
    <mesh position={[0, 0.7, -0.1]} castShadow>
      <boxGeometry args={[0.78, 0.07, 0.34]} />
      <meshStandardMaterial color="#c99a68" roughness={0.9} />
    </mesh>

    {[[-0.34, -0.5], [0.34, -0.5], [-0.34, 0.5], [0.34, 0.5]].map(([x, z]) => <mesh key={`canopy-post-${x}-${z}`} position={[x, 1.06, z]} castShadow>
      <cylinderGeometry args={[0.032, 0.038, 0.62, 6]} />
      <meshStandardMaterial color={CART_WOOD_DARK} roughness={0.92} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`canopy-roof-${side}`} position={[0, 1.44, side * 0.26]} rotation={[side * 0.36, 0, 0]} castShadow>
      <boxGeometry args={[1.06, 0.05, 0.7]} />
      <meshStandardMaterial color={CART_WOOD} roughness={0.88} />
    </mesh>)}
    <mesh position={[0, 1.55, 0]} castShadow>
      <boxGeometry args={[1.1, 0.05, 0.12]} />
      <meshStandardMaterial color={CART_WOOD_DARK} roughness={0.85} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`canopy-valance-${side}`} position={[0, 1.33, side * 0.62]}>
      <boxGeometry args={[1.02, 0.12, 0.02]} />
      <meshStandardMaterial color={CART_CLOTH} roughness={0.9} />
    </mesh>)}

    {[-0.3, 0.3].map((x) => <mesh key={`cart-shaft-${x}`} position={[x, 0.46, 1.08]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.035, 0.042, 1.05, 6]} />
      <meshStandardMaterial color={CART_WOOD_DARK} roughness={0.92} />
    </mesh>)}
  </group>;
}
