'use client';

/**
 * 戀愛島的環境層：天空盒、霧、三盞光源與地面點擊平面。
 *
 * 全島只允許 ambientLight、hemisphereLight 與 1 盞 directionalLight（512² 陰影），
 * 裝飾燈籠／路燈一律用 emissive + GlowOrb，不得新增 PointLight／SpotLight。
 */
import type { ThreeEvent } from '@react-three/fiber';
import { SkyDome, type WorldTheme } from '../WorldScene';
import type { LoveViewMode } from './LoveIslandScene';

/** 戀愛島固定 512² 陰影貼圖：低面數箱庭已足夠，也避免手機顯存翻倍。 */
export const LOVE_SHADOW_MAP_SIZE = 512;

export type LoveIslandEnvironmentProps = {
  theme: WorldTheme;
  night: boolean;
  viewMode: LoveViewMode;
  onGroundClick: (event: ThreeEvent<MouseEvent>) => void;
};

export default function LoveIslandEnvironment({
  theme,
  night,
  viewMode,
  onGroundClick,
}: LoveIslandEnvironmentProps) {
  return <>
    <fog attach="fog" args={[night ? '#141a2c' : theme === 'sunset' ? '#f2c6a0' : '#f4e0c4', viewMode === 'god' ? 165 : 58, viewMode === 'god' ? 430 : 210]} />
    <SkyDome theme={theme} />
    <hemisphereLight args={[night ? '#8da4e0' : '#ffe7c8', night ? '#2d365c' : '#b8a383', night ? 1.7 : 1.7]} />
    <ambientLight intensity={night ? 0.46 : 0.72} />
    <directionalLight
      castShadow
      position={[-24, 46, 28]}
      intensity={night ? 0.95 : 2.25}
      color={night ? '#cfe0ff' : '#ffe1b8'}
      shadow-mapSize-width={LOVE_SHADOW_MAP_SIZE}
      shadow-mapSize-height={LOVE_SHADOW_MAP_SIZE}
      shadow-camera-left={-70}
      shadow-camera-right={70}
      shadow-camera-top={70}
      shadow-camera-bottom={-70}
    />
    <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} onClick={onGroundClick}>
      <planeGeometry args={[132, 109]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  </>;
}
