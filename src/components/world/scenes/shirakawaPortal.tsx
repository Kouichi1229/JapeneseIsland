'use client';

/**
 * 假設與條件島雪地上的「合掌村へ」木造站牌與發光傳送光圈。
 *
 * 復古白底綠框直式木牌（直書 `合掌村へ`、副標 SHIRAKAWA-GO）＋頂部深藍底金字
 * 橫牌（合掌村實境體驗）；站牌貼齊地面、不懸空斜插。前方光圈上方有上下浮動的
 * 金色 ▼，走進光圈或點擊站牌／箭頭都會進入冬夜合掌村。
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { SHIRAKAWA_ISLAND_PORTAL } from '../../../data/shirakawa/portal';
import { getShirakawaCopy } from '../../../data/shirakawa/ui';
import { shirakawaPortalArrowOffset } from '../../../features/shirakawa/engine/shirakawaPortal';
import { useI18n } from '../../../i18n';
import { playPortalWarp } from '../../../utils/soundEffects';
import { ISLAND_SURFACE_Y } from '../islandLayout';
import { WORLD_FLOAT_LABEL_CLASS } from '../WorldFloatLabel';
import { GlowOrb } from './worldDecor';

const P = SHIRAKAWA_ISLAND_PORTAL;

export default function ShirakawaPortal({ modalOpen, onEnter }: {
  modalOpen: boolean;
  onEnter: () => void;
}) {
  const { locale } = useI18n();
  const copy = getShirakawaCopy(locale);
  const arrow = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (arrow.current) arrow.current.position.y = P.arrowBaseY + shirakawaPortalArrowOffset(clock.elapsedTime);
    if (halo.current) {
      const pulse = 1 + Math.sin(clock.elapsedTime * 1.8) * 0.05;
      halo.current.scale.setScalar(pulse);
    }
  });

  const enter = () => { playPortalWarp(); onEnter(); };
  const tap = (event: { stopPropagation: () => void }) => { event.stopPropagation(); enter(); };
  const hover = () => { document.body.style.cursor = 'pointer'; };
  const leave = () => { document.body.style.cursor = 'auto'; };

  return <group position={[P.x, ISLAND_SURFACE_Y, P.z]} rotation={[0, P.facing, 0]}>
    {/* 發光光圈：站牌前方，玩家踩進來就傳送 */}
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} onClick={tap} onPointerOver={hover} onPointerOut={leave}>
      <ringGeometry args={[P.ringInner, P.ringOuter, 40]} />
      <meshBasicMaterial color="#ffd9a0" transparent opacity={0.62} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh ref={halo} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[P.triggerRadius, 36]} />
      <meshBasicMaterial color="#ffc46b" transparent opacity={0.14} depthWrite={false} toneMapped={false} />
    </mesh>
    <GlowOrb position={[0, 0.55, 0]} color="#ffc46b" size={0.34} />

    {/* 站牌：兩根木柱貼地，白底綠框直式牌面夾在中間 */}
    <group position={[0, 0, -P.signOffset]} onClick={tap} onPointerOver={hover} onPointerOut={leave}>
      {[-P.postGap, P.postGap].map((dx) => <mesh key={`portal-post-${dx}`} position={[dx, P.postHeight / 2, 0]} castShadow>
        <cylinderGeometry args={[P.postRadius, P.postRadius * 1.12, P.postHeight, 7]} />
        <meshStandardMaterial color="#4A3524" roughness={0.94} />
      </mesh>)}
      <mesh position={[0, P.boardCenterY, 0]} castShadow>
        <boxGeometry args={[P.boardWidth, P.boardHeight, 0.07]} />
        <meshStandardMaterial color="#1F5C3A" roughness={0.9} />
      </mesh>
      <mesh position={[0, P.boardCenterY, 0.042]}>
        <boxGeometry args={[P.boardWidth - 0.09, P.boardHeight - 0.09, 0.02]} />
        <meshStandardMaterial color="#F6F2E6" roughness={0.95} />
      </mesh>
      <Html position={[0, P.boardCenterY, 0.07]} center zIndexRange={[1, 9]} style={{ pointerEvents: 'none' }}>
        <div className="shirakawa-portal-board" lang="ja">
          <strong>合掌村へ</strong>
          <small>SHIRAKAWA-GO</small>
        </div>
      </Html>
      {/* 頂部深藍底金字橫牌 */}
      <mesh position={[0, P.headerY, 0]} castShadow>
        <boxGeometry args={[P.headerWidth, P.headerHeight, 0.07]} />
        <meshStandardMaterial color="#132A45" roughness={0.7} metalness={0.15} />
      </mesh>
      <mesh position={[0, P.headerY, 0.042]}>
        <boxGeometry args={[P.headerWidth - 0.06, P.headerHeight - 0.06, 0.012]} />
        <meshStandardMaterial color="#0E2036" emissive="#3A2E12" emissiveIntensity={0.4} roughness={0.6} />
      </mesh>
      <Html position={[0, P.headerY, 0.08]} center zIndexRange={[1, 9]} style={{ pointerEvents: 'none' }}>
        <div className="shirakawa-portal-header" lang={locale === 'en' ? 'en' : 'zh-Hant'}>{copy.entryTitle}</div>
      </Html>
    </group>

    {/* 懸浮金色 ▼：上下平滑浮動，點它也能進場 */}
    <group ref={arrow} position={[0, P.arrowBaseY, 0]} onClick={tap} onPointerOver={hover} onPointerOut={leave}>
      <mesh position={[0, 0.4, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[P.ringInner * 0.38, 0.36, 4, 1]} />
        <meshStandardMaterial color={P.color} emissive={P.emissive} emissiveIntensity={P.emissiveIntensity} metalness={0.5} roughness={0.32} flatShading />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.045, 0.052, 0.2, 6]} />
        <meshStandardMaterial color={P.color} emissive={P.emissive} emissiveIntensity={P.emissiveIntensity * 0.8} metalness={0.5} roughness={0.36} />
      </mesh>
    </group>

    <Html position={[0, 2.92, 0]} center distanceFactor={16} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
      <button type="button" className={`portal-label portal-trigger ${WORLD_FLOAT_LABEL_CLASS}`} onClick={(event) => { event.stopPropagation(); enter(); }}>
        {copy.entryTitle}
      </button>
    </Html>
  </group>;
}
