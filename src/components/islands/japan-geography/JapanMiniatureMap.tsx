"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { JAPAN_REGION_IDS } from "@/features/culture/constants";
import type { JapanRegionId, PrefectureId } from "@/features/culture/types";
import { getMiniatureMapLayout, type MiniatureMapLayout } from "./miniatureGeometry";
import { REGION_COLORS } from "./regionPalette";
import PrefectureMarker from "./PrefectureMarker";

const TERRAIN_Y = 0.03;
/** 投影底板的垂直位移：用單一合併幾何做出厚度感，不額外產生側牆三角形。 */
const SLAB_DROP = 0.26;
const MARKER_HIT_Y = 0.5;
/** 列島懸浮高度與微幅上下漂浮的振幅／速度（博物館全像投影）。 */
const FLOAT_HEIGHT = 4.6;
/** 懸浮列島放大倍率：讓地形比投影底座略大，強化「投影出來的放大模型」意象。 */
const FLOAT_SCALE = 1.18;
const FLOAT_AMPLITUDE = 0.2;
const FLOAT_SPEED = 0.6;
/** 全像色：所有發光元件共用，維持一致的投影色調。 */
const HOLO_CYAN = "#67e8f9";
const HOLO_DEEP = "#0e7490";

export interface JapanMiniatureMapProps {
  focusRegion: JapanRegionId | null;
  selectedId: PrefectureId | null;
  onSelect: (id: PrefectureId | null) => void;
  mobile: boolean;
}

/**
 * 博物館全像投影風格的微縮日本列島。
 *
 * 低面數圓形投影底座（發光環 + 光束 + 極座標網格）上，八大地形分色 + 47 縣 marker
 * 懸浮在空中緩慢上下漂浮。地形維持 47 個平面 ShapeGeometry（≈1,650 triangles），
 * 厚度感由「合併成單一幾何」的深色底板位移產生，不做側牆，避免輪廓 5,000 個點
 * 各長出兩個三角形而爆掉 PRD §6.1 的 8,000 triangles 預算；發光邊緣同樣合併成
 * 單一 LineSegments（1 次 draw call），掃描線是一張低面數圓盤，沒有貼圖或後製。
 */
