/**
 * 劇場限定場景的 GPU 資源工廠。
 *
 * 場景只在心動小劇場演出期間存在，因此幾何與材質全部由
 * `createLoveTheaterAssets` 動態建立，並由 `disposeLoveTheaterAssets`
 * 在場景卸載時一次釋放；模組層級的共用資源（LOVE_GEO）不在這裡建立，
 * 也不會被誤釋放。
 */
import * as THREE from 'three';
import type { LoveTheaterSceneKind } from '../../../../data/love/theaterScenes';

export type LoveTheaterAssets = {
  kind: LoveTheaterSceneKind;
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
};

type StandardOptions = {
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  side?: THREE.Side;
};

export type LoveTheaterPalette = {
  grass: THREE.MeshStandardMaterial;
  soil: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;
  floorPlank: THREE.MeshStandardMaterial;
  wallWood: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  cream: THREE.MeshStandardMaterial;
  porcelain: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  paper: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  lanternGlow: THREE.MeshStandardMaterial;
  blossom: THREE.MeshStandardMaterial;
  pollen: THREE.MeshStandardMaterial;
};

export type LoveTheaterGeometry = {
  ground: THREE.BufferGeometry;
  post: THREE.BufferGeometry;
  roof: THREE.BufferGeometry;
  roofRidge: THREE.BufferGeometry;
  tableTop: THREE.BufferGeometry;
  tableLeg: THREE.BufferGeometry;
  teapot: THREE.BufferGeometry;
  cup: THREE.BufferGeometry;
  benchSeat: THREE.BufferGeometry;
  benchLeg: THREE.BufferGeometry;
  stoneLantern: THREE.BufferGeometry;
  floor: THREE.BufferGeometry;
  wall: THREE.BufferGeometry;
  beam: THREE.BufferGeometry;
  benchTop: THREE.BufferGeometry;
  rack: THREE.BufferGeometry;
  chime: THREE.BufferGeometry;
  tanzaku: THREE.BufferGeometry;
  cord: THREE.BufferGeometry;
  paperLantern: THREE.BufferGeometry;
};

export type LoveTheaterBundle = LoveTheaterAssets & {
  palette: LoveTheaterPalette;
  geo: LoveTheaterGeometry;
};

function createBundle(kind: LoveTheaterSceneKind): LoveTheaterBundle {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const track = <T extends THREE.BufferGeometry>(value: T): T => {
    geometries.push(value);
    return value;
  };
  const mat = (options: StandardOptions) => {
    const material = new THREE.MeshStandardMaterial({
      color: options.color,
      roughness: options.roughness ?? 0.9,
      metalness: options.metalness ?? 0,
      emissive: new THREE.Color(options.emissive ?? '#000000'),
      emissiveIntensity: options.emissiveIntensity ?? 0,
      transparent: options.transparent ?? false,
      opacity: options.opacity ?? 1,
      side: options.side ?? THREE.FrontSide,
    });
    materials.push(material);
    return material;
  };

  const palette: LoveTheaterPalette = {
    grass: mat({ color: '#7cc766', roughness: 0.98 }),
    soil: mat({ color: '#c9a879', roughness: 1 }),
    wood: mat({ color: '#a9744f', roughness: 0.9 }),
    woodDark: mat({ color: '#6b4634', roughness: 0.92 }),
    floorPlank: mat({ color: '#ffffff', roughness: 0.9 }),
    wallWood: mat({ color: '#c9a678', roughness: 0.94 }),
    roof: mat({ color: '#4a3f4c', roughness: 0.86 }),
    cream: mat({ color: '#f7ecdb', roughness: 0.88 }),
    porcelain: mat({ color: '#fdfaf3', roughness: 0.35 }),
    glass: mat({ color: '#bfe4f5', roughness: 0.12, metalness: 0.1, emissive: '#8fc8e8', emissiveIntensity: 0.35, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
    paper: mat({ color: '#fdf3d8', roughness: 0.85, emissive: '#ffe6b0', emissiveIntensity: 0.18 }),
    brass: mat({ color: '#d9b062', roughness: 0.35, metalness: 0.55 }),
    lanternGlow: mat({ color: '#ffe6b8', roughness: 0.5, emissive: '#ffcf8a', emissiveIntensity: 1.1 }),
    // 花海以 instanceColor 上色，材質必須開啟 vertexColors（LOVE_GEO 已補白色頂點色）。
    blossom: mat({ color: '#ffffff', roughness: 0.78, emissive: '#ffd9e6', emissiveIntensity: 0.12 }),
    pollen: mat({ color: '#ffd75e', roughness: 0.7, emissive: '#ffb648', emissiveIntensity: 0.18 }),
  };
  palette.blossom.vertexColors = true;
  palette.floorPlank.vertexColors = true;

  const geo: LoveTheaterGeometry = {
    ground: track(new THREE.CircleGeometry(1, 48)),
    post: track(new THREE.CylinderGeometry(0.09, 0.11, 1, 8)),
    roof: track(new THREE.ConeGeometry(1, 1, 4)),
    roofRidge: track(new THREE.CylinderGeometry(0.07, 0.07, 1, 6)),
    tableTop: track(new THREE.CylinderGeometry(0.56, 0.52, 0.07, 24)),
    tableLeg: track(new THREE.CylinderGeometry(0.08, 0.12, 1, 8)),
    teapot: track(new THREE.SphereGeometry(0.13, 12, 10)),
    cup: track(new THREE.CylinderGeometry(0.055, 0.045, 0.08, 12)),
    benchSeat: track(new THREE.BoxGeometry(1, 0.09, 1)),
    benchLeg: track(new THREE.BoxGeometry(1, 1, 1)),
    stoneLantern: track(new THREE.CylinderGeometry(0.18, 0.24, 0.72, 8)),
    floor: track(new THREE.BoxGeometry(1, 1, 1)),
    wall: track(new THREE.BoxGeometry(1, 1, 1)),
    beam: track(new THREE.BoxGeometry(1, 1, 1)),
    benchTop: track(new THREE.BoxGeometry(1, 1, 1)),
    rack: track(new THREE.BoxGeometry(1, 1, 1)),
    chime: track(new THREE.CylinderGeometry(0.16, 0.11, 0.42, 12, 1, true)),
    tanzaku: track(new THREE.BoxGeometry(0.17, 0.36, 0.012)),
    cord: track(new THREE.CylinderGeometry(0.009, 0.009, 1, 4)),
    paperLantern: track(new THREE.SphereGeometry(0.23, 12, 10)),
  };

  return { kind, geometries, materials, textures: [], palette, geo };
}

/** 建立該劇場場景的完整 GPU 資源包（幾何＋材質）。 */
export function createLoveTheaterAssets(kind: LoveTheaterSceneKind): LoveTheaterBundle {
  return createBundle(kind);
}

/** 釋放整個資源包：幾何、材質與紋理全部 dispose，並清空陣列避免重複釋放。 */
export function disposeLoveTheaterAssets(assets: LoveTheaterAssets): void {
  for (const texture of assets.textures) texture.dispose();
  for (const geometry of assets.geometries) geometry.dispose();
  for (const material of assets.materials) material.dispose();
  assets.textures.length = 0;
  assets.geometries.length = 0;
  assets.materials.length = 0;
}
