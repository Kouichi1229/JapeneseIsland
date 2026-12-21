/**
 * 3D 染坊場景的組裝：資源清理、鏡頭轉場、燈光與各階段要顯示的物件。
 */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { IndigoBand, IndigoFoldType, IndigoPattern } from "@/features/culture/crafts/indigoDye";
import type { CraftPoint as Point } from "../../craftMath";
import { DYE_IMMERSE_OFFSET, type IndigoStep } from "../indigoGameData";
import { Droplets, BambooRack, IndigoFloor, IndigoVat } from "./IndigoProps3D";
import { FoldedCloth, HangingCloth } from "./IndigoCloth3D";
import {
  CLOTH_DIP_Y,
  CLOTH_REST_Y,
  HANGING_CLOTH_CENTER_Y,
  RACK_Z,
  REVEAL_VIEW,
  WORK_VIEW,
} from "./indigoSceneGeometry";

export function SceneDisposer() {
  const { gl, scene } = useThree();
  useEffect(() => () => {
    const disposeMaterial = (material: THREE.Material) => {
      Object.values(material as unknown as Record<string, unknown>).forEach((value) => {
        if (value instanceof THREE.Texture) value.dispose();
      });
      material.dispose();
    };
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(material)) material.forEach(disposeMaterial);
      else if (material) disposeMaterial(material);
    });
    try {
      gl.dispose();
      gl.forceContextLoss();
    } catch {
      // 某些瀏覽器在 canvas 已移除後會拒絕 context loss，忽略即可。
    }
  }, [gl, scene]);
  return null;
}

export function CameraRig({ reveal, onSettled }: { reveal: boolean; onSettled: () => void }) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 1.0, 0));
  const settled = useRef(false);
  const onSettledRef = useRef(onSettled);

  useEffect(() => {
    onSettledRef.current = onSettled;
  }, [onSettled]);

  useEffect(() => {
    settled.current = false;
  }, [reveal]);

  useFrame((_, delta) => {
    if (reveal && settled.current) return;
    const view = reveal ? REVEAL_VIEW : WORK_VIEW;
    const alpha = 1 - Math.exp(-3.6 * Math.min(0.1, Math.max(0.001, delta)));
    camera.position.lerp(view.position, alpha);
    target.current.lerp(view.target, alpha);
    camera.lookAt(target.current);
    if (reveal && camera.position.distanceTo(view.position) < 0.05) {
      settled.current = true;
      onSettledRef.current();
    }
  });
  return null;
}

export interface IndigoSceneProps {
  step: IndigoStep;
  foldType: IndigoFoldType | null;
  previewFold: IndigoFoldType;
  bands: IndigoBand[];
  drag: { start: Point; current: Point } | null;
  clothOffset: number;
  dyeProgress: number;
  clothColor: string;
  pattern: IndigoPattern | null;
  droplets: boolean;
}

export function IndigoScene({
  step,
  foldType,
  previewFold,
  bands,
  drag,
  clothOffset,
  clothColor,
  pattern,
  droplets,
}: IndigoSceneProps) {
  const reveal = step === "reveal";
  const [orbitReady, setOrbitReady] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const activeFold = foldType ?? previewFold;
  const clothY = CLOTH_REST_Y - clothOffset * (CLOTH_REST_Y - CLOTH_DIP_Y);
  const immersed = step === "dye" && clothOffset >= DYE_IMMERSE_OFFSET;

  useEffect(() => {
    if (!reveal) setOrbitReady(false);
  }, [reveal]);

  useEffect(() => {
    if (reveal) setAutoRotate(true);
  }, [reveal]);

  return <>
    <SceneDisposer />
    <CameraRig reveal={reveal} onSettled={() => setOrbitReady(true)} />

    <ambientLight intensity={0.68} />
    <hemisphereLight args={["#fff7e8", "#4a3a2a", 0.62]} />
    <directionalLight position={[3.4, 5.2, 4.2]} intensity={1.2} color="#fff2d8" />
    <directionalLight position={[-3.8, 2.8, -3.4]} intensity={0.34} color="#ffe0b8" />
    <pointLight position={[0, 2.2, 1.0]} intensity={0.34} color="#fff4dd" distance={7} />

    <IndigoFloor />
    <BambooRack />
    <IndigoVat immersed={immersed} />

    {reveal && pattern
      ? <>
        <HangingCloth pattern={pattern} />
        <Droplets active={droplets} />
      </>
      : <>
        <FoldedCloth
          foldType={activeFold}
          bands={bands}
          drag={drag}
          clothY={clothY}
          clothColor={clothColor}
          spin={step === "fold"}
        />
        <Droplets active={droplets} />
      </>}

    {reveal && orbitReady && <OrbitControls
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      autoRotate={autoRotate}
      autoRotateSpeed={1.2}
      minDistance={1.8}
      maxDistance={6.8}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2.05}
      target={[0, HANGING_CLOTH_CENTER_Y, RACK_Z]}
      onStart={() => setAutoRotate(false)}
    />}
  </>;
}
