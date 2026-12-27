'use client';

/**
 * 瀬長島海濱觀景大廣場的整齊收邊。
 *
 * 廣場主體由 `SenagaPlaza` 鋪成 28m × 24m 的方正淺暖沙色石材平面；
 * 本檔補上內陸側的低矮花圃分隔帶，把廣場與草皮整齊切開，
 * 原本零碎、斜交的窄石板與三角形草皮全部消失。
 */
import { SENAGA_PLAZA_PLANTER_BANDS } from '../../../../../data/okinawa/senagaPlazaAvenue';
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
  return <group>
    {SENAGA_PLAZA_PLANTER_BANDS.map((band) => <PlanterBand key={band.id} band={band} />)}
  </group>;
}

export default SenagaPlazaPaving;
