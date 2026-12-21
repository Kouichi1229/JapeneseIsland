/**
 * 3D 染坊的固定道具：地板、木箍染缸、液面波紋、竹製晾布架與水珠。
 */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  DROPLET_COUNT,
  DROPLET_SEEDS,
  RACK_BAR_Y,
  RACK_Z,
  VAT_LIQUID_Y,
  VAT_STAVES,
} from "./indigoSceneGeometry";

export function IndigoFloor() {
  return <group>
    <mesh position={[0, -0.12, 0]}>
      <boxGeometry args={[6.4, 0.24, 4.9]} />
      <meshStandardMaterial color="#7a5334" roughness={0.92} />
    </mesh>
    {[-1.7, -0.85, 0, 0.85, 1.7].map((z) => <mesh key={`plank-${z}`} position={[0, 0.004, z]}>
      <boxGeometry args={[6.2, 0.02, 0.03]} />
      <meshStandardMaterial color="#5f3f27" roughness={0.9} />
    </mesh>)}
  </group>;
}

export function VatRipples({ active }: { active: boolean }) {
  const meshes = useRef<Array<THREE.Mesh | null>>([]);
  useFrame(({ clock }) => {
    meshes.current.forEach((mesh, index) => {
      if (!mesh) return;
      const material = mesh.material as THREE.MeshBasicMaterial;
      if (!active) {
        mesh.visible = false;
        material.opacity = 0;
        return;
      }
      mesh.visible = true;
      const phase = (clock.elapsedTime * 0.55 + index / 3) % 1;
      mesh.scale.setScalar(0.35 + phase * 1.05);
      material.opacity = (1 - phase) * 0.42;
    });
  });
  return <group position={[0, VAT_LIQUID_Y + 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    {[0, 1, 2].map((index) => <mesh
      key={`ripple-${index}`}
      ref={(node) => { meshes.current[index] = node; }}
    >
      <ringGeometry args={[0.55, 0.6, 24]} />
      <meshBasicMaterial color="#a8d4f2" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}

export function IndigoVat({ immersed }: { immersed: boolean }) {
  return <group>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.16, 24]} />
      <meshBasicMaterial color="#1a1410" transparent opacity={0.16} depthWrite={false} />
    </mesh>
    <mesh position={[0, 0.03, 0]}>
      <cylinderGeometry args={[0.87, 0.84, 0.06, 20]} />
      <meshStandardMaterial color="#4a3020" roughness={0.92} />
    </mesh>
    <mesh position={[0, 0.46, 0]}>
      <cylinderGeometry args={[0.98, 0.86, 0.9, 20, 1, true]} />
      <meshStandardMaterial color="#7a4f2d" roughness={0.86} side={THREE.DoubleSide} flatShading />
    </mesh>
    {VAT_STAVES.map((angle, index) => <mesh
      key={`stave-${index}`}
      position={[Math.cos(angle) * 0.93, 0.46, Math.sin(angle) * 0.93]}
      rotation={[0, -angle, 0]}
    >
      <boxGeometry args={[0.1, 0.86, 0.06]} />
      <meshStandardMaterial color={index % 2 === 0 ? "#6b4328" : "#81552f"} roughness={0.88} flatShading />
    </mesh>)}
    {[0.22, 0.55, 0.86].map((y, index) => <mesh key={`hoop-${y}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[[0.9, 0.94, 0.97][index], 0.032, 6, 20]} />
      <meshStandardMaterial color="#3c3a38" metalness={0.35} roughness={0.55} />
    </mesh>)}
    <mesh position={[0, VAT_LIQUID_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.87, 32]} />
      <meshStandardMaterial color="#16395c" roughness={0.26} metalness={0.18} transparent opacity={0.58} />
    </mesh>
    <mesh position={[0, VAT_LIQUID_Y + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.87, 32]} />
      <meshBasicMaterial color="#2a5f8e" transparent opacity={0.2} depthWrite={false} />
    </mesh>
    <VatRipples active={immersed} />
  </group>;
}

export function BambooRack() {
  return <group position={[0, 0, RACK_Z]}>
    {[-0.96, 0.96].map((x) => <group key={`post-${x}`}>
      <mesh position={[x, 1.18, 0]}>
        <cylinderGeometry args={[0.055, 0.07, 2.36, 7]} />
        <meshStandardMaterial color="#a9a35a" roughness={0.82} flatShading />
      </mesh>
      {[0.62, 1.42].map((y) => <mesh key={`node-${y}`} position={[x, y, 0]}>
        <cylinderGeometry args={[0.072, 0.072, 0.06, 7]} />
        <meshStandardMaterial color="#7f7a3e" roughness={0.86} />
      </mesh>)}
      <mesh position={[x, 0.03, 0]}>
        <boxGeometry args={[0.22, 0.06, 0.52]} />
        <meshStandardMaterial color="#6d5a3a" roughness={0.9} />
      </mesh>
    </group>)}
    <mesh position={[0, RACK_BAR_Y, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.06, 0.06, 2.16, 7]} />
      <meshStandardMaterial color="#b6ae62" roughness={0.8} flatShading />
    </mesh>
    {[-0.94, 0.94].map((x) => <mesh key={`bar-joint-${x}`} position={[x, RACK_BAR_Y, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.075, 0.075, 0.07, 7]} />
      <meshStandardMaterial color="#7f7a3e" roughness={0.86} />
    </mesh>)}
    <mesh position={[0, 0.52, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.04, 0.04, 1.88, 6]} />
      <meshStandardMaterial color="#8e8848" roughness={0.86} />
    </mesh>
  </group>;
}

export function Droplets({ active }: { active: boolean }) {
  const geometry = useMemo(() => {
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("position", new THREE.BufferAttribute(new Float32Array(DROPLET_COUNT * 3), 3));
    return buffer;
  }, []);
  const dropsRef = useRef(DROPLET_SEEDS.map((seed) => ({ ...seed, t: seed.phase })));

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (!active) return;
    const position = geometry.attributes.position as THREE.BufferAttribute;
    dropsRef.current.forEach((drop, index) => {
      drop.t += delta * drop.speed;
      if (drop.t > 1) drop.t = 0;
      position.setXYZ(
        index,
        drop.x + Math.sin(drop.t * 9 + drop.phase * 6) * 0.02,
        1.34 - drop.t * 0.82,
        drop.z,
      );
    });
    position.needsUpdate = true;
  });

  if (!active) return null;
  return <points geometry={geometry}>
    <pointsMaterial color="#bfe4ff" size={0.045} transparent opacity={0.9} depthWrite={false} sizeAttenuation />
  </points>;
}
