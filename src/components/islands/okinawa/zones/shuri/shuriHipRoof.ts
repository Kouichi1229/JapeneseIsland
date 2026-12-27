/**
 * 沖繩傳統「寄棟造」赤瓦屋頂的幾何（3D 元件專用）。
 *
 * 中央屋脊最高，前後兩面大斜坡往南北斜降、左右兩面三角坡收邊，
 * 形成四面向外斜降的屋頂。座標以建築中心為原點，屋脊沿 x 軸。
 */
import * as THREE from 'three';

export function createHipRoofGeometry(
  width: number,
  depth: number,
  ridgeHalf: number,
  eaveY: number,
  ridgeY: number,
): THREE.BufferGeometry {
  const halfW = width / 2;
  const halfD = depth / 2;
  const vertices = [
    // 前坡（+z）
    -halfW, eaveY, halfD, halfW, eaveY, halfD, ridgeHalf, ridgeY, 0,
    -halfW, eaveY, halfD, ridgeHalf, ridgeY, 0, -ridgeHalf, ridgeY, 0,
    // 後坡（-z）
    halfW, eaveY, -halfD, -halfW, eaveY, -halfD, -ridgeHalf, ridgeY, 0,
    halfW, eaveY, -halfD, -ridgeHalf, ridgeY, 0, ridgeHalf, ridgeY, 0,
    // 右坡（+x）
    halfW, eaveY, halfD, halfW, eaveY, -halfD, ridgeHalf, ridgeY, 0,
    // 左坡（-x）
    -halfW, eaveY, -halfD, -halfW, eaveY, halfD, -ridgeHalf, ridgeY, 0,
  ];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export const SHURI_ROOF_TILE_LINES = 7;
