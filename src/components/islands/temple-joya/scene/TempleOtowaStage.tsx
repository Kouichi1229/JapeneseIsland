"use client";

/**
 * 京都・音羽古寺：懸空木造「清水舞台」＋屋簷下的「音羽三泉」。
 *
 * 舞台從大本堂正面懸出，靠四根高柱撐在玩家頭頂之上，所以石板參道與石階淨寬
 * 完全不受影響；三泉並排在大本堂正面南側的空地，玩家走近就能選一瓢飲水祈福。
 * 座標一律讀 `TEMPLE_SIGNATURE_LAYOUT`。
 */
import { TEMPLE_SIGNATURE_LAYOUT as L } from "@/data/culture/templeSignature";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";
import { TEMPLE_SIGNATURE_MATERIALS as S } from "./templeSignatureMaterials";

const STAGE_PILLARS: ReadonlyArray<readonly [number, number]> = [
  [-L.otowaStage.halfWidth, -L.otowaStage.halfDepth + 0.16],
  [-L.otowaStage.halfWidth, L.otowaStage.halfDepth - 0.16],
  [L.otowaStage.halfWidth, -L.otowaStage.halfDepth + 0.16],
  [L.otowaStage.halfWidth, L.otowaStage.halfDepth - 0.16],
];

export default function TempleOtowaStage() {
  const stage = L.otowaStage;
  return <group name="temple-otowa-stage">
    {/* 舞台底板：懸在大本堂正面，底面在玩家頭頂之上 */}
    <mesh position={[stage.x, stage.deckY, stage.z]} material={S.wood} castShadow receiveShadow>
      <boxGeometry args={[stage.halfWidth * 2, stage.thickness, stage.halfDepth * 2]} />
    </mesh>
    {/* 懸造工法的高柱：四根木柱從島面撐起整座舞台 */}
    {STAGE_PILLARS.map(([dx, dz], index) => <mesh
      key={`otowa-stage-pillar-${index}`}
      position={[stage.x + dx, stage.deckY / 2, stage.z + dz]}
      material={S.woodDark}
      castShadow
    >
      <cylinderGeometry args={[stage.pillarRadius * 0.75, stage.pillarRadius, stage.deckY, 6]} />
    </mesh>)}
    {/* 舞台欄杆：正面與兩側，遊客站在上面眺望的音羽山景 */}
    {[-1, 1].map((side) => <mesh
      key={`otowa-stage-rail-${side}`}
      position={[stage.x + side * stage.halfWidth, stage.deckY + stage.railHeight / 2 + stage.thickness / 2, stage.z]}
      material={M.vermilion}
      castShadow
    >
      <boxGeometry args={[0.06, stage.railHeight, stage.halfDepth * 2]} />
    </mesh>)}
    <mesh
      position={[stage.x, stage.deckY + stage.railHeight / 2 + stage.thickness / 2, stage.z - stage.halfDepth]}
      material={M.vermilion}
      castShadow
    >
      <boxGeometry args={[stage.halfWidth * 2, stage.railHeight, 0.06]} />
    </mesh>
    {/* 舞台屋頂：黑瓦小庇，把舞台收在大本堂的下簷之下 */}
    <mesh position={[stage.x, stage.deckY + 1.16, stage.z]} material={M.tile} castShadow>
      <boxGeometry args={[stage.halfWidth * 2 + 0.5, 0.12, stage.halfDepth * 2 + 0.5]} />
    </mesh>
    <mesh position={[stage.x, stage.deckY + 1.24, stage.z]} material={M.tileRidge}>
      <boxGeometry args={[stage.halfWidth * 2 + 0.2, 0.08, stage.halfDepth * 2 + 0.2]} />
    </mesh>

    {/* 音羽三泉：三道泉水各有一個石泉與一泓清水 */}
    {L.otowaSprings.map((spring, index) => <group key={`otowa-spring-${spring.id}`} position={[spring.x, 0, spring.z]}>
      <mesh position={[0, 0.17, 0]} material={S.stone} castShadow receiveShadow>
        <cylinderGeometry args={[0.44, 0.5, 0.34, 8]} />
      </mesh>
      <mesh position={[0, 0.33, 0]} material={S.water}>
        <cylinderGeometry args={[0.34, 0.34, 0.06, 8]} />
      </mesh>
      <mesh position={[0, 0.62, 0]} material={S.stoneDark} castShadow>
        <boxGeometry args={[0.1, 0.52, 0.1]} />
      </mesh>
      <mesh position={[0, 0.92, 0]} material={S.stoneDark} castShadow>
        <boxGeometry args={[0.34, 0.16, 0.06]} />
      </mesh>
      <mesh position={[0, 0.46, 0.3]} material={S.blooms[index % S.blooms.length]}>
        <sphereGeometry args={[0.11, 8, 6]} />
      </mesh>
    </group>)}
  </group>;
}
