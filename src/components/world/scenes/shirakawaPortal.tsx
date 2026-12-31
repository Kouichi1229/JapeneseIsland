'use client';

/**
 * 假設與條件島登島廣場正前方的「合掌村實境體驗」和風冠木門。
 *
 * 深焦茶木造門柱、覆雪橫樑、門楣深藍底金字橫匾與一盞琥珀色和紙燈籠；
 * 地面鋪雙環暖金光圈，光圈中央有上下浮動的立體金色 ▼。
 * 走進光圈、點門框或點箭頭都會進入冬夜合掌村（分區 A：北端巴士總站）。
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SHIRAKAWA_ISLAND_PORTAL } from '../../../data/shirakawa/portal';
import { getShirakawaCopy } from '../../../data/shirakawa/ui';
import { shirakawaPortalArrowOffset } from '../../../features/shirakawa/engine/shirakawaPortal';
import { useI18n } from '../../../i18n';
import { playPortalWarp } from '../../../utils/soundEffects';
import { ISLAND_SURFACE_Y } from '../islandLayout';

const P = SHIRAKAWA_ISLAND_PORTAL;
const POST_WOOD = '#3E2A1B';
const BEAM_WOOD = '#4A3121';

/** 深藍底金字橫匾的貼圖：門楣前後兩面共用一張。 */
function usePlaqueTexture(label: string): THREE.CanvasTexture {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 232;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = P.plaqueBackground;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = P.plaqueForeground;
      context.lineWidth = 9;
      context.strokeRect(11, 11, canvas.width - 22, canvas.height - 22);
      context.fillStyle = P.plaqueForeground;
      context.font = 'bold 126px "Klee One", "Noto Serif JP", "Zen Maru Gothic", serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(label, canvas.width / 2, canvas.height / 2 + 6, canvas.width - 96);
    }
    const created = new THREE.CanvasTexture(canvas);
    created.colorSpace = THREE.SRGBColorSpace;
    created.anisotropy = 4;
    return created;
  }, [label]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

