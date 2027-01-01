"use client";

/**
 * ② 常香爐：八角青銅底座＋雙耳香爐鼎，上方持續飄出柔和半透明白色香煙。
 *
 * 香煙粒子以固定數量的低面數球體上升、放大、循環，
 * 全程只改 `position`／`scale`，不在 render loop 內建立新物件或新材質。
 */
import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { TEMPLE_CENSER } from "@/data/culture/templeIsland";
import { templeLabel } from "@/data/culture/templeIslandCopy";
import { useI18nOrDefault } from "@/i18n";
import { WORLD_FLOAT_LABEL_CLASS } from "@/components/world/WorldFloatLabel";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";

const C = TEMPLE_CENSER;
/** 香煙起點：由爐蓋與寶珠鈕的高度推算，煙一定從爐口上方冒出、不會從鼎身內部穿出。 */
const SMOKE_BASE_Y = C.baseHeight + 0.1 + C.potHeight + 0.1 + C.lidHeight + 0.2;

function CenserSmoke() {
  const group = useRef<THREE.Group>(null);
  const seeds = useRef(
    Array.from({ length: C.smokeCount }, (_, index) => ({
      offset: index / C.smokeCount,
      drift: (index % 2 === 0 ? 1 : -1) * (0.12 + (index % 3) * 0.06),
    })),
  );

  useFrame(({ clock }) => {
    if (!group.current) return;
    const elapsed = clock.elapsedTime;
    group.current.children.forEach((child, index) => {
      const seed = seeds.current[index];
      const t = ((elapsed * 0.28 + seed.offset) % 1 + 1) % 1;
      const rise = C.smokeTopY - SMOKE_BASE_Y;
      child.position.set(
        Math.sin(elapsed * 0.8 + index) * 0.16 + seed.drift * t * 2.2,
        SMOKE_BASE_Y + t * rise,
        Math.cos(elapsed * 0.7 + index * 1.3) * 0.16 + seed.drift * t * 1.4,
      );
      const scale = 0.16 + t * 0.42;
      child.scale.setScalar(scale);
      child.rotation.y = elapsed * 0.35 + index;
    });
  });

  return <group ref={group}>
    {seeds.current.map((_, index) => <mesh key={`smoke-${index}`} material={M.smoke}>
      <icosahedronGeometry args={[1, 0]} />
    </mesh>)}
  </group>;
}

export default function TempleCenser() {
  const { locale } = useI18nOrDefault();
  const ears = [-1, 1];
  return <group position={[C.x, 0, C.z]}>
    {/* 八角青銅底座 */}
    <mesh position={[0, C.baseHeight / 2, 0]} material={M.bronzeBase} castShadow>
      <cylinderGeometry args={[C.baseRadius, C.baseRadius * 1.12, C.baseHeight, 8]} />
    </mesh>
    <mesh position={[0, C.baseHeight + 0.05, 0]} material={M.bronzeShine}>
      <cylinderGeometry args={[C.baseRadius * 0.86, C.baseRadius * 0.94, 0.1, 8]} />
    </mesh>
    {/* 香爐鼎 */}
    <mesh position={[0, C.baseHeight + 0.1 + C.potHeight / 2, 0]} material={M.bronze} castShadow>
      <cylinderGeometry args={[C.potRadius, C.potRadius * 0.82, C.potHeight, 8]} />
    </mesh>
    <mesh position={[0, C.baseHeight + 0.1 + C.potHeight, 0]} material={M.bronzeShine}>
      <cylinderGeometry args={[C.potRadius * 1.06, C.potRadius, 0.08, 8]} />
    </mesh>
    {/* 雙耳：左右各一只，貼在鼎身外側 */}
    {ears.map((side) => <mesh
      key={`ear-${side}`}
      position={[side * (C.potRadius + 0.06), C.baseHeight + 0.12 + C.potHeight, 0]}
      rotation={[0, 0, side * 0.24]}
      material={M.bronzeBase}
    >
      <boxGeometry args={[0.12, 0.42, 0.16]} />
    </mesh>)}
    {/* 爐蓋與寶珠鈕 */}
    <mesh position={[0, C.baseHeight + 0.1 + C.potHeight + 0.1 + C.lidHeight / 2, 0]} material={M.bronze}>
      <coneGeometry args={[C.potRadius * 1.02, C.lidHeight, 8]} />
    </mesh>
    <mesh position={[0, C.baseHeight + 0.1 + C.potHeight + 0.1 + C.lidHeight + 0.07, 0]} material={M.gold}>
      <sphereGeometry args={[0.09, 8, 6]} />
    </mesh>
    <CenserSmoke />
    <Html position={[0, SMOKE_BASE_Y + 0.9, 0]} center distanceFactor={18} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-temple`}>
        {templeLabel(locale, "censer")}
      </span>
    </Html>
  </group>;
}
