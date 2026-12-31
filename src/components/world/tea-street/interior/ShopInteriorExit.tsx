'use client';

/**
 * 店內門口出口：地面金色光圈＋上下浮動的金色 ▼ 箭頭。
 *
 * 玩家走進光圈（`shopExitReached`）或直接點箭頭／光圈都會走出店面；
 * 答完該店題目後光圈與箭頭會亮起來，提示玩家可以回茶屋街了。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  SHOP_EXIT_PORTAL,
  shopExitArrowOffset,
  shopExitPoint,
} from '../../../../features/world/engine/teaStreetShopExit';
import type { ShopInteriorId } from '../../../../features/world/engine/teaStreetShopInteriors';

export default function ShopInteriorExit({
  shopId,
  highlight = false,
  onExit,
}: {
  shopId: ShopInteriorId;
  /** 答完該店題目後高亮，光圈與箭頭一起亮起來。 */
  highlight?: boolean;
  onExit?: () => void;
}) {
  const arrow = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const [x, z] = shopExitPoint(shopId);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (arrow.current) arrow.current.position.y = SHOP_EXIT_PORTAL.arrowBaseY + shopExitArrowOffset(t);
    if (ring.current) {
      const pulse = 1 + Math.sin(t * 2.4) * (highlight ? 0.14 : 0.06);
      ring.current.scale.setScalar(pulse);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = highlight ? 0.92 : 0.62;
    }
  });

  const tap = onExit ? (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    onExit();
  } : undefined;
  const hover = onExit ? () => { document.body.style.cursor = 'pointer'; } : undefined;
  const leave = onExit ? () => { document.body.style.cursor = 'auto'; } : undefined;

  return <group position={[x, 0, z]}>
    <mesh ref={ring} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} onClick={tap} onPointerOver={hover} onPointerOut={leave}>
      <ringGeometry args={[SHOP_EXIT_PORTAL.ringInner, SHOP_EXIT_PORTAL.ringOuter, 40]} />
      <meshBasicMaterial color={SHOP_EXIT_PORTAL.color} transparent opacity={0.62} depthWrite={false} toneMapped={false} />
    </mesh>
    {/* 光圈外圈的柔光：踩進光圈前也看得到出口在哪。 */}
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[SHOP_EXIT_PORTAL.triggerRadius, 32]} />
      <meshBasicMaterial color={SHOP_EXIT_PORTAL.color} transparent opacity={highlight ? 0.2 : 0.1} depthWrite={false} toneMapped={false} />
    </mesh>
    {/* 可點擊的出口熱區：點光圈中央也能走出店面。 */}
    <mesh position={[0, 0.6, 0]} onClick={tap} onPointerOver={hover} onPointerOut={leave}>
      <cylinderGeometry args={[SHOP_EXIT_PORTAL.ringOuter, SHOP_EXIT_PORTAL.ringOuter, 1.2, 12]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
    <group ref={arrow} position={[0, SHOP_EXIT_PORTAL.arrowBaseY, 0]} onClick={tap} onPointerOver={hover} onPointerOut={leave}>
      <mesh rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.16, 0.3, 4]} />
        <meshStandardMaterial
          color={SHOP_EXIT_PORTAL.color}
          emissive={SHOP_EXIT_PORTAL.emissive}
          emissiveIntensity={SHOP_EXIT_PORTAL.emissiveIntensity}
          roughness={0.35}
          metalness={0.2}
        />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.18, 8]} />
        <meshStandardMaterial
          color={SHOP_EXIT_PORTAL.color}
          emissive={SHOP_EXIT_PORTAL.emissive}
          emissiveIntensity={SHOP_EXIT_PORTAL.emissiveIntensity * 0.7}
          roughness={0.4}
          metalness={0.2}
        />
      </mesh>
    </group>
  </group>;
}
