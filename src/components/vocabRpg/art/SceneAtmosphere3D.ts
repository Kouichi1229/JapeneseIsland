import * as THREE from 'three';
import type { VocabRpgTheme } from '../../../utils/vocabRpg/types';

export interface SkyPalette {
  top: number;
  bottom: number;
  fog: string;
  fogDensity: number;
}

/** 暖陽蜜桃（奶茶米）與深邃星空藍（夜海）的漸層天空配色。 */
export const SKY_PALETTE: Record<VocabRpgTheme, SkyPalette> = {
  'milk-tea': { top: 0xfef3c7, bottom: 0xfde68a, fog: '#FEF3C7', fogDensity: 0.045 },
  'night-sea': { top: 0x0f172a, bottom: 0x1e3a8a, fog: '#0F172A', fogDensity: 0.055 },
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
  uniform vec3 bottomColor;
  varying float vHeight;
  void main() {
    float t = clamp((vHeight + 0.55) / 1.3, 0.0, 1.0);
    gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
  }
`;

/** 包住整個場景的漸層天空球，取代死灰單色背景。 */
export function createGradientSky(theme: VocabRpgTheme, radius = 28): THREE.Mesh {
  const palette = SKY_PALETTE[theme];
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: new THREE.Color(palette.top) },
      bottomColor: { value: new THREE.Color(palette.bottom) },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), material);
  sky.name = 'vrpg_gradient_sky';
  return sky;
}

/** 依主題建立指數霧，替戰鬥與茶屋補上柔和景深。 */
export function createDepthFog(theme: VocabRpgTheme): THREE.FogExp2 {
  const palette = SKY_PALETTE[theme];
  return new THREE.FogExp2(palette.fog, palette.fogDensity);
}