export default function ShirakawaPortal({ modalOpen, onEnter }: {
  modalOpen: boolean;
  onEnter: () => void;
}) {
  const { locale } = useI18n();
  const copy = getShirakawaCopy(locale);
  const plaque = usePlaqueTexture(copy.entryTitle);
  const arrow = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const rings = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const elapsed = clock.elapsedTime;
    if (arrow.current) arrow.current.position.y = P.arrowBaseY + shirakawaPortalArrowOffset(elapsed);
    if (halo.current) halo.current.scale.setScalar(1 + Math.sin(elapsed * 1.6) * 0.045);
    if (rings.current) rings.current.rotation.y = Math.sin(elapsed * 0.5) * 0.06;
  });

  const enter = () => {
    if (modalOpen) return;
    playPortalWarp();
    onEnter();
  };
  const lintelBottomY = P.lintelY - P.lintelHeight / 2;
  const lanternTopY = P.lanternY + P.lanternHeight / 2;
  const cordHeight = Math.max(0.1, lintelBottomY - lanternTopY);
  const cordCenterY = (lintelBottomY + lanternTopY) / 2;
  const tap = (event: { stopPropagation: () => void }) => { event.stopPropagation(); enter(); };
  const hover = () => { document.body.style.cursor = 'pointer'; };
  const leave = () => { document.body.style.cursor = 'auto'; };

  return <group position={[P.x, ISLAND_SURFACE_Y, P.z]} rotation={[0, P.facing, 0]}>
    {/* 地面雙環暖金光圈與柔和底光 */}
    <group ref={rings}>
      {P.rings.map((ring, index) => (
        <mesh
          key={`portal-ring-${index}`}
          position={[0, 0.02 + index * 0.002, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={tap}
          onPointerOver={hover}
          onPointerOut={leave}
        >
          <ringGeometry args={[ring.inner, ring.outer, 48]} />
          <meshBasicMaterial color={P.color} transparent opacity={index === 0 ? 0.74 : 0.5} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
    <mesh ref={halo} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[P.haloRadius, 40]} />
      <meshBasicMaterial color="#ffc46b" transparent opacity={0.12} depthWrite={false} toneMapped={false} />
    </mesh>

    {/* 冠木門：兩根深焦茶木柱、覆雪橫樑、門楣橫匾與和紙燈籠 */}
    <group
      position={[0, 0, -P.signOffset]}
      onClick={tap}
      onPointerOver={hover}
      onPointerOut={leave}
    >
      {[-P.postGap, P.postGap].map((dx) => (
        <mesh key={`portal-post-${dx}`} position={[dx, P.postHeight / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[P.postWidth, P.postHeight, P.postDepth]} />
          <meshStandardMaterial color={POST_WOOD} roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[0, P.lintelY, 0]} castShadow>
        <boxGeometry args={[P.lintelWidth, P.lintelHeight, P.lintelDepth]} />
        <meshStandardMaterial color={BEAM_WOOD} roughness={0.88} />
      </mesh>
      <mesh position={[0, P.snowCapY, 0]} castShadow>
        <boxGeometry args={[P.snowCapWidth, P.snowCapHeight, P.lintelDepth + 0.1]} />
        <meshStandardMaterial color="#F2F6FA" roughness={0.96} />
      </mesh>

      {/* 門楣深藍底金字橫匾：前後兩面都看得到 */}
      <mesh position={[0, P.plaqueY, 0]} castShadow>
        <boxGeometry args={[P.plaqueWidth, P.plaqueHeight, P.plaqueDepth]} />
        <meshStandardMaterial color={P.plaqueBackground} roughness={0.62} metalness={0.12} />
      </mesh>
      {[1, -1].map((side) => (
        <mesh
          key={`portal-plaque-face-${side}`}
          position={[0, P.plaqueY, side * (P.plaqueDepth / 2 + 0.008)]}
          rotation={[0, side === 1 ? 0 : Math.PI, 0]}
        >
          <planeGeometry args={[P.plaqueWidth - 0.08, P.plaqueHeight - 0.08]} />
          <meshStandardMaterial map={plaque} roughness={0.55} metalness={0.1} toneMapped={false} />
        </mesh>
      ))}

      {/* 木框和紙燈籠：掛在橫樑正面，暖琥珀色燈光灑在雪地上 */}
      <mesh position={[0, cordCenterY, P.lanternZ]}>
        <boxGeometry args={[0.045, cordHeight, 0.045]} />
        <meshStandardMaterial color="#2B2118" roughness={0.9} />
      </mesh>
      <group position={[0, P.lanternY, P.lanternZ]}>
        <mesh castShadow>
          <boxGeometry args={[P.lanternWidth, P.lanternHeight, P.lanternDepth]} />
          <meshStandardMaterial color="#F6D9A2" emissive="#FFB45A" emissiveIntensity={1.45} roughness={0.7} />
        </mesh>
        {[P.lanternHeight / 2, -P.lanternHeight / 2].map((y) => (
          <mesh key={`lantern-cap-${y}`} position={[0, y, 0]}>
            <boxGeometry args={[P.lanternWidth + 0.06, 0.05, P.lanternDepth + 0.06]} />
            <meshStandardMaterial color="#2B2118" roughness={0.85} />
          </mesh>
        ))}
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => (
          <mesh key={`lantern-bar-${sx}-${sz}`} position={[sx * P.lanternWidth / 2, 0, sz * P.lanternDepth / 2]}>
            <boxGeometry args={[0.035, P.lanternHeight, 0.035]} />
            <meshStandardMaterial color="#2B2118" roughness={0.85} />
          </mesh>
        ))}
        <pointLight position={[0, -0.1, 0]} intensity={4.2} distance={6.5} color="#FFB45A" />
      </group>
    </group>

    {/* 懸浮金色 ▼：上下平滑浮動，點它也能進場 */}
    <group ref={arrow} position={[0, P.arrowBaseY, 0]} onClick={tap} onPointerOver={hover} onPointerOut={leave}>
      <mesh position={[0, 0.4, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[0.3, 0.38, 4, 1]} />
        <meshStandardMaterial color={P.color} emissive={P.emissive} emissiveIntensity={P.emissiveIntensity} metalness={0.5} roughness={0.32} flatShading />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.045, 0.052, 0.2, 6]} />
        <meshStandardMaterial color={P.color} emissive={P.emissive} emissiveIntensity={P.emissiveIntensity * 0.8} metalness={0.5} roughness={0.36} />
      </mesh>
    </group>
  </group>;
}