export default function JapanMiniatureMap({ focusRegion, selectedId, onSelect, mobile }: JapanMiniatureMapProps) {
  const layout = useMemo<MiniatureMapLayout>(() => getMiniatureMapLayout(), []);
  const { camera, size } = useThree();
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const floatRef = useRef<THREE.Group>(null);
  const floatOffsetRef = useRef(0);
  const ringRef = useRef<THREE.Group>(null);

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
        emissive: REGION_COLORS[regionId],
        emissiveIntensity: 0.3,
        roughness: 0.34,
        metalness: 0.18,
        transparent: true,
        opacity: 0.84,
        side: THREE.DoubleSide,
      });
    }
    const dimmedMaterial = new THREE.MeshStandardMaterial({
      color: "#8b97a4",
      emissive: "#334155",
      emissiveIntensity: 0.22,
      roughness: 0.7,
      metalness: 0.1,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    });
    return { regionMaterials, dimmedMaterial };
  }, []);

  /** 47 縣輪廓邊線合併成單一幾何：發光邊緣只佔 1 次 draw call。 */
  const outlineGeometry = useMemo(() => {
    const positions: number[] = [];
    const colors: number[] = [];
    const tint = new THREE.Color();
    const holo = new THREE.Color("#e0f7ff");
    for (const entry of terrain) {
      const edges = new THREE.EdgesGeometry(entry.geometry, 1);
      const array = edges.getAttribute("position").array as ArrayLike<number>;
      tint.set(REGION_COLORS[entry.regionId]).lerp(holo, 0.6);
      for (let index = 0; index < array.length; index += 3) {
        positions.push(array[index], array[index + 1], array[index + 2]);
        colors.push(tint.r, tint.g, tint.b);
      }
      edges.dispose();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return geometry;
  }, [terrain]);

  /** 全部 47 縣合併成一片深色底板：1 次 draw call 撐出列島厚度。 */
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

  const polarGrid = useMemo(() => {
    const helper = new THREE.PolarGridHelper(baseRadius * 0.92, 8, 4, mobile ? 32 : 48, HOLO_DEEP, HOLO_DEEP);
    const gridMaterials = Array.isArray(helper.material) ? helper.material : [helper.material];
    gridMaterials.forEach((material) => {
      material.transparent = true;
      material.opacity = 0.34;
      material.depthWrite = false;
      material.blending = THREE.AdditiveBlending;
    });
    return helper;
  }, [baseRadius, mobile]);

  useEffect(() => () => {
    polarGrid.geometry.dispose();
    (Array.isArray(polarGrid.material) ? polarGrid.material : [polarGrid.material])
      .forEach((material) => material.dispose());
  }, [polarGrid]);

  const markerPoints = useMemo(() => layout.prefectures.map((prefecture) => ({
    id: prefecture.id,
    position: new THREE.Vector3(
      prefecture.marker.x * FLOAT_SCALE,
      FLOAT_HEIGHT + (TERRAIN_Y + MARKER_HIT_Y) * FLOAT_SCALE,
      prefecture.marker.z * FLOAT_SCALE,
    ),
  })), [layout]);

  useFrame(({ clock }, delta) => {
    const offset = Math.sin(clock.elapsedTime * FLOAT_SPEED) * FLOAT_AMPLITUDE;
    floatOffsetRef.current = offset;
    if (floatRef.current) floatRef.current.position.y = FLOAT_HEIGHT + offset;
    if (ringRef.current) ringRef.current.rotation.y += delta * 0.16;
  });

  const findNearestMarker = (pointerX: number, pointerY: number): PrefectureId | null => {
    const threshold = mobile ? 34 : 24;
    const projected = new THREE.Vector3();
    let bestId: PrefectureId | null = null;
    let bestDistance = Infinity;
    for (const marker of markerPoints) {
      projected.copy(marker.position);
      projected.y += floatOffsetRef.current;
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

  return <group>
    <mesh position={[0, -1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[baseRadius * 2, mobile ? 40 : 56]} />
      <meshStandardMaterial color="#0a141c" roughness={0.95} metalness={0.05} />
    </mesh>
    <HologramBase radius={baseRadius} ringRef={ringRef} mobile={mobile} />
    <primitive object={polarGrid} position={[0, 0.02, 0]} />
    <ScanDisc radius={baseRadius} />

    <group ref={floatRef} position={[0, FLOAT_HEIGHT, 0]} scale={FLOAT_SCALE}>
      {terrain.map((entry) => {
        const dimmed = Boolean(focusRegion && entry.regionId !== focusRegion);
        return <mesh
          key={entry.id}
          geometry={entry.geometry}
          material={dimmed ? materials.dimmedMaterial : materials.regionMaterials[entry.regionId]}
          position={[0, TERRAIN_Y, 0]}
        />;
      })}

      <mesh geometry={slabGeometry} position={[0, TERRAIN_Y - SLAB_DROP, 0]}>
        <meshBasicMaterial color="#0b2b33" transparent opacity={0.62} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      <lineSegments geometry={outlineGeometry} position={[0, TERRAIN_Y + 0.012, 0]}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.82}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      <group position={[0, TERRAIN_Y, 0]}>
        {layout.prefectures.map((prefecture) => <PrefectureMarker
          key={prefecture.id}
          x={prefecture.marker.x}
          z={prefecture.marker.z}
          color={REGION_COLORS[prefecture.regionId]}
          selected={selectedId === prefecture.id}
          dimmed={Boolean(focusRegion && prefecture.regionId !== focusRegion)}
        />)}
        <LandmarkDecorations layout={layout} />
      </group>

      {/* 最近 marker 判定用的透明平面：整個地圖都可點擊，包含 marker 之間的縫隙。 */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
        <planeGeometry args={[layout.width + 4, layout.depth + 4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>

    <VisitorFigure radius={baseRadius} />
  </group>;
}

/** 低面數圓形科技／和風投影底座：台座、發光環、旋轉刻度、光束與四座燈籠柱。 */
function HologramBase({ radius, ringRef, mobile }: { radius: number; ringRef: RefObject<THREE.Group>; mobile: boolean }) {
  const ticks = useMemo(() => Array.from({ length: 8 }, (_, index) => {
    const angle = (index / 8) * Math.PI * 2;
    return {
      key: index,
      x: Math.cos(angle) * radius * 0.84,
      z: Math.sin(angle) * radius * 0.84,
      rotation: -angle,
    };
  }), [radius]);

  return <group>
    <mesh position={[0, -0.5, 0]}>
      <cylinderGeometry args={[radius, radius * 1.05, 0.9, mobile ? 36 : 48, 1]} />
      <meshStandardMaterial color="#152430" roughness={0.52} metalness={0.5} />
    </mesh>
    <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 0.955, radius, mobile ? 48 : 64]} />
      <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.9} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
    <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 0.62, radius * 0.66, 48]} />
      <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.42} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>

    <group ref={ringRef} position={[0, -0.03, 0]}>
      {ticks.map((tick) => <mesh key={tick.key} position={[tick.x, 0, tick.z]} rotation={[0, tick.rotation, 0]}>
        <boxGeometry args={[0.09, 0.05, 0.7]} />
        <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.7} depthWrite={false} />
      </mesh>)}
    </group>

    {/* 投影光束：上窄下寬的半透明圓柱，帶出「從底座投射」的方向感。 */}
    <mesh position={[0, FLOAT_HEIGHT / 2 - 0.2, 0]}>
      <cylinderGeometry args={[radius * 0.5, radius * 0.8, FLOAT_HEIGHT, mobile ? 32 : 40, 1, true]} />
      <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.055} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>

    {/* 和風燈籠柱：四座小支柱把科技底座接回神社／博物館語彙。 */}
    {[0, 1, 2, 3].map((index) => {
      const angle = Math.PI / 4 + (index / 4) * Math.PI * 2;
      return <group key={index} position={[Math.cos(angle) * radius * 0.95, 0, Math.sin(angle) * radius * 0.95]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 1, 6]} />
          <meshStandardMaterial color="#2c4350" roughness={0.6} metalness={0.35} />
        </mesh>
        <mesh position={[0, 1.06, 0]}>
          <boxGeometry args={[0.26, 0.22, 0.26]} />
          <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.55} />
        </mesh>
      </group>;
    })}
  </group>;
}

