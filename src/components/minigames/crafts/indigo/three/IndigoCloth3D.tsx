/**
 * 3D 布料：摺好的布塊、貼著布面收縮的橡皮筋、拖曳預覽綁線，
 * 以及展開後在晾布架上隨風擺動的花紋布。
 */

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { IndigoBand, IndigoFoldType, IndigoPattern } from "@/features/culture/crafts/indigoDye";
import { clamp, type CraftPoint as Point } from "../../craftMath";
import { bandCrossings, bandMarks } from "../indigoPatternGeometry";
import {
  HANGING_CLOTH_CENTER_Y,
  HANGING_CLOTH_H,
  HANGING_CLOTH_W,
  RACK_Z,
  bandFrame,
  bandPinch,
  buildBandLoop,
  buildFoldGeometry,
  buildGuide,
} from "./indigoSceneGeometry";

export function RubberBand({ probe, band }: { probe: THREE.Mesh; band: IndigoBand }) {
  const frame = useMemo(() => bandFrame(band), [band]);
  const loop = useMemo(() => buildBandLoop(probe, band), [probe, band]);
  const meshRef = useRef<THREE.Mesh>(null);
  const age = useRef(0);

  useEffect(() => () => loop?.dispose(), [loop]);

  useFrame((_, delta) => {
    age.current = Math.min(1, age.current + delta * 3.4);
    const mesh = meshRef.current;
    if (!mesh) return;
    // 放開瞬間略大的環「ギュッ！」彈性收縮回布面。
    const decay = Math.exp(-age.current * 7.5);
    mesh.scale.setScalar(1 + decay * 0.3 * Math.cos(age.current * 13));
  });

  if (!loop) return null;
  return <mesh ref={meshRef} geometry={loop} position={[frame.cx, frame.cy, 0]}>
    <meshStandardMaterial
      color="#c98d4e"
      roughness={0.58 - band.tension * 0.12}
      metalness={0.05}
      emissive="#6b3f14"
      emissiveIntensity={0.16 + band.tension * 0.24}
    />
  </mesh>;
}

export function RubberBands({ probe, bands }: { probe: THREE.Mesh; bands: IndigoBand[] }) {
  return <group>
    {bands.map((band, index) => <RubberBand key={`rubber-${index}`} probe={probe} band={band} />)}
  </group>;
}

export function ElasticGuide3D({ probe, start, current }: { probe: THREE.Mesh; start: Point; current: Point }) {
  const guide = useMemo(() => buildGuide(probe, start, current), [probe, start, current]);
  const coreRef = useRef<THREE.MeshStandardMaterial>(null);

  useEffect(() => () => {
    guide?.tube.dispose();
    guide?.halo.dispose();
  }, [guide]);

  useFrame(({ clock }) => {
    if (!coreRef.current || !guide) return;
    coreRef.current.emissiveIntensity = 1.1 + guide.tension * 2.6 + Math.sin(clock.elapsedTime * 11) * 0.18;
  });

  if (!guide) return null;
  return <group>
    <mesh geometry={guide.tube}>
      <meshStandardMaterial
        ref={coreRef}
        color="#e2a765"
        emissive="#ffb84d"
        emissiveIntensity={1.4}
        roughness={0.36}
        metalness={0.06}
      />
    </mesh>
    <mesh geometry={guide.halo}>
      <meshBasicMaterial
        color="#ffd58a"
        transparent
        opacity={0.1 + guide.tension * 0.24}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
    {guide.ends.map((point, index) => <mesh key={`guide-end-${index}`} position={[point.x, point.y, point.z]}>
      <sphereGeometry args={[0.022 + guide.tension * 0.012, 8, 6]} />
      <meshStandardMaterial color="#fff0d0" emissive="#ffb84d" emissiveIntensity={1.2 + guide.tension} roughness={0.4} />
    </mesh>)}
  </group>;
}

