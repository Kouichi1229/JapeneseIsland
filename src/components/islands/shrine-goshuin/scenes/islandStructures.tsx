"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import {
  SHRINE_MATERIALS as M,
  getVegetationMaterials,
  type ShrineGroundPalette,
} from "../shrineSceneMaterials";
import { SHRINE_PLATEAU } from "@/data/culture/templeIsland";
import type { ForestInstance } from "./forest";
import { WORLD_FLOAT_LABEL_CLASS } from "@/components/world/WorldFloatLabel";

export function InstancedEvergreens({ trees, palette }: { trees: ForestInstance[]; palette: ShrineGroundPalette }) {
  const trunk = useRef<THREE.InstancedMesh>(null);
  const deep = useRef<THREE.InstancedMesh>(null);
  const mid = useRef<THREE.InstancedMesh>(null);
  const light = useRef<THREE.InstancedMesh>(null);
  const vegetation = useMemo(() => getVegetationMaterials(palette), [palette]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    trees.forEach((tree, index) => {
      const place = (mesh: THREE.InstancedMesh | null, y: number) => {
        if (!mesh) return;
        dummy.position.set(tree.x, y * tree.scale, tree.z);
        dummy.rotation.set(0, tree.rotation, 0);
        dummy.scale.setScalar(tree.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      };
      place(trunk.current, 0.9);
      place(deep.current, 1.55);
      place(mid.current, 2.5);
      place(light.current, 3.4);
    });
    for (const mesh of [trunk.current, deep.current, mid.current, light.current]) {
      if (mesh) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
      }
    }
  }, [trees]);

  return <>
    <instancedMesh ref={trunk} args={[undefined, undefined, trees.length]} material={M.trunk} frustumCulled={false}>
      <cylinderGeometry args={[0.16, 0.24, 1.8, 5]} />
    </instancedMesh>
    <instancedMesh ref={deep} args={[undefined, undefined, trees.length]} material={vegetation.deep} frustumCulled={false}>
      <coneGeometry args={[1.05, 1.9, 6]} />
    </instancedMesh>
    <instancedMesh ref={mid} args={[undefined, undefined, trees.length]} material={vegetation.mid} frustumCulled={false}>
      <coneGeometry args={[0.78, 1.6, 6]} />
    </instancedMesh>
    <instancedMesh ref={light} args={[undefined, undefined, trees.length]} material={vegetation.light} frustumCulled={false}>
      <coneGeometry args={[0.5, 1.3, 6]} />
    </instancedMesh>
  </>;
}

export function InstancedShrubs({ shrubs, palette }: { shrubs: ForestInstance[]; palette: ShrineGroundPalette }) {
  const deep = useRef<THREE.InstancedMesh>(null);
  const light = useRef<THREE.InstancedMesh>(null);
  const vegetation = useMemo(() => getVegetationMaterials(palette), [palette]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    shrubs.forEach((shrub, index) => {
      const target = index % 2 === 0 ? deep.current : light.current;
      if (!target) return;
      dummy.position.set(shrub.x, 0.42 * shrub.scale, shrub.z);
      dummy.rotation.set(0, shrub.rotation, 0);
      dummy.scale.set(shrub.scale, shrub.scale * 0.82, shrub.scale);
      dummy.updateMatrix();
      target.setMatrixAt(index, dummy.matrix);
    });
    for (const mesh of [deep.current, light.current]) {
      if (mesh) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
      }
    }
  }, [shrubs]);

  return <>
    <instancedMesh ref={deep} args={[undefined, undefined, shrubs.length]} material={vegetation.deep} frustumCulled={false}>
      <icosahedronGeometry args={[0.62, 0]} />
    </instancedMesh>
    <instancedMesh ref={light} args={[undefined, undefined, shrubs.length]} material={vegetation.light} frustumCulled={false}>
      <icosahedronGeometry args={[0.56, 0]} />
    </instancedMesh>
  </>;
}

