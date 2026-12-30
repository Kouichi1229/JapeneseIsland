import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  createChibiFaceGeometry,
  deformChibiHeadPoint,
} from '../../components/avatar/ChibiHeadAndHair';

const RADIUS = 0.42;
const LIFT = RADIUS * 0.012;
const PHI_START = Math.PI * 0.24;
const PHI_LENGTH = Math.PI * 0.52;
const THETA_START = Math.PI * 0.24;
const THETA_LENGTH = Math.PI * 0.54;

/** 由 SphereGeometry 的 uv 還原「未變形球面」上的取樣點，也就是頭殼同一點的來源座標。 */
function spherePointAt(uvX: number, uvY: number, out: THREE.Vector3): THREE.Vector3 {
  const phi = PHI_START + uvX * PHI_LENGTH;
  const theta = THETA_START + (1 - uvY) * THETA_LENGTH;
  return out.set(
    -RADIUS * Math.cos(phi) * Math.sin(theta),
    RADIUS * Math.cos(theta),
    RADIUS * Math.sin(phi) * Math.sin(theta),
  );
}

describe('五官貼圖層不得陷進頭殼', () => {
  it('整片五官都建在頭殼同一份變形上，且浮出固定間距', () => {
    const face = createChibiFaceGeometry(RADIUS);
    const position = face.attributes.position;
    const uv = face.attributes.uv;
    const vertex = new THREE.Vector3();
    const source = new THREE.Vector3();
    const surface = new THREE.Vector3();
    let worstLift = Number.POSITIVE_INFINITY;
    let worstY = 0;

    for (let i = 0; i < position.count; i += 1) {
      vertex.set(position.getX(i), position.getY(i), position.getZ(i));
      spherePointAt(uv.getX(i), uv.getY(i), source);
      deformChibiHeadPoint(source.x, source.y, source.z, RADIUS, surface);
      const lift = vertex.distanceTo(surface);
      if (lift < worstLift) {
        worstLift = lift;
        worstY = vertex.y;
      }
      assert.ok(
        vertex.length() > surface.length(),
        `五官層頂點陷進頭殼：y=${vertex.y.toFixed(3)}`,
      );
    }

    assert.ok(
      worstLift > LIFT * 0.9,
      `五官層最小浮出量 ${worstLift.toFixed(4)} 小於 ${(LIFT * 0.9).toFixed(4)}（最糟位置 y=${worstY.toFixed(3)}）`,
    );
  });

  it('下巴與兩頰（y<0）同樣浮在皮膚外', () => {
    const face = createChibiFaceGeometry(RADIUS);
    const position = face.attributes.position;
    const uv = face.attributes.uv;
    const vertex = new THREE.Vector3();
    const source = new THREE.Vector3();
    const surface = new THREE.Vector3();
    let checked = 0;

    for (let i = 0; i < position.count; i += 1) {
      vertex.set(position.getX(i), position.getY(i), position.getZ(i));
      if (vertex.y > -RADIUS * 0.05) continue;
      spherePointAt(uv.getX(i), uv.getY(i), source);
      deformChibiHeadPoint(source.x, source.y, source.z, RADIUS, surface);
      checked += 1;
      assert.ok(
        vertex.length() - surface.length() > LIFT * 0.5,
        `下臉頰的頂點貼太近：${vertex.toArray().map((value) => value.toFixed(3)).join(',')}`,
      );
    }

    assert.ok(checked > 100, `下半臉取樣數過少（${checked}）`);
  });

  it('五官層不再用 scale.z 補償', () => {
    const source = readFileSync('src/components/world/character/ChibiHead.tsx', 'utf8');
    assert.ok(!source.includes('scale.z'), 'ChibiHead 不應再用 scale.z 把五官層推出頭殼');
  });
});
