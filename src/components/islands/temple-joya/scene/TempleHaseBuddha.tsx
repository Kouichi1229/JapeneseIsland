"use client";

/**
 * 鎌倉・長谷古寺：露天「青銅大佛像」＋參道兩側盛開的「紫陽花（繡球花）」。
 *
 * 大佛坐在露天的石座上，沒有殿宇遮擋；參道兩側排滿藍紫色紫陽花叢，
 * 花叢落在既有石燈籠與松樹的碰撞帶上，不會擋住玩家走的石板參道。
 * 座標一律讀 `TEMPLE_SIGNATURE_LAYOUT`。
 */
import { TEMPLE_SIGNATURE_LAYOUT as L } from "@/data/culture/templeSignature";
import { TEMPLE_SIGNATURE_MATERIALS as S } from "./templeSignatureMaterials";

/** 每一叢紫陽花的花球：一個葉團配上三顆錯落的花球。 */
const BLOOM_OFFSETS: ReadonlyArray<readonly [number, number, number, number]> = [
  [0, 0.52, 0, 0],
  [-0.24, 0.44, 0.16, 1],
  [0.22, 0.46, -0.14, 2],
  [0.04, 0.62, 0.2, 3],
];

export default function TempleHaseBuddha() {
  const buddha = L.haseBuddha;
  const scale = buddha.height / 1.9;
  return <group name="temple-hase-buddha">
    <group position={[buddha.x, 0, buddha.z]} scale={[scale, scale, scale]}>
      {/* 露天的石座 */}
      <mesh position={[0, 0.14, 0]} material={S.stone} castShadow receiveShadow>
        <boxGeometry args={[buddha.baseHalfWidth * 2, 0.28, buddha.baseHalfDepth * 2]} />
      </mesh>
      <mesh position={[0, 0.32, 0]} material={S.stoneDark} castShadow>
        <boxGeometry args={[buddha.baseHalfWidth * 2 - 0.2, 0.1, buddha.baseHalfDepth * 2 - 0.16]} />
      </mesh>
      {/* 結跏趺坐的佛身 */}
      <mesh position={[0, 0.72, 0]} material={S.bronze} castShadow>
        <cylinderGeometry args={[0.34, 0.56, 0.72, 8]} />
      </mesh>
      <mesh position={[0, 1.06, 0]} material={S.bronze} castShadow>
        <boxGeometry args={[0.62, 0.14, 0.34]} />
      </mesh>
      <mesh position={[0, 0.86, 0.3]} material={S.bronzeDark} castShadow>
        <boxGeometry args={[0.36, 0.14, 0.16]} />
      </mesh>
      {/* 頭部與光背 */}
      <mesh position={[0, 1.32, 0]} material={S.bronze} castShadow>
        <sphereGeometry args={[0.22, 10, 8]} />
      </mesh>
      <mesh position={[0, 1.48, 0]} material={S.bronzeDark}>
        <sphereGeometry args={[0.08, 8, 6]} />
      </mesh>
      <mesh position={[0, 1.26, -0.16]} material={S.halo}>
        <torusGeometry args={[0.34, 0.03, 6, 16]} />
      </mesh>
    </group>

    {/* 參道兩側的紫陽花叢 */}
    {L.hydrangeas.map((bush, index) => <group key={`hase-hydrangea-${index}`} position={[bush.x, 0, bush.z]} scale={[bush.scale, bush.scale, bush.scale]}>
      <mesh position={[0, 0.3, 0]} material={S.leaf} castShadow>
        <sphereGeometry args={[0.42, 8, 6]} />
      </mesh>
      {BLOOM_OFFSETS.map(([dx, dy, dz, tone], bloomIndex) => <mesh
        key={`hase-hydrangea-${index}-bloom-${bloomIndex}`}
        position={[dx, dy, dz]}
        material={S.blooms[(tone + index) % S.blooms.length]}
        castShadow
      >
        <sphereGeometry args={[0.17, 8, 6]} />
      </mesh>)}
    </group>)}
  </group>;
}