export function FoldedCloth({
  foldType,
  bands,
  drag,
  clothY,
  clothColor,
  spin,
}: {
  foldType: IndigoFoldType;
  bands: IndigoBand[];
  drag: { start: Point; current: Point } | null;
  clothY: number;
  clothColor: string;
  spin: boolean;
}) {
  const geometry = useMemo(() => buildFoldGeometry(foldType), [foldType]);
  const basePositions = useMemo(
    () => Float32Array.from(geometry.attributes.position.array as ArrayLike<number>),
    [geometry],
  );
  // 未變形的參考布塊：只拿來做射線量測，確保橡皮筋環不會因為勒痕而抖動。
  const probe = useMemo(() => new THREE.Mesh(
    buildFoldGeometry(foldType),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
  ), [foldType]);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);
  const popRef = useRef(1);

  useEffect(() => () => {
    probe.geometry.dispose();
    (probe.material as THREE.Material).dispose();
  }, [probe]);

  useLayoutEffect(() => {
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const frames = bands.map(bandFrame);
    for (let index = 0; index < position.count; index += 1) {
      const bx = basePositions[index * 3];
      const by = basePositions[index * 3 + 1];
      const bz = basePositions[index * 3 + 2];
      let offsetX = 0;
      let offsetY = 0;
      let squeeze = 1;
      for (let band = 0; band < bands.length; band += 1) {
        const frame = frames[band];
        const amount = bandPinch(frame, bx, by, bands[band].tension);
        if (amount < 0.002) continue;
        // 往綁線收腰：兩側布料被拉向綁線，厚度同步被壓扁成凹痕。
        const across = (bx - frame.cx) * frame.nx + (by - frame.cy) * frame.ny;
        const pull = across * amount * 0.62;
        offsetX -= frame.nx * pull;
        offsetY -= frame.ny * pull;
        squeeze *= 1 - amount * 0.5;
      }
      position.setXYZ(index, bx + offsetX, by + offsetY, bz * squeeze);
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }, [bands, basePositions, geometry]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    materialRef.current?.color.set(clothColor);
  }, [clothColor]);

  useEffect(() => {
    popRef.current = 0.8;
  }, [foldType]);

  useFrame(({ clock }, delta) => {
    popRef.current = THREE.MathUtils.lerp(popRef.current, 1, 1 - Math.exp(-9 * delta));
    const group = groupRef.current;
    if (!group) return;
    group.scale.setScalar(popRef.current);
    group.rotation.y = -0.18 + (spin ? Math.sin(clock.elapsedTime * 0.65) * 0.24 : 0);
  });

  return <group ref={groupRef} position={[0, clothY, 0.06]} rotation={[0.08, -0.18, 0.05]}>
    <mesh geometry={geometry}>
      <meshStandardMaterial
        ref={materialRef}
        color={clothColor}
        roughness={0.92}
        metalness={0}
        side={THREE.DoubleSide}
        flatShading
      />
    </mesh>
    <RubberBands probe={probe} bands={bands} />
    {drag && <ElasticGuide3D probe={probe} start={drag.start} current={drag.current} />}
  </group>;
}

