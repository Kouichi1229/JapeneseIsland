'use client';

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type * as THREE from 'three';
import type { ShirakawaNpc } from '../../../data/shirakawa/npcs';
import {
  SHIRAKAWA_INTERIOR_CAMERA,
  SHIRAKAWA_INTERIOR_SEATS,
  SHIRAKAWA_IRORI,
  SHIRAKAWA_ROOM,
} from '../../../features/shirakawa/engine/shirakawaInterior';
import { shirakawaNpcsForSpace } from '../../../features/shirakawa/engine/shirakawaNpcPlacement';
import { SHIRAKAWA_MATS as M } from './shirakawaPalette';
import ShirakawaInteriorExit from './ShirakawaInteriorExit';
import ShirakawaNpcActor from './npcs/ShirakawaNpcActor';

const HALF_W = SHIRAKAWA_ROOM.width / 2;
const HALF_D = SHIRAKAWA_ROOM.depth / 2;
const HOSTESS = shirakawaNpcsForSpace('interior')[0] ?? null;

/** 和田家室內圍爐裏座敷：固定安全機位、下沉式炭火與懸吊鐵鍋。 */
export default function ShirakawaInterior({
  onTalkNpc,
  onExitInterior,
}: {
  onTalkNpc?: (npc: ShirakawaNpc) => void;
  onExitInterior?: () => void;
}) {
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    const [x, y, z] = SHIRAKAWA_INTERIOR_CAMERA.position;
    const [tx, ty, tz] = SHIRAKAWA_INTERIOR_CAMERA.target;
    camera.position.set(x, y, z);
    (camera as THREE.PerspectiveCamera).fov = SHIRAKAWA_INTERIOR_CAMERA.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(tx, ty, tz);
  }, [camera]);

  const iroriHalf = SHIRAKAWA_IRORI.size / 2;
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.tatami} receiveShadow>
      <planeGeometry args={[SHIRAKAWA_ROOM.width, SHIRAKAWA_ROOM.depth]} />
    </mesh>
    {Array.from({ length: 6 }, (_, index) => (
      <mesh key={`tatami-seam-${index}`} position={[-HALF_W + 0.83 + index * 1.66, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.tatamiTrim}>
        <planeGeometry args={[0.03, SHIRAKAWA_ROOM.depth]} />
      </mesh>
    ))}
    <mesh position={[0, SHIRAKAWA_ROOM.height / 2, -HALF_D]} material={M.plasterWall} receiveShadow>
      <boxGeometry args={[SHIRAKAWA_ROOM.width, SHIRAKAWA_ROOM.height, 0.2]} />
    </mesh>
    <mesh position={[0, SHIRAKAWA_ROOM.height / 2, HALF_D]} material={M.plasterWall} receiveShadow>
      <boxGeometry args={[SHIRAKAWA_ROOM.width, SHIRAKAWA_ROOM.height, 0.2]} />
    </mesh>
    {[-HALF_W, HALF_W].map((x) => (
      <mesh key={`interior-wall-${x}`} position={[x, SHIRAKAWA_ROOM.height / 2, 0]} material={M.plasterWall} receiveShadow>
        <boxGeometry args={[0.2, SHIRAKAWA_ROOM.height, SHIRAKAWA_ROOM.depth]} />
      </mesh>
    ))}
    <mesh position={[0, SHIRAKAWA_ROOM.height, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.woodDark}>
      <planeGeometry args={[SHIRAKAWA_ROOM.width, SHIRAKAWA_ROOM.depth]} />
    </mesh>
    {[-2.6, 0, 2.6].map((z) => (
      <mesh key={`ceiling-beam-${z}`} position={[0, SHIRAKAWA_ROOM.height - 0.16, z]} material={M.beam} castShadow>
        <boxGeometry args={[SHIRAKAWA_ROOM.width, 0.22, 0.24]} />
      </mesh>
    ))}
    {[-2.4, 2.4].map((x) => (
      <mesh key={`shoji-${x}`} position={[x, 1.35, -HALF_D + 0.14]}>
        <planeGeometry args={[2.4, 1.6]} />
        <meshStandardMaterial color="#f6efdd" emissive="#ffd9a0" emissiveIntensity={0.3} roughness={0.85} />
      </mesh>
    ))}
    <group position={[SHIRAKAWA_IRORI.x, 0, SHIRAKAWA_IRORI.z]}>
      <mesh position={[0, -SHIRAKAWA_IRORI.depth / 2, 0]} material={M.ash}>
        <boxGeometry args={[SHIRAKAWA_IRORI.size, SHIRAKAWA_IRORI.depth, SHIRAKAWA_IRORI.size]} />
      </mesh>
      {[[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dz]) => (
        <mesh key={`irori-rim-${dx}-${dz}`} position={[dx * (iroriHalf + 0.09), SHIRAKAWA_IRORI.rimHeight / 2, dz * (iroriHalf + 0.09)]} material={M.beam} castShadow>
          <boxGeometry args={[dx === 0 ? SHIRAKAWA_IRORI.size + 0.36 : 0.18, SHIRAKAWA_IRORI.rimHeight, dz === 0 ? SHIRAKAWA_IRORI.size + 0.36 : 0.18]} />
        </mesh>
      ))}
      <mesh position={[0, 0.06, 0]} material={M.ember}>
        <boxGeometry args={[SHIRAKAWA_IRORI.size - 0.34, 0.12, SHIRAKAWA_IRORI.size - 0.34]} />
      </mesh>
      <pointLight position={[0, 0.55, 0]} intensity={9} distance={7} color="#ff7a33" />
      <mesh position={[0, SHIRAKAWA_IRORI.potY, 0]} material={M.metal} castShadow>
        <cylinderGeometry args={[0.34, 0.28, 0.36, 14]} />
      </mesh>
      <mesh position={[0, SHIRAKAWA_IRORI.potY + 0.2, 0]} material={M.metal}>
        <torusGeometry args={[0.3, 0.035, 8, 18]} />
      </mesh>
      <mesh position={[0, SHIRAKAWA_IRORI.potY + SHIRAKAWA_IRORI.hookLength / 2 + 0.2, 0]} material={M.metal}>
        <cylinderGeometry args={[0.035, 0.035, SHIRAKAWA_IRORI.hookLength, 6]} />
      </mesh>
    </group>
    {SHIRAKAWA_INTERIOR_SEATS.map((seat, index) => (
      <group key={`seat-${index}`} position={[seat.x, 0.07, seat.z]} rotation={[0, seat.rotation, 0]}>
        <mesh material={M.red} castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.14, 0.78]} />
        </mesh>
        <mesh position={[0, 0.09, 0]} material={M.plaque}>
          <boxGeometry args={[0.7, 0.08, 0.7]} />
        </mesh>
      </group>
    ))}
    <mesh position={[HALF_W - 0.5, 0.9, -1.4]} material={M.woodDark} castShadow>
      <boxGeometry args={[0.5, 1.8, 2.2]} />
    </mesh>
    {/* 女將站在圍爐裏旁榻榻米側，端著木托盤與熱茶 */}
    {HOSTESS && <ShirakawaNpcActor npc={HOSTESS} onTalk={onTalkNpc} />}
    {/* 門口出口光圈與金色 ▼：踩入或點擊都能走出和田家 */}
    <ShirakawaInteriorExit onExit={onExitInterior} />
  </group>;
}
