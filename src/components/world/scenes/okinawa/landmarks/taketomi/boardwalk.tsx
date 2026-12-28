'use client';

/**
 * 木棧道與低矮麻繩護欄：木棧道沿 local +z 鋪板，兩側立短木樁，
 * 樁間拉出微微下垂的麻繩，取代原本插在沙灘上的兩根粗木棍。
 */

import { BEACH_PALETTE } from './beachProps';

const POST_HEIGHT = 0.3;
const POST_TOP = 0.24;
const ROPE_SAG = 0.045;

/** 一段麻繩：兩端點以 [z, y] 表示，中間下垂。 */
function RopeSpan({ from, to, x }: { from: [number, number]; to: [number, number]; x: number }) {
  const mid: [number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - ROPE_SAG];
  const segments = [from, mid, to];
  return <>
    {[0, 1].map((index) => {
      const start = segments[index];
      const end = segments[index + 1];
      const dz = end[0] - start[0];
      const dy = end[1] - start[1];
      const length = Math.hypot(dz, dy);
      return <mesh
        key={`rope-${x}-${from[0]}-${index}`}
        position={[x, (start[1] + end[1]) / 2, (start[0] + end[0]) / 2]}
        rotation={[Math.atan2(dz, dy), 0, 0]}
      >
        <cylinderGeometry args={[0.013, 0.013, length, 5]} />
        <meshStandardMaterial color={BEACH_PALETTE.rope} roughness={0.95} />
      </mesh>;
    })}
  </>;
}

export function RopeBoardwalk({
  position = [0, 0, 0],
  rotation = 0,
  length = 2.4,
  width = 1.1,
  scale = 1,
}: {
  position?: [number, number, number];
  rotation?: number;
  length?: number;
  width?: number;
  scale?: number;
}) {
  const plankCount = Math.max(4, Math.round(length / 0.34));
  const plankDepth = length / plankCount;
  const postCount = Math.max(2, Math.round(length / 0.75) + 1);
  const postZ = Array.from({ length: postCount }, (_, index) => -length / 2 + (length / (postCount - 1)) * index);

  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {Array.from({ length: plankCount }, (_, index) => {
      // 每片木板長短與側向偏移都略有不同，海側邊緣自然參差，不再是一整排等長直邊。
      const plankWidth = width * (0.84 + ((index * 37) % 13) / 78);
      const offset = Math.sin(index * 1.3) * 0.05;
      return <mesh
        key={`deck-plank-${index}`}
        position={[offset, 0.015, -length / 2 + plankDepth * (index + 0.5) + Math.sin(index * 1.9) * 0.012]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[plankWidth, 0.05, plankDepth * (0.78 + ((index * 17) % 7) / 28)]} />
        <meshStandardMaterial color={index % 2 ? BEACH_PALETTE.deck : BEACH_PALETTE.deckAlt} roughness={0.92} />
      </mesh>;
    })}

    {[-1, 1].map((side) => <group key={`deck-rail-${side}`} position={[(side * width) / 2, 0, 0]}>
      {postZ.map((z) => <group key={`deck-post-${side}-${z}`} position={[0, 0, z]}>
        <mesh position={[0, POST_HEIGHT / 2, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.04, POST_HEIGHT, 6]} />
          <meshStandardMaterial color="#8a6240" roughness={0.92} />
        </mesh>
        <mesh position={[0, POST_HEIGHT + 0.012, 0]}>
          <sphereGeometry args={[0.036, 8, 6]} />
          <meshStandardMaterial color="#f7f1e3" roughness={0.8} />
        </mesh>
      </group>)}
      {postZ.slice(0, -1).map((z, index) => <RopeSpan
        key={`deck-rope-${side}-${z}`}
        x={0}
        from={[z, POST_TOP]}
        to={[postZ[index + 1], POST_TOP]}
      />)}
    </group>)}
  </group>;
}
