'use client';

import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import { canvasShadowMapSize } from '../../../utils/canvasQuality';
import { NIGHT_AMBER } from '../nightLighting';
import type { WorldTheme } from './worldConfig';

export function WorldLighting({ theme, mobile = false, nightLight }: { theme: WorldTheme; mobile?: boolean; nightLight: MutableRefObject<THREE.PointLight | null> }) {
  const colors = theme === 'night'
    ? { sky: '#8da4e0', ground: '#2d365c', ambient: 0.2, directional: 0.9 }
    : theme === 'sunset'
      ? { sky: '#ffe0b4', ground: '#a37972', ambient: 0.4, directional: 1.6 }
      : { sky: '#e5faff', ground: '#a4b990', ambient: 0.5, directional: 2.8 };
  return <>
    <hemisphereLight args={[colors.sky, colors.ground, 1.35]} />
    <ambientLight intensity={colors.ambient} />
    {/* 全場景唯一的投影光源：太陽／月亮 */}
    <directionalLight castShadow position={[-10, 20, 10]} intensity={colors.directional} color={theme === 'night' ? '#cfe0ff' : theme === 'sunset' ? '#ffc08b' : '#fff4dc'} shadow-mapSize-width={canvasShadowMapSize(mobile)} shadow-mapSize-height={canvasShadowMapSize(mobile)} />
    {theme === 'night' && <pointLight ref={nightLight} color={NIGHT_AMBER} intensity={1.7} distance={17} decay={1.9} />}
  </>;
}
