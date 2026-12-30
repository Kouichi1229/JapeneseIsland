'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { KINJO_STONE_PATH } from '../../../../../../data/okinawa/kinjoStonePath';
import {
  KINJO_STONE_PATH_LAYOUT,
  type KinjoStoneLantern,
} from '../../../../../../features/okinawa/engine/kinjoStonePath';
import { KINJO_MATS } from './kinjoMaterials';

/** 和風石燈籠：基座、竿、火袋與四角笠。 */
export function StoneLantern({ lantern }: { lantern: KinjoStoneLantern }) {
  const { baseWidth, baseHeight, capWidth, height } = KINJO_STONE_PATH.lanterns;
  return <group position={[lantern.x, 0, lantern.z]}>
    <mesh position={[0, baseHeight / 2, 0]} material={KINJO_MATS.limestoneDark} castShadow receiveShadow>
      <boxGeometry args={[baseWidth, baseHeight, baseWidth]} />
    </mesh>
    <mesh position={[0, (baseHeight + height) / 2, 0]} material={KINJO_MATS.limestone} castShadow>
      <boxGeometry args={[capWidth * 0.55, height - baseHeight, capWidth * 0.55]} />
    </mesh>
    <mesh position={[0, height, 0]} material={KINJO_MATS.curb}>
      <boxGeometry args={[capWidth * 0.5, 0.14, capWidth * 0.5]} />
    </mesh>
    <mesh position={[0, height + 0.12, 0]} rotation={[0, Math.PI / 4, 0]} material={KINJO_MATS.slabs[0]} castShadow>
      <coneGeometry args={[capWidth * 0.95, 0.18, 4]} />
    </mesh>
  </group>;
}

/** 步道兩側的天然小石塊與四座石燈籠。 */
export function KinjoPathProps() {
  const { rocks, lanterns } = KINJO_STONE_PATH_LAYOUT;
  const rockGeometry = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  useEffect(() => () => rockGeometry.dispose(), [rockGeometry]);
  return <group>
    {rocks.map((rock, index) => <mesh
      key={`kinjo-rock-${index}`}
      position={[rock.x, rock.scale * 0.55, rock.z]}
      rotation={[0, rock.yaw, 0]}
      scale={[rock.scale, rock.scale, rock.scale]}
      geometry={rockGeometry}
      material={KINJO_MATS.slabs[index % KINJO_MATS.slabs.length]}
      castShadow
      receiveShadow
    />)}
    {lanterns.map((lantern, index) => <StoneLantern key={`kinjo-lantern-${index}`} lantern={lantern} />)}
  </group>;
}
