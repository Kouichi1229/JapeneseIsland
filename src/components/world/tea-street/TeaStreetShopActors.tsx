'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TEA_STREET_STATIONS, type TeaStreetStationId } from '../../../features/world/engine/teaStreetLayout';
import {
  TEA_STREET_SHOP_ACTORS,
  TEA_STREET_SHOP_PREVIEW,
  handoverPose,
  idleHeadYaw,
  lookAtYaw,
  nodAngle,
  pourPose,
  shakeAngle,
  stampPose,
  type ShopActorSpec,
} from '../../../features/world/engine/teaStreetShopAnimations';

export type ShopReactionState = { kind: 'nod' | 'shake'; station: TeaStreetStationId; token: number } | null;

const SKIN = '#f0cfae';
const HAIR = '#2b2320';

function ShopNpc({ spec, reaction, actor, preview }: {
  spec: ShopActorSpec;
  reaction: ShopReactionState;
  actor: React.MutableRefObject<THREE.Vector3>;
  preview: boolean;
}) {
  const head = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const state = useRef({ token: -1, start: 0 });
  const baseScale = spec.pose === 'kneel' ? 0.8 : 1;

  useFrame(({ clock }) => {
    if (!head.current || !body.current) return;
    const t = clock.elapsedTime;
    let nod = 0;
    let shake = 0;
    if (preview) {
      nod = nodAngle(TEA_STREET_SHOP_PREVIEW.nod);
    } else if (reaction && reaction.station === spec.station) {
      if (state.current.token !== reaction.token) {
        state.current.token = reaction.token;
        state.current.start = t;
      }
      const since = t - state.current.start;
      if (reaction.kind === 'nod') nod = nodAngle(since);
      else shake = shakeAngle(since);
    }
    const dx = actor.current.x - spec.x;
    const dz = actor.current.z - spec.z;
    const yaw = lookAtYaw(Math.hypot(dx, dz), Math.atan2(dz, -dx));
    head.current.rotation.x = nod;
    head.current.rotation.y = shake + idleHeadYaw(t) + yaw;
    body.current.rotation.x = nod * 0.32;
    body.current.scale.y = baseScale * (1 + Math.sin(t * 1.7) * 0.012);
  });

  return <group position={[spec.x, 0, spec.z]} rotation={[0, spec.facing, 0]}>
    <group ref={body}>
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.31, 1.24, 8]} />
        <meshStandardMaterial color={spec.kimono} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[0.235, 0.24, 0.15, 8]} />
        <meshStandardMaterial color={spec.obi} roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 1.12, 0.06]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.16, 0.16, 0.05]} />
        <meshStandardMaterial color="#f5efe2" roughness={0.9} />
      </mesh>
      {[-1, 1].map((side) => <mesh key={`arm-${side}`} position={[side * 0.2, 0.84, 0.02]} rotation={[0, 0, side * 0.22]}>
        <cylinderGeometry args={[0.055, 0.07, 0.62, 6]} />
        <meshStandardMaterial color={spec.kimono} roughness={0.9} flatShading />
      </mesh>)}
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.1, 8]} />
        <meshStandardMaterial color={SKIN} roughness={0.78} />
      </mesh>
      <group ref={head} position={[0, 1.34, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.155, 10, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.76} />
        </mesh>
        <mesh position={[0, 0.055, -0.01]} scale={[1.04, 0.82, 1.04]}>
          <sphereGeometry args={[0.158, 10, 8]} />
          <meshStandardMaterial color={HAIR} roughness={0.92} flatShading />
        </mesh>
        <mesh position={[0, 0.11, -0.11]}>
          <sphereGeometry args={[0.085, 8, 6]} />
          <meshStandardMaterial color={HAIR} roughness={0.92} flatShading />
        </mesh>
        {[-1, 1].map((side) => <mesh key={`eye-${side}`} position={[side * 0.055, 0.01, 0.142]}>
          <sphereGeometry args={[0.021, 6, 5]} />
          <meshStandardMaterial color="#2a2320" roughness={0.5} />
        </mesh>)}
      </group>
    </group>
  </group>;
}

/** 和菓子遞交：一顆和菓子連小托盤從檯面托起，送到玩家面前再收回。 */
function WagashiHandover({ preview }: { preview: boolean }) {
  const group = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (start.current === null) start.current = clock.elapsedTime;
    const elapsed = preview ? TEA_STREET_SHOP_PREVIEW.handover : clock.elapsedTime - start.current;
    const { lift, reach } = handoverPose(elapsed);
    group.current.position.set(1.92 - reach, 1.14 + lift, 13.05);
    group.current.rotation.y = reach * 1.4;
  });
  return <group ref={group} position={[1.92, 1.14, 13.05]}>
    <mesh castShadow>
      <sphereGeometry args={[0.072, 10, 8]} />
      <meshStandardMaterial color="#e7a3b3" roughness={0.66} />
    </mesh>
    <mesh position={[0, -0.055, 0]}>
      <cylinderGeometry args={[0.105, 0.105, 0.018, 12]} />
      <meshStandardMaterial color="#f2ead8" roughness={0.92} />
    </mesh>
  </group>;
}

