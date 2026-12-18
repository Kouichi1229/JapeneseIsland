"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import { JAPAN_REGION_IDS } from "@/features/culture/constants";
import type { JapanRegionId, PrefectureId } from "@/features/culture/types";
import { getMiniatureMapLayout, type MiniatureMapLayout } from "./miniatureGeometry";
import { REGION_PASTEL_COLORS } from "./regionPalette";
import PrefectureMarker, { PUSHPIN_HEAD_Y } from "./PrefectureMarker";

const TERRAIN_Y = 0.03;
/** 底板垂直位移：合併幾何下移一點，讓平坦列島仍有紙地圖般的厚度陰影。 */
const SLAB_DROP = 0.2;
const OCEAN_Y = -0.44;
const OCEAN_COLOR = "#a8dcf3";
const SLAB_COLOR = "#b7d6e2";

export interface JapanMiniatureMapProps {
  focusRegion: JapanRegionId | null;
  selectedId: PrefectureId | null;
  onSelect: (id: PrefectureId | null) => void;
  mobile: boolean;
}

/**
 * 「開始學習」內的白天版微縮日本列島。
 *
 * 淺藍海洋上鋪著八大地方粉彩分色的 47 縣地形，每個縣市插一根立體大頭針
 * （圓球針頭 + 金屬針尖），點擊針頭即可查看縣市資訊。地形維持 47 個平面
 * ShapeGeometry（≈1,650 triangles），厚度感由「合併成單一幾何」的底板位移產生；
 * 縣界合併成單一 LineSegments（1 次 draw call），沒有貼圖或後製。
 *
 * 外部 3D 島嶼的全像投影（CultureLandmarks 的 GeographyHologramLandmark）不受影響。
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
        color: REGION_PASTEL_COLORS[regionId],
        roughness: 0.88,
        metalness: 0.02,
      });
    }
    const dimmedMaterial = new THREE.MeshStandardMaterial({
      color: "#dfe8ec",
      roughness: 0.94,
      metalness: 0.02,
    });
    return { regionMaterials, dimmedMaterial };
  }, []);

  /** 47 縣輪廓邊線合併成單一幾何：白色縣界只佔 1 次 draw call。 */
  const outlineGeometry = useMemo(() => {
    const positions: number[] = [];
    for (const entry of terrain) {
      const edges = new THREE.EdgesGeometry(entry.geometry, 1);
      const array = edges.getAttribute("position").array as ArrayLike<number>;
      for (let index = 0; index < array.length; index += 1) positions.push(array[index]);
      edges.dispose();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    return geometry;
  }, [terrain]);

  /** 全部 47 縣合併成一片淺色底板：1 次 draw call 撐出列島厚度。 */
  const slabGeometry = useMemo(() => {
    const chunks = terrain.map((entry) => entry.geometry.getAttribute("position").array as ArrayLike<number>);
    const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const positions = new Float32Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      positions.set(chunk, offset);
      offset += chunk.length;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    return geometry;
  }, [terrain]);

  useEffect(() => () => {
    terrain.forEach((entry) => entry.geometry.dispose());
    Object.values(materials.regionMaterials).forEach((material) => material.dispose());
    materials.dimmedMaterial.dispose();
    outlineGeometry.dispose();
    slabGeometry.dispose();
  }, [terrain, materials, outlineGeometry, slabGeometry]);

  const baseRadius = useMemo(
    () => Math.max(layout.width, layout.depth) * 0.42 + 1.4,
    [layout.width, layout.depth],
  );

  const markerPoints = useMemo(() => layout.prefectures.map((prefecture) => ({
    id: prefecture.id,
    position: new THREE.Vector3(prefecture.marker.x, TERRAIN_Y + PUSHPIN_HEAD_Y, prefecture.marker.z),
  })), [layout]);

  const findNearestMarker = (pointerX: number, pointerY: number): PrefectureId | null => {
    const threshold = mobile ? 34 : 24;
    const projected = new THREE.Vector3();
    let bestId: PrefectureId | null = null;
    let bestDistance = Infinity;
    for (const marker of markerPoints) {
      projected.copy(marker.position);
      projected.project(camera);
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

  return <>
    <color attach="background" args={[OCEAN_COLOR]} />
    <group>
      {/* 清澈淺藍海洋：超大圓盤鋪滿整個視野，任何角度都看不到海面邊界。 */}
      <mesh position={[0, OCEAN_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[baseRadius * 3.6, mobile ? 40 : 56]} />
        <meshBasicMaterial color={OCEAN_COLOR} />
      </mesh>

      <mesh geometry={slabGeometry} position={[0, TERRAIN_Y - SLAB_DROP, 0]}>
        <meshStandardMaterial color={SLAB_COLOR} roughness={0.95} />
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

      <lineSegments geometry={outlineGeometry} position={[0, TERRAIN_Y + 0.006, 0]}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.9} depthWrite={false} />
      </lineSegments>

      <group position={[0, TERRAIN_Y, 0]}>
        {layout.prefectures.map((prefecture) => <PrefectureMarker
          key={prefecture.id}
          x={prefecture.marker.x}
          z={prefecture.marker.z}
          selected={selectedId === prefecture.id}
          dimmed={Boolean(focusRegion && prefecture.regionId !== focusRegion)}
        />)}
        <LandmarkDecorations layout={layout} />
      </group>

      {/* 最近 marker 判定用的透明平面：整個地圖都可點擊，包含大頭針之間的縫隙。 */}
      <mesh position={[0, TERRAIN_Y + 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
        <planeGeometry args={[layout.width + 4, layout.depth + 4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  </>;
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
    {fuji && <group position={[fuji.x + 0.72, 0, fuji.z + 0.5]} scale={0.85}>
      <mesh position={[0, 0.42, 0]}>
        <coneGeometry args={[0.46, 0.84, 7]} />
        <meshStandardMaterial color="#8fa9c4" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.79, 0]}>
        <coneGeometry args={[0.17, 0.22, 7]} />
        <meshStandardMaterial color="#f8fbff" roughness={0.9} flatShading />
      </mesh>
    </group>}

    {tokyo && <group position={[tokyo.x + 0.62, 0, tokyo.z - 0.42]}>
      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[0.05, 0.68, 0.05]} />
        <meshStandardMaterial color="#e2665f" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[0.3, 0.04, 0.04]} />
        <meshStandardMaterial color="#fbfbfb" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <coneGeometry args={[0.04, 0.14, 4]} />
        <meshStandardMaterial color="#e2665f" roughness={0.6} />
      </mesh>
    </group>}

    {hiroshima && <group position={[hiroshima.x - 0.62, 0, hiroshima.z + 0.38]} scale={0.9}>
      {[-0.14, 0.14].map((offset) => <mesh key={offset} position={[offset, 0.2, 0]}>
        <cylinderGeometry args={[0.028, 0.032, 0.4, 5]} />
        <meshStandardMaterial color="#d4503f" roughness={0.7} />
      </mesh>)}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[0.42, 0.05, 0.06]} />
        <meshStandardMaterial color="#d4503f" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.29, 0]}>
        <boxGeometry args={[0.34, 0.04, 0.05]} />
        <meshStandardMaterial color="#d4503f" roughness={0.7} />
      </mesh>
    </group>}

    {hokkaido && <group position={[hokkaido.x + 0.55, 0, hokkaido.z + 0.45]} scale={0.9}>
      <mesh position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.16, 7, 5]} />
        <meshStandardMaterial color="#f8fdff" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <sphereGeometry args={[0.11, 7, 5]} />
        <meshStandardMaterial color="#f8fdff" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 8]} />
        <meshStandardMaterial color="#d4503f" roughness={0.8} />
      </mesh>
    </group>}
  </group>;
}
