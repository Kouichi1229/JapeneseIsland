"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GameIcon } from "@/components/ui/GameIcons";
import { canvasDpr, canvasGl, canvasShadowMapSize } from "@/utils/canvasQuality";
import { SceneResourceCleanup, guardWebGLContext } from "@/utils/threeResources";
import { usePageHidden } from "@/hooks/usePageVisibility";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import { SHRINE_MATERIALS } from "../shrineSceneMaterials";
import { HIT_MATERIAL } from "./eggHitBox";
import type { Vec3 } from "./types";

const M = SHRINE_MATERIALS;

/** 八座彩蛋共用同一組模組層級材質，卸載時不可釋放，否則下次開啟要重新上傳。 */
export const EGG_SHARED_MATERIALS: ReadonlySet<THREE.Material> = new Set<THREE.Material>([
  ...Object.values(M),
  HIT_MATERIAL,
]);

export type EggCamera = { position: Vec3; fov: number };

/**
 * 所有彩蛋共用同一個 Canvas 外殼：統一 PCF 陰影、context 遺失防護與卸載釋放。
 * 八座神社一次只會掛載一個 EggCanvas，不會與背景主場景同時爭奪 GPU 記憶體。
 * capture=true 時開啟 preserveDrawingBuffer，讓嚴島神社能直接 toDataURL 存成 PNG。
 */
export function EggCanvas({ camera, capture = false, children }: { camera: EggCamera; capture?: boolean; children: React.ReactNode }) {
  const pageHidden = usePageHidden();
  const mobile = useMobileViewport();
  const gl = useMemo(() => (capture ? { ...canvasGl(mobile), preserveDrawingBuffer: true } : canvasGl(mobile)), [capture, mobile]);
  return <Canvas
    shadows="percentage"
    frameloop={pageHidden ? "never" : "always"}
    dpr={canvasDpr(mobile)}
    gl={gl}
    onCreated={guardWebGLContext}
    camera={camera}
  >
    <SceneResourceCleanup keepMaterials={EGG_SHARED_MATERIALS} />
    {children}
  </Canvas>;
}

/** 把 WebGL renderer／scene／camera 交給外層，供拍照彩蛋同步重繪後擷取畫面。 */
export function CaptureBridge({ onReady }: { onReady: (context: { gl: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera }) => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useEffect(() => { onReady({ gl, scene, camera }); }, [camera, gl, onReady, scene]);
  return null;
}

/**
 * 已完成狀態徽章：霧面柔綠、無高光外框，附勾選 SVG，避免被誤認為可按的黃色按鈕。
 * 仍使用 disabled button，讓「不可再點擊」在語意與鍵盤焦點上都成立。
 */
export function DoneBadge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <button type="button" className={`shrine-egg-done-badge ${className}`.trim()} disabled>
    <GameIcon name="check" size={14} />
    <span>{children}</span>
  </button>;
}

export function EggLights() {
  const mobile = useMobileViewport();
  return <>
    <ambientLight intensity={0.72} />
    <hemisphereLight args={["#fff7e4", "#8d7d64", 0.7]} />
    <directionalLight position={[5, 9, 6]} intensity={1.15} color="#fff1d6" castShadow shadow-mapSize-width={canvasShadowMapSize(mobile)} shadow-mapSize-height={canvasShadowMapSize(mobile)} />
    <pointLight position={[0, 3.2, 3]} intensity={9} distance={13} decay={2} color="#ffcf8a" />
  </>;
}

/** 擴散波紋：水面、玉砂利與拍手都用同一組低面數環形動畫。 */
export function Ripple({ active, delay = 0, color = "#bfe9f5", y = 0.02, maxScale = 1.6 }: { active: boolean; delay?: number; color?: string; y?: number; maxScale?: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    if (!active) {
      mesh.current.visible = false;
      return;
    }
    if (started.current === null) started.current = clock.elapsedTime + delay;
    const elapsed = clock.elapsedTime - started.current;
    if (elapsed < 0) {
      mesh.current.visible = false;
      return;
    }
    mesh.current.visible = true;
    const cycle = elapsed % 2.2;
    mesh.current.scale.setScalar(0.25 + cycle * maxScale);
    (mesh.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.46 * (1 - cycle / 2.2));
  });
  return <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
    <ringGeometry args={[0.78, 1, 40]} />
    <meshBasicMaterial color={color} transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
  </mesh>;
}

export function Ground({ color = "#d8cbb2", y = 0 }: { color?: string; y?: number }) {
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
    <planeGeometry args={[60, 60]} />
    <meshStandardMaterial color={color} roughness={0.95} />
  </mesh>;
}

export function FloatingTag({ children, position, tone = "light" }: { children: React.ReactNode; position: Vec3; tone?: "light" | "dark" }) {
  return <Html position={position} center distanceFactor={9} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
    <div className={`shrine-egg3d-tag ${tone === "dark" ? "is-dark" : ""}`}>{children}</div>
  </Html>;
}
