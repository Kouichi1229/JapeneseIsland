"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import { JAPAN_REGION_IDS } from "@/features/culture/constants";
import type { JapanRegionId, PrefectureId } from "@/features/culture/types";
import { getMiniatureMapLayout, type MiniatureMapLayout } from "./miniatureGeometry";
import { REGION_COLORS } from "./regionPalette";
import PrefectureMarker from "./PrefectureMarker";

const TERRAIN_Y = 0.03;
const MARKER_HIT_Y = 0.5;

export interface JapanMiniatureMapProps {
  focusRegion: JapanRegionId | null;
  selectedId: PrefectureId | null;
  onSelect: (id: PrefectureId | null) => void;
  mobile: boolean;
}

/**
 * 微縮日本列島：八大地方分色地形 + 47 縣市 marker + 低面數地標。
 *
 * 幾何全部在掛載時建立一次（useMemo），材質依地方共用；離開場景時 dispose，
 * 因此反覆進出島嶼不會累積 GPU 資源。地形三角形數約等於輪廓頂點數（≈5,000），
 * 符合 PRD §6.1 的微縮地形 8,000 triangles 預算。
 */
export default function JapanMiniatureMap({ focusRegion, selectedId, onSelect, mobile }: JapanMiniatureMapProps) {
  const layout = useMemo<MiniatureMapLayout>(() => getMiniatureMapLayout(), []);
  const { camera, size } = useThree();
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  const terrain = useMemo(() => layout.prefectures.map((prefecture) => {
    const shapes = prefecture.rings.map((ring) => {
      const shape = new THREE.Shape();
      ring.forEach((point, index) => {
        // ShapeGeometry 在 XY 平面建立；rotateX(-90°) 後 y → -z，因此先取 -z 讓南北方向正確。
        if (index === 0) shape.moveTo(point.x, -point.z);
        else shape.lineTo(point.x, -point.z);
      });
      shape.closePath();
      return shape;
    });
    const geometry = new THREE.ShapeGeometry(shapes);
    geometry.rotateX(-Math.PI / 2);
    return { id: prefecture.id, regionId: prefecture.regionId, geometry };
  }), [layout]);

  const materials = useMemo(() => {
    const regionMaterials = {} as Record<JapanRegionId, THREE.MeshStandardMaterial>;
    for (const regionId of JAPAN_REGION_IDS) {
      regionMaterials[regionId] = new THREE.MeshStandardMaterial({
        color: REGION_COLORS[regionId],
        roughness: 0.86,
        metalness: 0.03,
      });
    }
    const dimmedMaterial = new THREE.MeshStandardMaterial({ color: "#8b97a4", roughness: 0.95 });
    return { regionMaterials, dimmedMaterial };
  }, []);

  useEffect(() => () => {
    terrain.forEach((entry) => entry.geometry.dispose());
    Object.values(materials.regionMaterials).forEach((material) => material.dispose());
    materials.dimmedMaterial.dispose();
  }, [terrain, materials]);

  const markerPoints = useMemo(() => layout.prefectures.map((prefecture) => ({
    id: prefecture.id,
    position: new THREE.Vector3(prefecture.marker.x, MARKER_HIT_Y, prefecture.marker.z),
  })), [layout]);

  const findNearestMarker = (pointerX: number, pointerY: number): PrefectureId | null => {
    const threshold = mobile ? 34 : 24;
    const projected = new THREE.Vector3();
    let bestId: PrefectureId | null = null;
    let bestDistance = Infinity;
    for (const marker of markerPoints) {
      projected.copy(marker.position).project(camera);
      if (projected.z > 1) continue;
      const dx = (pointerX - projected.x) * (size.width / 2);
      const dy = (pointerY - projected.y) * (size.height / 2);
      const distance = Math.hypot(dx, dy);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestId = marker.id;
      }
    }
    return bestDistance <= threshold ? bestId : null;
  };

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    pointerStartRef.current = { x: event.nativeEvent.clientX, y: event.nativeEvent.clientY };
  };

  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;
    const moved = Math.hypot(event.nativeEvent.clientX - start.x, event.nativeEvent.clientY - start.y);
    if (moved > 10) return;
    onSelect(findNearestMarker(event.pointer.x, event.pointer.y));
  };

  return <group>
    <mesh position={[0, -0.55, 0]}>
      <boxGeometry args={[layout.width + 2.2, 1, layout.depth + 2.2]} />
      <meshStandardMaterial color="#d8c19b" roughness={0.88} />
    </mesh>
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[layout.width + 1.6, layout.depth + 1.6]} />
      <meshStandardMaterial color="#c7e2ec" roughness={0.62} />
    </mesh>

    {terrain.map((entry) => {
      const dimmed = Boolean(focusRegion && entry.regionId !== focusRegion);
      return <mesh
        key={entry.id}
        geometry={entry.geometry}
        material={dimmed ? materials.dimmedMaterial : materials.regionMaterials[entry.regionId]}
        position={[0, TERRAIN_Y, 0]}
      />;
    })}

    {layout.prefectures.map((prefecture) => <PrefectureMarker
      key={prefecture.id}
      x={prefecture.marker.x}
      z={prefecture.marker.z}
      color={REGION_COLORS[prefecture.regionId]}
      selected={selectedId === prefecture.id}
      dimmed={Boolean(focusRegion && prefecture.regionId !== focusRegion)}
    />)}

    <LandmarkDecorations layout={layout} />

    {/* 最近 marker 判定用的透明平面：整個地圖都可點擊，包含 marker 之間的縫隙。 */}
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
      <planeGeometry args={[layout.width + 4, layout.depth + 4]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  </group>;
}

