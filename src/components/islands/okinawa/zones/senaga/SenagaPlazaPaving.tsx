'use client';

/**
 * 瀬長島海濱觀景廣場的整齊鋪面。
 *
 * 以一條筆直寬闊的「海風中央大道」串起白色露台商店街與右側大廣場；
 * 大道兩側有深色緣石收邊，廣場內陸側再以低矮花圃分隔帶收邊，
 * 原本零碎、斜交的窄石板與三角形草皮全部消失。
 */
import {
  SENAGA_PLAZA_AVENUE,
  SENAGA_PLAZA_PLANTER_BANDS,
} from '../../../../../data/okinawa/senagaPlazaAvenue';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { Hibiscus, PalmTree } from '../../okinawaModels';

function PlanterBand({ band }: { band: typeof SENAGA_PLAZA_PLANTER_BANDS[number] }) {
  const plants = [-band.width / 2 + 1.0, 0, band.width / 2 - 1.0];
  return <group position={[band.x, 0, band.z]}>
    <mesh position={[0, band.wallHeight / 2, 0]} material={M.stone} castShadow receiveShadow>
      <boxGeometry args={[band.width, band.wallHeight, band.depth]} />
    </mesh>
    <mesh position={[0, band.wallHeight + 0.01, 0]} material={M.leaf}>
      <boxGeometry args={[band.width - 0.16, 0.08, band.depth - 0.16]} />
    </mesh>
    {plants.map((x, index) => <Hibiscus key={`planter-hibiscus-${index}`} position={[x, band.wallHeight + 0.03, 0]} scale={0.55} />)}
    <PalmTree position={[band.width / 2 - 0.3, band.wallHeight, 0]} scale={0.48} />
    <PalmTree position={[-band.width / 2 + 0.3, band.wallHeight, 0]} scale={0.42} />
  </group>;
}

export function SenagaPlazaPaving() {
  const avenue = SENAGA_PLAZA_AVENUE;
  const halfDepth = avenue.depth / 2;
  return <group>
    <mesh position={[avenue.x, 0.011, avenue.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight} receiveShadow>
      <planeGeometry args={[avenue.width, avenue.depth]} />
    </mesh>
    <mesh position={[avenue.x, 0.013, avenue.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.sandLight} receiveShadow>
      <planeGeometry args={[avenue.width - 0.24, avenue.depth - 0.24]} />
    </mesh>
    {[-1, 1].map((side) => <mesh
      key={`avenue-curb-${side}`}
      position={[avenue.x, 0.016, avenue.z + side * (halfDepth - avenue.curb / 2)]}
      rotation={[-Math.PI / 2, 0, 0]}
      material={M.stoneDark}
      receiveShadow
    >
      <planeGeometry args={[avenue.width, avenue.curb]} />
    </mesh>)}
    {/* 中央軸線的淺色導覽石帶：從露台前一路指向海景白框與幸福鐘 */}
    <mesh position={[avenue.x, 0.018, avenue.z]} rotation={[-Math.PI / 2, 0, 0]} material={M.stone}>
      <planeGeometry args={[avenue.width - 1.2, 0.26]} />
    </mesh>
    {SENAGA_PLAZA_PLANTER_BANDS.map((band) => <PlanterBand key={band.id} band={band} />)}
  </group>;
}

export default SenagaPlazaPaving;
