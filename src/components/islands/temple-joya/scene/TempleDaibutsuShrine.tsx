"use client";

/**
 * 奈良・大佛古寺：大本堂前的「青銅大佛像」＋「大佛鼻孔木柱」。
 *
 * 大佛站在蓮華座上，旁邊立著一根木柱，柱身開了一個與大佛鼻孔同樣大的洞；
 * 鑽過木柱是這座古剎的招牌祈福。座標一律讀 `TEMPLE_SIGNATURE_LAYOUT`。
 */
import { TEMPLE_SIGNATURE_LAYOUT as L } from "@/data/culture/templeSignature";
import { TEMPLE_SIGNATURE_MATERIALS as S } from "./templeSignatureMaterials";

export default function TempleDaibutsuShrine() {
  const buddha = L.daibutsu;
  const pillar = L.pillar;
  const scale = buddha.height / 2;
  return <group name="temple-daibutsu-shrine">
    <group position={[buddha.x, 0, buddha.z]} scale={[scale, scale, scale]}>
      {/* 蓮華座 */}
      <mesh position={[0, 0.11, 0]} material={S.bronzeBase} castShadow receiveShadow>
        <cylinderGeometry args={[buddha.baseRadius, buddha.baseRadius + 0.06, 0.22, 8]} />
      </mesh>
      <mesh position={[0, 0.26, 0]} material={S.bronzeDark} castShadow>
        <cylinderGeometry args={[buddha.baseRadius - 0.08, buddha.baseRadius, 0.1, 8]} />
      </mesh>
      {/* 佛身與雙肩 */}
      <mesh position={[0, 0.78, 0]} material={S.bronze} castShadow>
        <cylinderGeometry args={[0.26, 0.4, 1.02, 8]} />
      </mesh>
      <mesh position={[0, 1.24, 0]} material={S.bronze} castShadow>
        <boxGeometry args={[0.66, 0.16, 0.3]} />
      </mesh>
      {/* 合掌的雙手 */}
      <mesh position={[0, 1.0, 0.24]} material={S.bronzeDark} castShadow>
        <boxGeometry args={[0.24, 0.3, 0.12]} />
      </mesh>
      {/* 頭部、螺髮與光背 */}
      <mesh position={[0, 1.46, 0]} material={S.bronze} castShadow>
        <sphereGeometry args={[0.23, 10, 8]} />
      </mesh>
      <mesh position={[0, 1.64, 0]} material={S.bronzeDark}>
        <sphereGeometry args={[0.09, 8, 6]} />
      </mesh>
      <mesh position={[0, 1.4, -0.18]} material={S.halo}>
        <torusGeometry args={[0.38, 0.035, 6, 16]} />
      </mesh>
    </group>

    {/* 大佛鼻孔木柱：柱身開洞，鑽過去祈求平安 */}
    <group position={[pillar.x, 0, pillar.z]}>
      <mesh position={[0, 0.04, 0]} material={S.stone} receiveShadow>
        <cylinderGeometry args={[0.3, 0.32, 0.08, 8]} />
      </mesh>
      <mesh position={[0, pillar.height / 2, 0]} material={S.wood} castShadow>
        <cylinderGeometry args={[pillar.radius, pillar.radius, pillar.height, 8]} />
      </mesh>
      <mesh position={[0, pillar.height * 0.58, pillar.radius * 0.62]} material={S.woodDark}>
        <boxGeometry args={[pillar.radius * 1.1, pillar.radius * 1.1, 0.05]} />
      </mesh>
      <mesh position={[0, pillar.height + 0.05, 0]} material={S.woodDark} castShadow>
        <cylinderGeometry args={[pillar.radius + 0.06, pillar.radius + 0.06, 0.1, 8]} />
      </mesh>
    </group>
  </group>;
}