/** 全像掃描線：一片低面數圓盤沿著列島上下移動。 */
function ScanDisc({ radius }: { radius: number }) {
  const discRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!discRef.current) return;
    const phase = (clock.elapsedTime * 0.12) % 1;
    discRef.current.position.y = -1.2 + phase * (FLOAT_HEIGHT + 2.4);
    const material = discRef.current.material as THREE.MeshBasicMaterial;
    material.opacity = 0.05 + Math.sin(phase * Math.PI) * 0.07;
  });
  return <mesh ref={discRef} rotation={[-Math.PI / 2, 0, 0]}>
    <circleGeometry args={[radius * 0.88, 40]} />
    <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
  </mesh>;
}

/** 底座旁的觀賞者剪影：讓懸浮列島有尺度，也暗示玩家正站在底座周圍仰望。 */
function VisitorFigure({ radius }: { radius: number }) {
  return <group position={[radius * 0.62, -0.98, radius * 0.94]} rotation={[0, -Math.PI * 0.18, 0]} scale={1.15}>
    <mesh position={[0, 0.62, 0]}>
      <capsuleGeometry args={[0.22, 0.68, 4, 8]} />
      <meshStandardMaterial color="#f0c48c" roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.24, 0]} rotation={[0.3, 0, 0]}>
      <sphereGeometry args={[0.26, 10, 8]} />
      <meshStandardMaterial color="#f8d9b6" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.4, 0]} rotation={[0.3, 0, 0]}>
      <coneGeometry args={[0.44, 0.16, 10]} />
      <meshStandardMaterial color="#2b5f6b" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.34, 0.46, 20]} />
      <meshBasicMaterial color={HOLO_CYAN} transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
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
    {fuji && <group position={[fuji.x + 0.72, 0, fuji.z + 0.5]} scale={0.85}>
      <mesh position={[0, 0.42, 0]}>
        <coneGeometry args={[0.46, 0.84, 7]} />
        <meshStandardMaterial color="#6f86a8" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.79, 0]}>
        <coneGeometry args={[0.17, 0.22, 7]} />
        <meshStandardMaterial color="#f4f8ff" roughness={0.9} flatShading />
      </mesh>
    </group>}

    {tokyo && <group position={[tokyo.x + 0.62, 0, tokyo.z - 0.42]}>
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

    {hiroshima && <group position={[hiroshima.x - 0.62, 0, hiroshima.z + 0.38]} scale={0.9}>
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

    {hokkaido && <group position={[hokkaido.x + 0.55, 0, hokkaido.z + 0.45]} scale={0.9}>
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
