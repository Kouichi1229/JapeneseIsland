"use client";

/**
 * 京都・音羽古寺：山坡綠林參道 → 朱紅仁王門（屋簷下不掛巨型燈籠）→
 * 懸空木造「清水舞台」（巨型木柱結構支撐）＋右側下方「音羽三泉」＋楓樹林。
 *
 * 這座古剎沒有雷門、仲見世通與寶藏門：參道兩側是楓樹林，原寶藏門柱位改成
 * 一對青銅燈籠。舞台與三泉讀 `TEMPLE_SIGNATURE_LAYOUT`，本堂基壇與鐘樓高台
 * 走面共用 `TempleTerrace`，尺寸全部來自資料層。
 */
import {
  KYOTO_TEMPLE_LAYOUT as L,
  TEMPLE_GROUP_FOLIAGE,
  TEMPLE_RIM_FOREST,
} from "@/data/culture/templeGroups";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";
import { TEMPLE_SIGNATURE_MATERIALS as S } from "./templeSignatureMaterials";
import TempleGroupHall from "./TempleGroupHall";
import TempleTreeRow from "./TempleGroupTrees";
import { BellTerrace, HondoPodium, StoneBellTower } from "./TempleTerrace";
import TempleOtowaStage from "./TempleOtowaStage";

/** 朱紅仁王門：雙柱石基座＋黑瓦屋頂，門內兩側各立一尊仁王像。 */
function NioGate() {
  const G = L.gate;
  return <group name="kyoto-nio-gate" position={[G.x, 0, G.z]}>
    {[-1, 1].map((side) => <group key={`kyoto-gate-pillar-${side}`} position={[0, 0, side * G.pillarZ]}>
      <mesh position={[0, G.baseHeight / 2, 0]} material={M.rim} castShadow>
        <cylinderGeometry args={[G.baseRadius, G.baseRadius * 1.12, G.baseHeight, 8]} />
      </mesh>
      <mesh position={[0, G.baseHeight + G.pillarHeight / 2, 0]} material={M.vermilion} castShadow>
        <cylinderGeometry args={[G.pillarRadius, G.pillarRadius * 1.06, G.pillarHeight, 10]} />
      </mesh>
      <mesh position={[0, G.baseHeight + G.pillarHeight + 0.11, 0]} material={M.vermilionDark}>
        <boxGeometry args={[0.78, 0.22, 0.78]} />
      </mesh>
    </group>)}
    {/* 貫與虹梁：這道門沒有巨型燈籠，只有素木額枋 */}
    <mesh position={[0, G.lintelY, 0]} material={M.vermilion} castShadow>
      <boxGeometry args={[0.26, 0.3, G.pillarZ * 2 + 0.7]} />
    </mesh>
    <mesh position={[0, G.beamY, 0]} material={M.beam} castShadow>
      <boxGeometry args={[0.3, 0.2, G.pillarZ * 2 + 0.9]} />
    </mesh>
    <group position={[0, G.roofY, 0]}>
      <mesh material={M.tile} castShadow>
        <boxGeometry args={[G.roofDepth, 0.18, G.roofLength]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} material={M.tile}>
        <boxGeometry args={[G.roofDepth * 0.8, 0.16, G.roofLength * 0.82]} />
      </mesh>
      <mesh position={[0, 0.3, 0]} material={M.tile}>
        <boxGeometry args={[G.roofDepth * 0.58, 0.15, G.roofLength * 0.62]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={M.tileRidge}>
        <boxGeometry args={[0.46, 0.2, G.roofLength * 0.94]} />
      </mesh>
    </group>
    {/* 仁王像：門柱外側的草叢前，玩家走在參道上不會撞到 */}
    {[-1, 1].map((side) => <group key={`kyoto-nio-${side}`} position={[G.nioInset, 0, side * (G.pillarZ + 0.62)]}>
      <mesh position={[0, 0.16, 0]} material={M.rim} receiveShadow>
        <boxGeometry args={[0.66, 0.32, 0.66]} />
      </mesh>
      <mesh position={[0, 0.32 + G.nioHeight * 0.35, 0]} material={M.darkWood} castShadow>
        <boxGeometry args={[0.42, G.nioHeight * 0.7, 0.34]} />
      </mesh>
      <mesh position={[0, 0.32 + G.nioHeight * 0.85, 0]} material={M.wood} castShadow>
        <sphereGeometry args={[0.17, 10, 8]} />
      </mesh>
      <mesh position={[0, 0.32 + G.nioHeight * 0.58, 0.2]} material={M.darkWood}>
        <boxGeometry args={[0.1, 0.34, 0.12]} />
      </mesh>
    </group>)}
  </group>;
}

/** 青銅燈籠：八角石基座＋青銅火袋（和紙透光）＋寶珠頂。 */
function BronzeLantern({ spot }: { spot: { x: number; z: number; height: number } }) {
  const h = spot.height;
  return <group name="kyoto-bronze-lantern" position={[spot.x, 0, spot.z]}>
    <mesh position={[0, 0.14, 0]} material={S.stoneDark} castShadow>
      <cylinderGeometry args={[0.3, 0.36, 0.28, 8]} />
    </mesh>
    <mesh position={[0, 0.28 + h * 0.26, 0]} material={S.bronzeDark} castShadow>
      <cylinderGeometry args={[0.1, 0.13, h * 0.52, 6]} />
    </mesh>
    <mesh position={[0, h * 0.72, 0]} material={M.lanternPaper}>
      <cylinderGeometry args={[0.26, 0.24, 0.36, 8]} />
    </mesh>
    <mesh position={[0, h * 0.72 - 0.22, 0]} material={S.bronze} castShadow>
      <cylinderGeometry args={[0.3, 0.28, 0.08, 8]} />
    </mesh>
    <mesh position={[0, h * 0.72 + 0.22, 0]} material={S.bronzeDark} castShadow>
      <cylinderGeometry args={[0.08, 0.36, 0.2, 8]} />
    </mesh>
    <mesh position={[0, h * 0.72 + 0.36, 0]} material={S.bronze}>
      <sphereGeometry args={[0.08, 8, 6]} />
    </mesh>
  </group>;
}

export default function KyotoTempleGroup() {
  return <group name="temple-group-kyoto">
    <TempleTreeRow trees={[...L.maples, ...TEMPLE_RIM_FOREST]} palette={TEMPLE_GROUP_FOLIAGE.kyoto} />
    <NioGate />
    {L.lanterns.map((spot) => <BronzeLantern key={`kyoto-lantern-${spot.z}`} spot={spot} />)}
    <TempleOtowaStage />
    <HondoPodium />
    <TempleGroupHall spec={L.hall} name="kyoto-hondo" />
    <BellTerrace />
    <StoneBellTower />
  </group>;
}
