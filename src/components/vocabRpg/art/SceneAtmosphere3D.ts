import * as THREE from 'three';
import type { VocabRpgTheme } from '../../../utils/vocabRpg/types';
import { capSegments } from '../../../utils/canvasQuality';

export interface SkyPalette {
  top: number;
  middle: number;
  bottom: number;
  fog: string;
  fogDensity: number;
}

/** 日系晨曦雲海（奶茶米）與深夜雲海（夜海）的三段漸層天空。 */
export const SKY_PALETTE: Record<VocabRpgTheme, SkyPalette> = {
  'milk-tea': { top: 0xfdf6e3, middle: 0xfde68a, bottom: 0xfed7aa, fog: '#FDE68A', fogDensity: 0.032 },
  'night-sea': { top: 0x0f172a, middle: 0x1e1b4b, bottom: 0x312e81, fog: '#1E1B4B', fogDensity: 0.045 },
};

const VERTEX_SHADER = `
  varying float vHeight;
  void main() {
    vHeight = normalize(position).y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform vec3 topColor;
  uniform vec3 midColor;
  uniform vec3 bottomColor;
  varying float vHeight;
  void main() {
    float t = clamp((vHeight + 0.55) / 1.3, 0.0, 1.0);
    vec3 color = t < 0.5
      ? mix(bottomColor, midColor, t * 2.0)
      : mix(midColor, topColor, (t - 0.5) * 2.0);
    gl_FragColor = vec4(color, 1.0);
  }
`;

/**
 * 包住整個場景的漸層天空球，取代死灰單色背景。
 * `paletteOverride` 讓章節浮空島（秋暮、神域）使用自己的天空色，不必改動主題字典。
 */
export function createGradientSky(theme: VocabRpgTheme, radius = 28, paletteOverride?: SkyPalette): THREE.Mesh {
  const palette = paletteOverride ?? SKY_PALETTE[theme];
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: new THREE.Color(palette.top) },
      midColor: { value: new THREE.Color(palette.middle) },
      bottomColor: { value: new THREE.Color(palette.bottom) },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(radius, capSegments(24), capSegments(16)), material);
  sky.name = 'vrpg_gradient_sky';
  return sky;
}

/** 依主題建立指數霧，替戰鬥與茶屋補上柔和景深；章節島可傳入專屬調色盤。 */
export function createDepthFog(theme: VocabRpgTheme, paletteOverride?: SkyPalette): THREE.FogExp2 {
  const palette = paletteOverride ?? SKY_PALETTE[theme];
  return new THREE.FogExp2(palette.fog, palette.fogDensity);
}