function createPatternTexture(pattern: IndigoPattern): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 768;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const scale = size / 200;
  const deep = pattern.dyeLevel === "deep";
  context.save();
  context.scale(scale, scale);

  const background = context.createLinearGradient(0, 0, 200, 200);
  if (deep) {
    background.addColorStop(0, "#2f5d8a");
    background.addColorStop(0.55, "#1d3f63");
    background.addColorStop(1, "#0d1f38");
  } else {
    background.addColorStop(0, "#6d9bbd");
    background.addColorStop(0.55, "#527ea8");
    background.addColorStop(1, "#3f6b96");
  }
  context.fillStyle = background;
  context.fillRect(0, 0, 200, 200);

  context.globalAlpha = 0.12;
  context.strokeStyle = "#ffffff";
  context.lineWidth = 0.35;
  for (let line = 0; line <= 200; line += 6) {
    context.beginPath();
    context.moveTo(line, 0);
    context.lineTo(line, 200);
    context.stroke();
    context.beginPath();
    context.moveTo(0, line);
    context.lineTo(200, line);
    context.stroke();
  }

  for (const shape of pattern.shapes) {
    context.globalAlpha = shape.opacity ?? 1;
    if (shape.kind === "circle") {
      context.beginPath();
      context.arc(shape.cx ?? 100, shape.cy ?? 100, shape.r ?? 0, 0, Math.PI * 2);
      context.fillStyle = shape.fill;
      context.fill();
      if (shape.stroke) {
        context.strokeStyle = shape.stroke;
        context.lineWidth = shape.strokeWidth ?? 1;
        context.stroke();
      }
    } else if (shape.d) {
      const path = new Path2D(shape.d);
      context.fillStyle = shape.fill;
      context.fill(path, shape.fillRule ?? "nonzero");
      if (shape.stroke) {
        context.strokeStyle = shape.stroke;
        context.lineWidth = shape.strokeWidth ?? 1;
        context.stroke(path);
      }
    }
  }

  // 每條橡皮筋的防染條紋：角度決定斜度、位置決定落點、緊度決定寬度與亮度，
  // 交叉綁法還會在交會處疊出雙重防染的星芒。
  const marks = bandMarks(pattern);
  for (const mark of marks) {
    context.save();
    context.translate(mark.cx, mark.cy);
    context.rotate((mark.angle * Math.PI) / 180);
    context.globalAlpha = 0.2 + mark.tension * 0.44;
    context.fillStyle = "#f8fcff";
    context.beginPath();
    context.moveTo(-mark.length / 2, 0);
    context.quadraticCurveTo(0, -mark.width, mark.length / 2, 0);
    context.quadraticCurveTo(0, mark.width, -mark.length / 2, 0);
    context.fill();
    context.globalAlpha = 0.52 + mark.tension * 0.4;
    context.strokeStyle = "#ffffff";
    context.lineWidth = 0.9 + mark.tension * 1.4;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(-mark.length * 0.46, 0);
    context.lineTo(mark.length * 0.46, 0);
    context.stroke();
    context.globalAlpha = 0.24 + mark.tension * 0.34;
    context.lineWidth = 0.8 + mark.tension * 0.8;
    for (const sign of [-1, 1]) {
      context.beginPath();
      context.moveTo(sign * mark.length * 0.3, -mark.width * 0.9);
      context.lineTo(sign * mark.length * 0.3, mark.width * 0.9);
      context.stroke();
    }
    context.restore();
  }
  context.globalAlpha = 0.72;
  context.fillStyle = "#ffffff";
  for (const cross of bandCrossings(marks)) {
    context.beginPath();
    context.arc(cross.x, cross.y, cross.r, 0, Math.PI * 2);
    context.fill();
  }

  context.globalAlpha = 1;
  context.strokeStyle = "#0b1c2e";
  context.lineWidth = 1.5;
  context.strokeRect(1, 1, 198, 198);
  context.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function HangingCloth({ pattern }: { pattern: IndigoPattern }) {
  const texture = useMemo(() => createPatternTexture(pattern), [pattern]);
  const geometry = useMemo(() => new THREE.PlaneGeometry(HANGING_CLOTH_W, HANGING_CLOTH_H, 22, 26), []);
  const basePositions = useMemo(
    () => Float32Array.from(geometry.attributes.position.array as ArrayLike<number>),
    [geometry],
  );

  useEffect(() => () => texture?.dispose(), [texture]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const time = clock.elapsedTime;
    for (let index = 0; index < position.count; index += 1) {
      const bx = basePositions[index * 3];
      const by = basePositions[index * 3 + 1];
      const hang = clamp((HANGING_CLOTH_H / 2 - by) / HANGING_CLOTH_H, 0, 1);
      const wave = Math.sin(bx * 4.4 + time * 1.7) * 0.055 + Math.sin(bx * 8.2 - time * 2.3) * 0.024;
      const lift = Math.sin(by * 2.2 + time * 1.1) * 0.018;
      position.setXYZ(index, bx, by, (wave + lift) * Math.pow(hang, 1.25));
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return <group position={[0, HANGING_CLOTH_CENTER_Y, RACK_Z + 0.09]} rotation={[0.02, 0.04, 0]}>
    <mesh geometry={geometry}>
      <meshStandardMaterial
        map={texture}
        color={texture ? "#ffffff" : "#2f5d8a"}
        side={THREE.DoubleSide}
        roughness={0.9}
        metalness={0}
      />
    </mesh>
    {[-0.5, 0.5].map((x) => <mesh key={`peg-${x}`} position={[x, HANGING_CLOTH_H / 2 - 0.02, 0.03]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.018, 0.018, 0.14, 5]} />
      <meshStandardMaterial color="#8d6b3d" roughness={0.8} />
    </mesh>)}
  </group>;
}
