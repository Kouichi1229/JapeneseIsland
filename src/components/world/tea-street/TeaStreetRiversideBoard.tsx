'use client';

/**
 * 河岸高札場佈告欄：第五站唯一的戶外互動物件。
 * 走近或點擊時只會對焦到佈告欄、淺野川與同行朋友，不會切進任何室內房間。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TEA_STREET_BOARD } from '../../../features/world/engine/teaStreetBoardFocus';
import { TEA_STREET_SHOP_PREVIEW, stampPose } from '../../../features/world/engine/teaStreetShopAnimations';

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

export default function TeaStreetRiversideBoard({
  stamped = false,
  preview = false,
  onTalk,
}: {
  stamped?: boolean;
  preview?: boolean;
  onTalk?: () => void;
}) {
  const seal = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  const { x, z } = TEA_STREET_BOARD;
  useFrame(({ clock }) => {
    if (!seal.current) return;
    if (!stamped) { seal.current.scale.setScalar(0.001); return; }
    if (start.current === null) start.current = clock.elapsedTime;
    const elapsed = preview ? TEA_STREET_SHOP_PREVIEW.stamp : clock.elapsedTime - start.current;
    seal.current.scale.setScalar(Math.max(0.001, stampPose(elapsed).seal));
  });

  return <>
    <group
    position={[x, 0, z]}
    onClick={onTalk ? (event) => { event.stopPropagation(); onTalk(); } : undefined}
    onPointerOver={onTalk ? () => { document.body.style.cursor = 'pointer'; } : undefined}
    onPointerOut={onTalk ? () => { document.body.style.cursor = 'auto'; } : undefined}
  >
    {[-0.85, 0.85].map((dz) => <mesh key={`board-post-${dz}`} position={[0, 1.15, dz]} castShadow>
      <boxGeometry args={[0.1, 2.3, 0.1]} />
      <meshStandardMaterial color="#3a2a1d" roughness={0.9} />
    </mesh>)}
    <mesh position={[0, 1.5, 0]} castShadow>
      <boxGeometry args={[0.1, 1.06, 1.8]} />
      <meshStandardMaterial color="#6b4a2f" roughness={0.9} />
    </mesh>
    <mesh position={[0.055, 1.5, 0]}>
      <boxGeometry args={[0.015, 0.94, 1.64]} />
      <meshStandardMaterial color="#8d6644" roughness={0.88} />
    </mesh>
    {[[-0.45, 0.3], [0.35, -0.2], [-0.05, 0.05], [0.5, 0.32], [-0.55, -0.32]].map(([dz, dy], index) => <mesh key={`paper-${index}`} position={[0.067, 1.5 + dy, dz]} rotation={[0, 0, (index - 2) * 0.03]}>
      <boxGeometry args={[0.006, 0.24, 0.28]} />
      <meshStandardMaterial color="#f4ecd8" roughness={0.94} />
    </mesh>)}
    {stamped && <group position={[0.08, 1.5, 0]}>
      <mesh>
        <boxGeometry args={[0.012, 0.82, 1.5]} />
        <meshStandardMaterial color="#fffdf2" emissive="#fff2cf" emissiveIntensity={0.35} roughness={0.82} />
      </mesh>
      <group ref={seal} position={[0.012, 0.12, 0]}>
        <mesh>
          <boxGeometry args={[0.012, 0.28, 0.28]} />
          <meshStandardMaterial color="#c0392b" emissive="#8f1f16" emissiveIntensity={0.4} roughness={0.6} />
        </mesh>
      </group>
      {[-0.3, 0, 0.3].map((dz) => <mesh key={`stamped-line-${dz}`} position={[0.013, -0.16, dz]}>
        <boxGeometry args={[0.006, 0.025, 0.5]} />
        <meshStandardMaterial color="#6b5a42" roughness={0.9} />
      </mesh>)}
    </group>}
    {[-1, 1].map((side) => <mesh key={`board-roof-${side}`} position={[side * 0.23, 2.12, 0]} rotation={[0, 0, side * 0.5]} castShadow>
      <boxGeometry args={[0.55, 0.06, 2.1]} />
      <meshStandardMaterial color="#24282c" roughness={0.88} flatShading />
    </mesh>)}
    <mesh position={[0, 2.27, 0]}>
      <boxGeometry args={[0.16, 0.08, 2.14]} />
      <meshStandardMaterial color="#191d21" roughness={0.9} />
    </mesh>
    </group>
    <BoardStamp x={x} z={z} stamped={stamped} preview={preview} />
  </>;
}