/** 精選地標：富士山、東京鐵塔、嚴島鳥居、北海道雪人（皆為低面數幾何）。 */
function LandmarkDecorations({ layout }: { layout: MiniatureMapLayout }) {
  const markers = useMemo(() => {
    const map = new Map<PrefectureId, { x: number; z: number }>();
    for (const prefecture of layout.prefectures) map.set(prefecture.id, prefecture.marker);
    return map;
  }, [layout]);

  const fuji = markers.get("shizuoka");
  const tokyo = markers.get("tokyo");
  const hiroshima = markers.get("hiroshima");
  const hokkaido = markers.get("hokkaido");

  return <group>
    {fuji && <group position={[fuji.x + 0.72, TERRAIN_Y, fuji.z + 0.5]} scale={0.85}>
      <mesh position={[0, 0.42, 0]}>
        <coneGeometry args={[0.46, 0.84, 7]} />
        <meshStandardMaterial color="#6f86a8" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.79, 0]}>
        <coneGeometry args={[0.17, 0.22, 7]} />
        <meshStandardMaterial color="#f4f8ff" roughness={0.9} flatShading />
      </mesh>
    </group>}

    {tokyo && <group position={[tokyo.x + 0.62, TERRAIN_Y, tokyo.z - 0.42]}>
      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[0.05, 0.68, 0.05]} />
        <meshStandardMaterial color="#d9534f" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[0.3, 0.04, 0.04]} />
        <meshStandardMaterial color="#f2f2f2" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <coneGeometry args={[0.04, 0.14, 4]} />
        <meshStandardMaterial color="#d9534f" roughness={0.6} />
      </mesh>
    </group>}

    {hiroshima && <group position={[hiroshima.x - 0.62, TERRAIN_Y, hiroshima.z + 0.38]} scale={0.9}>
      {[-0.14, 0.14].map((offset) => <mesh key={offset} position={[offset, 0.2, 0]}>
        <cylinderGeometry args={[0.028, 0.032, 0.4, 5]} />
        <meshStandardMaterial color="#c0402f" roughness={0.7} />
      </mesh>)}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[0.42, 0.05, 0.06]} />
        <meshStandardMaterial color="#c0402f" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.29, 0]}>
        <boxGeometry args={[0.34, 0.04, 0.05]} />
        <meshStandardMaterial color="#c0402f" roughness={0.7} />
      </mesh>
    </group>}

    {hokkaido && <group position={[hokkaido.x + 0.55, TERRAIN_Y, hokkaido.z + 0.45]} scale={0.9}>
      <mesh position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.16, 7, 5]} />
        <meshStandardMaterial color="#f4fbff" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <sphereGeometry args={[0.11, 7, 5]} />
        <meshStandardMaterial color="#f4fbff" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 8]} />
        <meshStandardMaterial color="#c0402f" roughness={0.8} />
      </mesh>
    </group>}
  </group>;
}