export function InstancedLanterns({ positions }: { positions: Array<[number, number, number]> }) {
  const base = useRef<THREE.InstancedMesh>(null);
  const post = useRef<THREE.InstancedMesh>(null);
  const chamber = useRef<THREE.InstancedMesh>(null);
  const cap = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    positions.forEach((position, index) => {
      const place = (mesh: THREE.InstancedMesh | null, y: number) => {
        if (!mesh) return;
        dummy.position.set(position[0], position[1] + y, position[2]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      };
      place(base.current, 0.12);
      place(post.current, 0.66);
      place(chamber.current, 1.2);
      place(cap.current, 1.46);
    });
    for (const mesh of [base.current, post.current, chamber.current, cap.current]) {
      if (mesh) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
      }
    }
  }, [positions]);

  return <>
    <instancedMesh ref={base} args={[undefined, undefined, positions.length]} material={M.stone} frustumCulled={false}>
      <cylinderGeometry args={[0.34, 0.42, 0.24, 6]} />
    </instancedMesh>
    <instancedMesh ref={post} args={[undefined, undefined, positions.length]} material={M.stone} frustumCulled={false}>
      <cylinderGeometry args={[0.14, 0.18, 0.86, 6]} />
    </instancedMesh>
    <instancedMesh ref={chamber} args={[undefined, undefined, positions.length]} material={M.glow} frustumCulled={false}>
      <boxGeometry args={[0.4, 0.42, 0.4]} />
    </instancedMesh>
    <instancedMesh ref={cap} args={[undefined, undefined, positions.length]} material={M.stone} frustumCulled={false}>
      <coneGeometry args={[0.46, 0.32, 4]} />
    </instancedMesh>
  </>;
}

export function GreatTorii({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    {[-2.8, 2.8].map((x) => <group key={`torii-pillar-${x}`}>
      <mesh position={[x, 3.1, 0]} material={M.vermilion}>
        <cylinderGeometry args={[0.3, 0.38, 6.2, 8]} />
      </mesh>
      <mesh position={[x, 0.16, 0]} material={M.stone}>
        <cylinderGeometry args={[0.52, 0.58, 0.32, 8]} />
      </mesh>
    </group>)}
    <mesh position={[0, 6.5, 0]} material={M.vermilion}>
      <boxGeometry args={[7.8, 0.34, 0.62]} />
    </mesh>
    <mesh position={[0, 6.86, 0]} material={M.vermilionDark}>
      <boxGeometry args={[8.4, 0.4, 0.78]} />
    </mesh>
    <mesh position={[0, 4.6, 0]} material={M.vermilion}>
      <boxGeometry args={[6.4, 0.34, 0.42]} />
    </mesh>
    <mesh position={[0, 5.5, 0]} material={M.vermilion}>
      <boxGeometry args={[0.74, 1.5, 0.22]} />
    </mesh>
    <mesh position={[0, 5.5, 0.14]} material={M.gold}>
      <boxGeometry args={[0.44, 1.05, 0.04]} />
    </mesh>
  </group>;
}

export function Temizuya({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.12, 0]} material={M.stone}>
      <boxGeometry args={[3.8, 0.24, 3]} />
    </mesh>
    {[[-1.3, -0.9], [1.3, -0.9], [-1.3, 0.9], [1.3, 0.9]].map(([x, z]) => <mesh key={`temizu-post-${x}-${z}`} position={[x, 1.15, z]} material={M.wood}>
      <boxGeometry args={[0.16, 2.3, 0.16]} />
    </mesh>)}
    <mesh position={[0, 2.4, 0]} material={M.roof}>
      <boxGeometry args={[3.4, 0.16, 2.5]} />
    </mesh>
    <mesh position={[0, 2.55, 0]} material={M.roof}>
      <boxGeometry args={[2.6, 0.16, 1.9]} />
    </mesh>
    <mesh position={[0, 0.55, 0]} material={M.stone}>
      <boxGeometry args={[2.2, 0.7, 1.1]} />
    </mesh>
    <mesh position={[0, 0.92, 0]} material={M.water}>
      <boxGeometry args={[1.9, 0.06, 0.8]} />
    </mesh>
    {[-0.7, 0, 0.7].map((x) => <mesh key={`ladle-${x}`} position={[x, 1.05, 0.18]} rotation={[0, 0, Math.PI / 2.4]} material={M.darkWood}>
      <cylinderGeometry args={[0.045, 0.045, 0.7, 5]} />
    </mesh>)}
  </group>;
}