/** 倒茶：舉壺、壺嘴出水、茶碗注滿，最後放下。 */
function TeaPour({ preview }: { preview: boolean }) {
  const pot = useRef<THREE.Group>(null);
  const stream = useRef<THREE.Mesh>(null);
  const fill = useRef<THREE.Mesh>(null);
  const start = useRef<number | null>(null);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const direction = useMemo(() => new THREE.Vector3(), []);
  const quaternion = useMemo(() => new THREE.Quaternion(), []);
  const from = useMemo(() => new THREE.Vector3(), []);
  const to = useMemo(() => new THREE.Vector3(1.78, 0.8, 3.68), []);

  useFrame(({ clock }) => {
    if (!pot.current || !stream.current || !fill.current) return;
    if (start.current === null) start.current = clock.elapsedTime;
    const elapsed = preview ? TEA_STREET_SHOP_PREVIEW.pour : clock.elapsedTime - start.current;
    const pose = pourPose(elapsed);
    pot.current.position.set(1.44, 0.72 + pose.lift, 3.68);
    pot.current.rotation.z = -pose.tilt;
    const spoutX = 0.21 * Math.cos(pose.tilt) + 0.1 * Math.sin(pose.tilt);
    const spoutY = -0.21 * Math.sin(pose.tilt) + 0.1 * Math.cos(pose.tilt);
    from.set(1.44 + spoutX, 0.72 + pose.lift + spoutY, 3.68);
    const length = from.distanceTo(to);
    direction.subVectors(to, from).normalize();
    quaternion.setFromUnitVectors(up, direction);
    stream.current.position.copy(from).addScaledVector(direction, length / 2);
    stream.current.quaternion.copy(quaternion);
    stream.current.scale.set(1, Math.max(0.001, length), 1);
    stream.current.visible = pose.stream > 0;
    fill.current.scale.set(0.055 * pose.fill, 0.001 + pose.fill * 0.05, 0.055 * pose.fill);
  });

  return <group>
    <group ref={pot} position={[1.44, 0.72, 3.68]}>
      <mesh position={[0, 0.1, 0]} castShadow>
        <sphereGeometry args={[0.11, 12, 10]} />
        <meshStandardMaterial color="#4f5a44" roughness={0.6} />
      </mesh>
      <mesh position={[0.13, 0.11, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.032, 0.18, 8]} />
        <meshStandardMaterial color="#4f5a44" roughness={0.6} />
      </mesh>
      <mesh position={[-0.11, 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.05, 0.014, 6, 10]} />
        <meshStandardMaterial color="#4f5a44" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.05, 0.075, 0.03, 10]} />
        <meshStandardMaterial color="#6b7558" roughness={0.6} />
      </mesh>
    </group>
    <mesh position={[1.78, 0.74, 3.68]} castShadow>
      <cylinderGeometry args={[0.072, 0.055, 0.12, 12]} />
      <meshStandardMaterial color="#e8dcc0" roughness={0.72} />
    </mesh>
    <mesh ref={fill} position={[1.78, 0.7, 3.68]}>
      <cylinderGeometry args={[1, 1, 1, 10]} />
      <meshStandardMaterial color="#7c9a4e" roughness={0.4} />
    </mesh>
    <mesh ref={stream} position={[1.5, 0.85, 3.68]} visible={false}>
      <cylinderGeometry args={[0.012, 0.012, 1, 6]} />
      <meshStandardMaterial color="#8fae5c" roughness={0.35} emissive="#5d7a34" emissiveIntensity={0.2} />
    </mesh>
  </group>;
}

/** 公告蓋章：印章從上方壓下，紅印同時浮現。 */
function BoardStamp({ x, z, stamped, preview }: { x: number; z: number; stamped: boolean; preview: boolean }) {
  const tool = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!tool.current) return;
    if (start.current === null) start.current = clock.elapsedTime;
    const elapsed = preview ? TEA_STREET_SHOP_PREVIEW.stamp : clock.elapsedTime - start.current;
    const pose = stampPose(elapsed);
    tool.current.visible = preview ? true : pose.visible;
    tool.current.position.set(x + 0.18, pose.y, z);
  });
  if (!stamped) return null;
  return <group ref={tool} position={[x + 0.18, 2.36, z]}>
    <mesh position={[0, 0.34, 0]}>
      <cylinderGeometry args={[0.034, 0.044, 0.36, 8]} />
      <meshStandardMaterial color="#6b4a2f" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.1, 0]} castShadow>
      <boxGeometry args={[0.14, 0.12, 0.34]} />
      <meshStandardMaterial color="#8a6244" roughness={0.88} />
    </mesh>
    <mesh position={[-0.075, 0.1, 0]}>
      <boxGeometry args={[0.012, 0.09, 0.28]} />
      <meshStandardMaterial color="#c0392b" roughness={0.7} emissive="#8f1f16" emissiveIntensity={0.25} />
    </mesh>
  </group>;
}

/** 四間店面的店員與三種店家互動動畫；佈告板蓋章接在第五幕完成後。 */
export default function TeaStreetShopActors({ reaction, actor, preview = false, stamped = false }: {
  reaction: ShopReactionState;
  actor: React.MutableRefObject<THREE.Vector3>;
  preview?: boolean;
  stamped?: boolean;
}) {
  const board = TEA_STREET_STATIONS.find((station) => station.id === 'board');
  return <group>
    {TEA_STREET_SHOP_ACTORS.map((spec) => <ShopNpc key={`npc-${spec.station}`} spec={spec} reaction={reaction} actor={actor} preview={preview} />)}
    <WagashiHandover preview={preview} />
    <TeaPour preview={preview} />
    {board && <BoardStamp x={board.marker[0]} z={board.marker[1]} stamped={stamped} preview={preview} />}
  </group>;
}
