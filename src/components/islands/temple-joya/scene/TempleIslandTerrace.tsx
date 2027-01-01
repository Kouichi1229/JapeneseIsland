"use client";

/**
 * 古剎・除夜鐘島的島台量體。
 *
 * 島台是圓角和風平台（地坪 Y = 0），中央鋪淺青灰石板參道、兩側枯山水白砂礫，
 * 西端就是登島落點。所有尺寸都讀 `data/culture/templeIsland`，
 * 走面與碰撞由 `features/culture/temple/engine` 決定。
 */
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  TEMPLE_GARDEN_STRIPS,
  TEMPLE_ISLAND,
  TEMPLE_MAIN_PATH,
} from "@/data/culture/templeIsland";
import type { TemplePaving } from "@/data/culture/templeGroups";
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

/** 古剎島台：圓角平台，頂面 y = 0，側面往海面下延伸 1.6m。 */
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

/**
 * 古剎島中央參道與兩側枯山水白砂礫。
 *
 * 鋪面隨古剎切換：淺草／京都是石板、奈良是寬闊碎石參道、鎌倉是石階紋理，
 * 三者都貼在同一個平面上，走面與感應圈高度完全不受影響。
 */
export function TempleStonePath({ paving = "stone" }: { paving?: TemplePaving }) {
  const { x0, x1, z0, z1 } = TEMPLE_MAIN_PATH;
  const length = x1 - x0;
  const midZ = (z0 + z1) / 2;
  // 石板接縫：貼在整片石板「上方」的細窄壓條，不與石板共面，因此不會閃爍。
  const joints = Array.from({ length: 12 }, (_, index) => x0 + 0.8 + index * (length - 1.6) / 11);
  const stepRidges = Array.from({ length: 16 }, (_, index) => x0 + 0.6 + index * (length - 1.2) / 15);
  return <group>
    {paving === "gravel" ? <>
      {/* 奈良：寬闊碎石參道，兩側以耙痕收邊 */}
      <mesh position={[(x0 + x1) / 2, 0.017, midZ]} material={M.gravel} receiveShadow>
        <boxGeometry args={[length, 0.034, z1 - z0 + 0.6]} />
      </mesh>
      {[0.22, 0.5, 0.78].map((t) => <mesh
        key={`gravel-rake-${t}`}
        position={[(x0 + x1) / 2, 0.036, z0 - 0.3 + (z1 - z0 + 0.6) * t]}
        material={M.rim}
      >
        <boxGeometry args={[length - 0.5, 0.008, 0.06]} />
      </mesh>)}
    </> : <>
      {/* 單一連續石板平面：一片到底，不與石階或任何量體重疊 */}
      <mesh position={[(x0 + x1) / 2, 0.015, midZ]} material={M.stonePath} receiveShadow>
        <boxGeometry args={[length, 0.03, z1 - z0]} />
      </mesh>
      {paving === "stone-steps" && stepRidges.map((x) => <mesh
        key={`stone-step-${x.toFixed(2)}`}
        position={[x, 0.036, midZ]}
        material={M.stonePathAlt}
        receiveShadow
      >
        <boxGeometry args={[0.16, 0.014, z1 - z0 - 0.06]} />
      </mesh>)}
      {paving === "stone" && joints.map((x) => <mesh key={`joint-${x.toFixed(2)}`} position={[x, 0.032, midZ]} material={M.stonePathAlt}>
        <boxGeometry args={[0.08, 0.006, z1 - z0 - 0.1]} />
      </mesh>)}
    </>}
    {TEMPLE_GARDEN_STRIPS.map(([gz0, gz1]) => <group key={`gravel-${gz0}`}>
      <mesh position={[(x0 + x1) / 2, 0.011, (gz0 + gz1) / 2]} material={M.gravel} receiveShadow>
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