export function WoodLantern({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.1, 0]} material={M.darkWood}>
      <boxGeometry args={[0.44, 0.2, 0.44]} />
    </mesh>
    <mesh position={[0, 0.85, 0]} material={M.darkWood}>
      <boxGeometry args={[0.12, 1.5, 0.12]} />
    </mesh>
    <mesh position={[0, 1.75, 0]} material={M.glow}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
    </mesh>
    <mesh position={[0, 2.08, 0]} material={M.roof}>
      <coneGeometry args={[0.46, 0.26, 4]} />
    </mesh>
  </group>;
}

export function Shamusho({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.12, 0]} material={M.stone}>
      <boxGeometry args={[4.8, 0.24, 3.6]} />
    </mesh>
    <mesh position={[0, 0.9, 0]} material={M.plaster}>
      <boxGeometry args={[4.2, 1.8, 3]} />
    </mesh>
    <mesh position={[0, 1.95, 0]} material={M.roof}>
      <boxGeometry args={[4.8, 0.2, 3.6]} />
    </mesh>
    <mesh position={[0, 2.25, 0]} material={M.roof}>
      <boxGeometry args={[3.6, 0.18, 2.8]} />
    </mesh>
    <mesh position={[0, 0.95, 1.55]} material={M.wood}>
      <boxGeometry args={[2.6, 0.16, 0.5]} />
    </mesh>
    <mesh position={[0, 0.55, 1.55]} material={M.darkWood}>
      <boxGeometry args={[2.4, 0.7, 0.4]} />
    </mesh>
    <mesh position={[0, 1.45, 1.52]} material={M.plaster}>
      <boxGeometry args={[1.4, 0.5, 0.08]} />
    </mesh>
    <Html position={[0, 2.75, 0]} center distanceFactor={18} style={{ pointerEvents: "none" }} zIndexRange={[1, 10]}>
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-shamusho`}>社務所</span>
    </Html>
  </group>;
}

export function ShrineGround({ palette }: { palette: ShrineGroundPalette }) {
  const materials = useMemo(() => ({
    ground: new THREE.MeshStandardMaterial({ color: palette.ground, roughness: 1, flatShading: true }),
    path: new THREE.MeshStandardMaterial({ color: palette.path, roughness: 0.95 }),
    edge: new THREE.MeshStandardMaterial({ color: palette.edge, roughness: 1, flatShading: true }),
  }), [palette]);

  // 島台右緣縮到海峽西岸，右側海面才能擴建獨立的古寺島台（見 data/culture/templeIsland）。
  const plateau: [number, number, number] = [SHRINE_PLATEAU.width, 0.44, SHRINE_PLATEAU.depth];
  const plateauCenter: [number, number, number] = [SHRINE_PLATEAU.centerX, -0.22, SHRINE_PLATEAU.centerZ];

  if (palette.water) {
    return <group>
      <mesh position={plateauCenter} material={materials.ground}>
        <boxGeometry args={plateau} />
      </mesh>
      <mesh position={[0, 0.28, 4]} material={M.lightWood}>
        <boxGeometry args={[7, 0.12, 30]} />
      </mesh>
    </group>;
  }

  return <group>
    <mesh position={plateauCenter} material={materials.ground}>
      <boxGeometry args={plateau} />
    </mesh>
    <mesh position={[0, 0.01, -2]} material={M.moss}>
      <boxGeometry args={[9, 0.06, 48]} />
    </mesh>
    <mesh position={[0, 0.02, -2]} material={materials.path}>
      <boxGeometry args={[4.4, 0.1, 48]} />
    </mesh>
    {[-2.9, 2.9].map((x) => <mesh key={`gravel-${x}`} position={[x, 0.03, -2]} material={materials.edge}>
      <boxGeometry args={[1.4, 0.12, 48]} />
    </mesh>)}
    {Array.from({ length: 16 }, (_, index) => <mesh
      key={`slab-${index}`}
      position={[0, 0.075, 19 - index * 2.8]}
      material={materials.edge}
    >
      <boxGeometry args={[4.2, 0.02, 0.14]} />
    </mesh>)}
  </group>;
}
