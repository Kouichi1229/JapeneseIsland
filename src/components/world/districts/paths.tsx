'use client';

import { C } from './palette';
import { Boardwalk } from './structures';
import { Pond, StoneLantern } from './nature';

export function WindingStreet({ to, seed = 0 }: { to: [number, number]; seed?: number }) {
  const steps = 14;
  const length = Math.hypot(to[0], to[1]) || 1;
  const dir: [number, number] = [to[0] / length, to[1] / length];
  const perp: [number, number] = [-dir[1], dir[0]];
  return <group>
    {Array.from({ length: steps }, (_, i) => {
      const t = 0.3 + (i / (steps - 1)) * 0.6;
      const bend = Math.sin(t * Math.PI * 1.7 + seed) * 0.75 * Math.sin(((t - 0.3) / 0.6) * Math.PI);
      const x = to[0] * t + perp[0] * bend;
      const z = to[1] * t + perp[1] * bend;
      const yaw = Math.atan2(dir[0], dir[1]) + Math.cos(t * Math.PI * 1.7 + seed) * 0.45;
      return <group key={`slab-${i}`} position={[x, 0.562, z]} rotation={[0, yaw, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.32 + (i % 3) * 0.04, 6]} />
          <meshStandardMaterial color={i % 2 ? C.stone : C.stoneMid} roughness={0.98} flatShading />
        </mesh>
        {i % 4 === 1 && <mesh position={[0.38, 0.02, 0.06]}>
          <dodecahedronGeometry args={[0.07, 0]} /><meshStandardMaterial color={C.stoneDark} roughness={0.98} flatShading />
        </mesh>}
      </group>;
    })}
  </group>;
}

export function IslandPathwork({ radius, spots, naturalSpotIds }: { radius: number; spots: { id?: string; offset: [number, number] }[]; naturalSpotIds?: Set<string> }) {
  const pondX = radius * 0.7;
  const pondZ = -radius * 0.42;
  const gardenX = -radius * 0.7;
  const gardenZ = -radius * 0.42;
  const stream: [number, number][] = [
    [radius * 0.68, -radius * 0.24],
    [radius * 0.82, -radius * 0.06],
    [radius * 0.84, radius * 0.16],
    [radius * 0.76, radius * 0.34],
    [radius * 0.84, radius * 0.5],
  ];
  return <group>
    {spots.map((spot, i) => <WindingStreet key={`street-${i}`} to={spot.offset} seed={i * 2.3} />)}
    <Pond position={[pondX, 0.56, pondZ]} radius={radius * 0.15} color={C.water} />
    <mesh position={[pondX + 1.1, 0.575, pondZ + 1.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[0.55, 10]} /><meshStandardMaterial color="#9fcbb0" roughness={1} flatShading />
    </mesh>
    <Boardwalk position={[pondX - 0.2, 0.56, pondZ + 1.6]} rotation={Math.PI / 2} length={2.2} width={0.8} />
    <mesh position={[gardenX, 0.565, gardenZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[1.5, 10]} /><meshStandardMaterial color="#efe9db" roughness={1} flatShading />
    </mesh>
    {[-1.0, -0.5, 0, 0.5, 1.0].map((offset) => <mesh key={`rake-${offset}`} position={[gardenX, 0.572, gardenZ + offset]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.3, 0.04]} /><meshStandardMaterial color="#d9d3c4" roughness={1} />
    </mesh>)}
    {[[-0.6, -0.5], [0.55, -0.2], [-0.15, 0.6]].map(([x, z], i) => <mesh key={`garden-rock-${i}`} position={[gardenX + x, 0.6, gardenZ + z]}>
      <dodecahedronGeometry args={[0.16, 0]} /><meshStandardMaterial color={C.stoneDark} roughness={0.98} flatShading />
    </mesh>)}
    {Array.from({ length: (stream.length - 1) * 5 + 1 }, (_, i) => {
      const t = i / 5;
      const index = Math.floor(t);
      const local = t - index;
      const [ax, az] = stream[index];
      const [bx, bz] = stream[Math.min(index + 1, stream.length - 1)];
      const x = ax + (bx - ax) * local;
      const z = az + (bz - az) * local;
      const yaw = Math.atan2(bx - ax, bz - az) + Math.PI / 2;
      return <group key={`stream-${i}`} position={[x, 0.567, z]} rotation={[0, yaw, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.15, 0.7]} /><meshStandardMaterial color={C.water} roughness={0.16} metalness={0.2} />
        </mesh>
        {[-1, 1].map((side) => <mesh key={`bank-${side}`} position={[side * 0.62, 0.01, 0]}>
          <dodecahedronGeometry args={[0.12, 0]} /><meshStandardMaterial color={side > 0 ? C.stoneMid : C.stoneDark} roughness={0.98} flatShading />
        </mesh>)}
        {i === 10 && <group position={[0, 0, 0]} rotation={[0, 0.3, 0]}>
          <Boardwalk length={1.5} width={0.7} />
        </group>}
      </group>;
    })}
    {spots.map((spot, i) => {
      if (spot.id && naturalSpotIds?.has(spot.id)) return null;
      const t = 0.62;
      return <StoneLantern key={`street-lamp-${i}`} position={[spot.offset[0] * t + (i % 2 ? 0.7 : -0.7), 0.56, spot.offset[1] * t]} scale={0.75} />;
    })}
  </group>;
}
