'use client';

/**
 * 金城町石疊道的石板步道本體。
 *
 * 從「金城町石疊道」木牌旁的水平前庭往西南的開闊草地鋪 8m，
 * 再從西側端點朝草地內側直角轉彎續鋪 7m，形成 L 型的琉球石灰岩古道。
 * 每一列鋪 3～4 塊不等寬的低對比石板，列與列重疊、底下有連續石基座，
 * 兩側由收邊石一路收乾淨；轉角、起點與終點各有一座圓形石台。
 * 石板排列、石燈籠與小石塊的位置全部來自
 * `features/okinawa/engine/kinjoStonePath`，場景只負責把同一份資料畫出來。
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { KINJO_STONE_PATH } from '../../../../../data/okinawa/kinjoStonePath';
import {
  KINJO_STONE_PATH_LAYOUT,
  type KinjoStoneLantern,
  type KinjoStoneSlab,
} from '../../../../../features/okinawa/engine/kinjoStonePath';
import { KINJO_STONE_PATH_LANDINGS } from '../../../../../features/okinawa/engine/kinjoStonePathProfile';
import { markSharedMaterials } from '../../../../../utils/threeResources';

const TONES = KINJO_STONE_PATH.stoneColors.map((color) => new THREE.MeshStandardMaterial({
  color,
  roughness: 0.98,
  metalness: 0,
  flatShading: true,
}));
const JOINT = new THREE.MeshStandardMaterial({
  color: '#a89f8e',
  roughness: 1,
  metalness: 0,
  flatShading: true,
});
markSharedMaterials([...TONES, JOINT]);

/** 圓形石台上的放射狀石板（不超出石台半徑）。 */
const LANDING_STONES = [
  { dx: 0, dz: 0, width: 1.05, depth: 0.8, yaw: 0.12, tone: 0 },
  { dx: -0.62, dz: 0.34, width: 0.7, depth: 0.58, yaw: -0.42, tone: 1 },
  { dx: 0.6, dz: 0.38, width: 0.72, depth: 0.56, yaw: 0.48, tone: 2 },
  { dx: -0.58, dz: -0.46, width: 0.74, depth: 0.6, yaw: 0.62, tone: 3 },
  { dx: 0.6, dz: -0.44, width: 0.68, depth: 0.6, yaw: -0.58, tone: 1 },
] as const;

/** 和風石燈籠：基座、竿、火袋與四角笠。 */
function StoneLantern({ lantern }: { lantern: KinjoStoneLantern }) {
  const { baseWidth, baseHeight, capWidth, height } = KINJO_STONE_PATH.lanterns;
  return <group position={[lantern.x, 0, lantern.z]}>
    <mesh position={[0, baseHeight / 2, 0]} material={JOINT} castShadow receiveShadow>
      <boxGeometry args={[baseWidth, baseHeight, baseWidth]} />
    </mesh>
    <mesh position={[0, (baseHeight + height) / 2, 0]} material={TONES[2]} castShadow>
      <boxGeometry args={[capWidth * 0.55, height - baseHeight, capWidth * 0.55]} />
    </mesh>
    <mesh position={[0, height, 0]} material={TONES[1]}>
      <boxGeometry args={[capWidth * 0.5, 0.14, capWidth * 0.5]} />
    </mesh>
    <mesh position={[0, height + 0.12, 0]} rotation={[0, Math.PI / 4, 0]} material={TONES[0]} castShadow>
      <coneGeometry args={[capWidth * 0.95, 0.18, 4]} />
    </mesh>
  </group>;
}

/** 每塊石板用不規則多邊形擠出，避免整齊的長方形接縫排成棋盤格。 */
function KinjoSlab({ slab }: { slab: KinjoStoneSlab }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    slab.outline.forEach((point, index) => {
      if (index === 0) shape.moveTo(point.x, point.z);
      else shape.lineTo(point.x, point.z);
    });
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: slab.thickness, bevelEnabled: false, steps: 1 });
  }, [slab]);
  return <group position={[slab.x, slab.topY, slab.z]} rotation={[0, slab.yaw, 0]}>
    <mesh geometry={geometry} material={TONES[slab.tone]} castShadow receiveShadow />
  </group>;
}

export function KinjoStonePath() {
  const { slabs, bases, curbs, rocks, lanterns } = KINJO_STONE_PATH_LAYOUT;
  return <group>
    {bases.map((base, index) => base.topY > 0.01 ? <mesh
      key={`kinjo-base-${index}`}
      position={[base.x, base.topY / 2, base.z]}
      rotation={[0, base.yaw, 0]}
      material={JOINT}
      receiveShadow
    >
      <boxGeometry args={[base.width, base.topY, base.depth]} />
    </mesh> : null)}
    {slabs.map((slab) => <KinjoSlab key={slab.id} slab={slab} />)}
    {curbs.map((curb, index) => <mesh
      key={`kinjo-curb-${index}`}
      position={[curb.x, curb.topY / 2, curb.z]}
      rotation={[0, curb.yaw, 0]}
      material={TONES[2]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[curb.width, curb.topY, curb.length]} />
    </mesh>)}
    {KINJO_STONE_PATH_LANDINGS.map((landing) => <group key={`kinjo-landing-${landing.id}`} position={[landing.x, 0, landing.z]}>
      <mesh position={[0, Math.max(0.002, landing.y - 0.05) / 2, 0]} material={TONES[2]} receiveShadow>
        <cylinderGeometry args={[landing.radius, landing.radius, Math.max(0.004, landing.y - 0.05), 28]} />
      </mesh>
      {LANDING_STONES.map((stone, index) => <mesh
        key={`kinjo-landing-stone-${landing.id}-${index}`}
        position={[stone.dx, landing.y - 0.025, stone.dz]}
        rotation={[0, stone.yaw, 0]}
        material={TONES[stone.tone]}
        receiveShadow
      >
        <boxGeometry args={[stone.width, 0.05, stone.depth]} />
      </mesh>)}
    </group>)}
    {rocks.map((rock, index) => <mesh
      key={`kinjo-rock-${index}`}
      position={[rock.x, rock.scale * 0.55, rock.z]}
      rotation={[0, rock.yaw, 0]}
      material={TONES[index % TONES.length]}
      castShadow
      receiveShadow
    >
      <dodecahedronGeometry args={[rock.scale, 0]} />
    </mesh>)}
    {lanterns.map((lantern, index) => <StoneLantern key={`kinjo-lantern-${index}`} lantern={lantern} />)}
  </group>;
}

export default KinjoStonePath;
