"use client";

/**
 * 右區古寺島台與和風石板連通橋的 3D 量體。
 *
 * 島台是圓角和風平台（地坪 Y = 0），中央鋪淺青灰石板參道、兩側枯山水白砂礫；
 * 連通橋橋面 0.1m、兩端緩坡，兩側低矮朱紅／木造護欄。所有尺寸都讀
 * `data/culture/templeIsland`，碰撞與走面由 `features/culture/temple/engine` 決定。
 */
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  TEMPLE_APPROACH,
  TEMPLE_BRIDGE,
  TEMPLE_GARDEN_STRIPS,
  TEMPLE_ISLAND,
  TEMPLE_MAIN_PATH,
  TEMPLE_SEA_CHANNEL,
} from "@/data/culture/templeIsland";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";

/** 依參數建立並在卸載時釋放的幾何體。 */
function useGeometry(factory: () => THREE.BufferGeometry, deps: readonly unknown[]) {
  const geometry = useMemo(factory, deps as never);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/** 圓角矩形輪廓（直接以世界 XZ 定義，擠出後旋轉成水平平台）。 */
export function roundedRectShape(
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  radius: number,
): THREE.Shape {
  const shape = new THREE.Shape();
  const r = Math.min(radius, (x1 - x0) / 2, (z1 - z0) / 2);
  shape.moveTo(x0 + r, z0);
  shape.lineTo(x1 - r, z0);
  shape.quadraticCurveTo(x1, z0, x1, z0 + r);
  shape.lineTo(x1, z1 - r);
  shape.quadraticCurveTo(x1, z1, x1 - r, z1);
  shape.lineTo(x0 + r, z1);
  shape.quadraticCurveTo(x0, z1, x0, z1 - r);
  shape.lineTo(x0, z0 + r);
  shape.quadraticCurveTo(x0, z0, x0 + r, z0);
  return shape;
}

/** 古寺島台：圓角平台，頂面 y = 0，側面往海面下延伸 1.6m。 */
export function TempleIslandPlatform() {
  const geometry = useGeometry(() => {
    const shape = roundedRectShape(
      TEMPLE_ISLAND.minX, TEMPLE_ISLAND.maxX, TEMPLE_ISLAND.minZ, TEMPLE_ISLAND.maxZ,
      TEMPLE_ISLAND.cornerRadius,
    );
    return new THREE.ExtrudeGeometry(shape, { depth: 1.6, bevelEnabled: false, curveSegments: 8 });
  }, []);
  return <mesh
    geometry={geometry}
    material={[M.deck, M.cliff]}
    rotation={[Math.PI / 2, 0, 0]}
    position={[0, 0, 0]}
    receiveShadow
  />;
}

/** 兩座島台之間的海峽水面。 */
export function TempleSeaChannel() {
  const width = TEMPLE_SEA_CHANNEL.x1 - TEMPLE_SEA_CHANNEL.x0;
  const depth = TEMPLE_SEA_CHANNEL.z1 - TEMPLE_SEA_CHANNEL.z0;
  return <mesh
    position={[
      TEMPLE_SEA_CHANNEL.x0 + width / 2,
      TEMPLE_SEA_CHANNEL.surfaceY - 0.11,
      TEMPLE_SEA_CHANNEL.z0 + depth / 2,
    ]}
    material={M.sea}
  >
    <boxGeometry args={[width, 0.22, depth]} />
  </mesh>;
}

/** 古寺島中央石板參道與兩側枯山水白砂礫。 */
export function TempleStonePath() {
  const { x0, x1, z0, z1 } = TEMPLE_MAIN_PATH;
  const length = x1 - x0;
  const joints = Array.from({ length: 10 }, (_, index) => x0 + 0.9 + index * (length - 1.8) / 9);
  return <group>
    <mesh position={[(x0 + x1) / 2, 0.015, (z0 + z1) / 2]} material={M.stonePath}>
      <boxGeometry args={[length, 0.03, z1 - z0]} />
    </mesh>
    {joints.map((x) => <mesh key={`joint-${x.toFixed(2)}`} position={[x, 0.032, (z0 + z1) / 2]} material={M.stonePathAlt}>
      <boxGeometry args={[0.12, 0.014, z1 - z0]} />
    </mesh>)}
    {TEMPLE_GARDEN_STRIPS.map(([gz0, gz1]) => <group key={`gravel-${gz0}`}>
      <mesh position={[(x0 + x1) / 2, 0.011, (gz0 + gz1) / 2]} material={M.gravel}>
        <boxGeometry args={[length - 0.4, 0.022, gz1 - gz0]} />
      </mesh>
      {[0.3, 0.6, 0.9].map((t) => <mesh
        key={`rake-${gz0}-${t}`}
        position={[(x0 + x1) / 2, 0.024, gz0 + (gz1 - gz0) * t]}
        material={M.rim}
      >
        <boxGeometry args={[length - 0.9, 0.012, 0.05]} />
      </mesh>)}
    </group>)}
  </group>;
}

/** 神社島東側引道：石板鋪面＋兩側白砂礫，把中央參道接到連通橋。 */
export function TempleApproachPaving() {
  const { x0, x1, z0, z1 } = TEMPLE_APPROACH.paving;
  return <group>
    <mesh position={[(x0 + x1) / 2, 0.012, (z0 + z1) / 2]} material={M.stonePath}>
      <boxGeometry args={[x1 - x0, 0.024, z1 - z0]} />
    </mesh>
    {[[0.9, 3.4], [6.6, 9.1]].map(([gz0, gz1]) => <mesh
      key={`approach-gravel-${gz0}`}
      position={[(x0 + x1) / 2, 0.008, (gz0 + gz1) / 2]}
      material={M.gravel}
    >
      <boxGeometry args={[x1 - x0, 0.016, gz1 - gz0]} />
    </mesh>)}
  </group>;
}

/** 和風石板連通橋：橋面兩端緩坡，兩側低矮朱紅護欄（護欄位置與碰撞盒共用同一組常數）。 */
export function TempleBridge() {
  const deck = useGeometry(() => {
    const { x0, x1, deckY, rampLength } = TEMPLE_BRIDGE;
    const shape = new THREE.Shape();
    shape.moveTo(x0, -0.42);
    shape.lineTo(x1, -0.42);
    shape.lineTo(x1, 0);
    shape.lineTo(x1 - rampLength, deckY);
    shape.lineTo(x0 + rampLength, deckY);
    shape.lineTo(x0, 0);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: TEMPLE_BRIDGE.deckHalfWidth * 2, bevelEnabled: false });
  }, []);

  const { x0, x1, centerZ, deckHalfWidth, railingOffset, railingThickness, railingHeight, postCount } = TEMPLE_BRIDGE;
  const posts = Array.from({ length: postCount }, (_, index) => x0 + 0.25 + index * (x1 - x0 - 0.5) / (postCount - 1));

  return <group>
    <mesh
      geometry={deck}
      material={M.bridgeDeck}
      position={[0, 0, centerZ - deckHalfWidth]}
      receiveShadow
    />
    {[-1, 1].map((side) => <group key={`bridge-rail-${side}`} position={[0, 0, centerZ + side * railingOffset]}>
      {posts.map((x) => <mesh key={`post-${side}-${x.toFixed(2)}`} position={[x, 0.32, 0]} material={M.darkWood}>
        <boxGeometry args={[0.13, 0.72, railingThickness]} />
      </mesh>)}
      {[railingHeight + 0.04, railingHeight * 0.62].map((y) => <mesh key={`rail-${side}-${y}`} position={[(x0 + x1) / 2, y, 0]} material={M.vermilion}>
        <boxGeometry args={[x1 - x0, 0.075, 0.085]} />
      </mesh>)}
      {[x0, x1].map((x) => <mesh key={`cap-${side}-${x}`} position={[x, 0.74, 0]} material={M.vermilionDark}>
        <boxGeometry args={[0.2, 0.1, 0.2]} />
      </mesh>)}
    </group>)}
  </group>;
}
