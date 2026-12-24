'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import type { LovePlayerProfile } from '../../../features/love/types';
import { LOVE_FBX_CHARACTERS, loveFbxActionKeys } from '../../../data/love/fbxActions';
import { useI18n } from '../../../i18n';
import { disposeObject, fitGlbToGround, optimizeNpcMaterials } from './loveNpcModelUtils';
import { FloatingHearts, PlaceholderMarker } from './LoveNpcDecor';
import NpcBubbleDialogue from './NpcBubbleDialogue';
import { getLoveGroundHeight, isLoveBlocked, resolveLoveWalk } from './loveLayout';
import {
  loadLoveFbxCharacter,
  type LoveFbxCharacter,
} from './animation/fbxMultiActionLoader';
import { useNpcAnimationState } from './animation/useNpcAnimationState';
import { useChibiAnimation } from './animation/useChibiAnimation';

type LoveNpcProps = {
  npc: LoveNpcSpec;
  night: boolean;
  playerRef: React.MutableRefObject<THREE.Vector3>;
  npcPositionsRef: React.MutableRefObject<Record<string, { x: number; z: number }>>;
  talking?: boolean;
  affectionLevel?: number;
  specialSignal?: number;
  /** 初次見面等場合要求角色主動打招呼時遞增的訊號。 */
  greetSignal?: number;
  playerProfile?: LovePlayerProfile | null;
  onSelect: (npc: LoveNpcSpec) => void;
  onWave?: (npc: LoveNpcSpec) => void;
};

/** 以最短角度差插值，避免 0°/360° 交界時硬轉一圈。 */
function lerpAngle(from: number, to: number, alpha: number) {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return THREE.MathUtils.lerp(from, from + diff, alpha);
}

/** 玩家超過這個距離就暫緩動作預載，避免在背景解析整批 17–25MB 的 FBX。 */
const PREFETCH_RADIUS = 30;

function specialKeysFor(npcId: LoveNpcSpec['id']): string[] {
  if (npcId === 'reina') return ['dance', 'sittingTalking'];
  if (npcId === 'ren') return ['sittingDrinking'];
  return [];
}

export default function LoveNpc({
  npc, night, playerRef, npcPositionsRef, talking = false, affectionLevel = 1,
  specialSignal = 0, greetSignal = 0, playerProfile = null, onSelect, onWave,
}: LoveNpcProps) {
  const { locale } = useI18n();
  const [fbx, setFbx] = useState<LoveFbxCharacter | null>(null);
  const [glbModel, setGlbModel] = useState<THREE.Group | null>(null);
  const [failed, setFailed] = useState(false);
  const group = useRef<THREE.Group>(null);
  const labelRef = useRef<HTMLButtonElement>(null);
  const distanceRef = useRef(999);
  const talkingRef = useRef(talking);
  const movingRef = useRef(false);
  talkingRef.current = talking;
  const groundOffset = npc.groundOffset ?? 0;
  // 守望型巫女沒有骨架，接近就原地柔和轉向，不長距離平移。
  const stationary = npc.stationary === true;
  const senseRadius = npc.senseRadius ?? 3.2;
  const groundY = getLoveGroundHeight(npc.position[0], npc.position[1]) + groundOffset;
  const homeY = groundY;
  const emptyActions = useMemo(() => new Map<string, THREE.AnimationAction>(), []);
  const dailyKeys = useMemo(() => loveFbxActionKeys(npc.id, 'daily'), [npc.id]);
  const specialKeys = useMemo(() => specialKeysFor(npc.id), [npc.id]);
  const model = fbx?.root ?? glbModel;

  const ai = useRef({
    x: npc.position[0],
    z: npc.position[1],
    yaw: npc.rotation,
    mode: 'idle' as 'idle' | 'walk' | 'talk',
    timer: 1.2 + Math.random() * 2.2,
    targetX: npc.position[0],
    targetZ: npc.position[1],
    lookYaw: npc.rotation,
  });

  useEffect(() => {
    npcPositionsRef.current[npc.id] = { x: npc.position[0], z: npc.position[1] };
  }, [npc.id, npc.position, npcPositionsRef]);

  useEffect(() => {
    let disposed = false;
    let character: LoveFbxCharacter | null = null;
    let loadedGlb: THREE.Group | null = null;
    const draco = new DRACOLoader();
    draco.setDecoderPath('/draco/');

    const loadGlb = () => {
      const loader = new GLTFLoader();
      loader.setDRACOLoader(draco);
      loader.load(
        `/models/love/${npc.id}.glb`,
        (gltf) => {
          if (disposed) {
            disposeObject(gltf.scene);
            return;
          }
          const root = gltf.scene;
          optimizeNpcMaterials(root, night, npc.id);
          fitGlbToGround(root);
          loadedGlb = root;
          setGlbModel(root);
        },
        undefined,
        () => {
          if (!disposed) setFailed(true);
        },
      );
    };

    if (LOVE_FBX_CHARACTERS[npc.id]) {
      void loadLoveFbxCharacter(npc.id)
        .then((loaded) => {
          if (disposed) {
            loaded.dispose();
            return;
          }
          character = loaded;
          // 高面數 FBX 角色關閉即時動態陰影，改用腳底圓形陰影貼片。
          optimizeNpcMaterials(loaded.root, night, npc.id, { castShadow: false });
          setFbx(loaded);
          loaded.prefetch(() => distanceRef.current < PREFETCH_RADIUS);
        })
        .catch(() => {
          if (!disposed) loadGlb();
        });
    } else {
      loadGlb();
    }

    return () => {
      disposed = true;
      draco.dispose();
      character?.dispose();
      if (loadedGlb) disposeObject(loadedGlb);
    };
  }, [npc.id, npc.position, npcPositionsRef]);

  useEffect(() => {
    if (model) optimizeNpcMaterials(model, night, npc.id, { castShadow: !fbx });
  }, [model, night, npc.id, fbx]);

  useNpcAnimationState({
    npcId: npc.id,
    mixer: fbx?.mixer ?? null,
    actions: fbx?.actions ?? emptyActions,
    loadAction: fbx?.loadAction ?? null,
    idleKeys: ['idle'],
    dailyKeys,
    waveKey: 'waving',
    specialKeys,
    distanceRef,
    talkingRef,
    specialSignal,
    senseRadius: npc.senseRadius,
    greetSignal,
    onWave: () => onWave?.(npc),
  });

  useChibiAnimation({
    model: fbx ? null : glbModel,
    distanceRef,
    talkingRef,
    movingRef,
    senseRadius,
    greeting: stationary ? 'bow' : 'wave',
    greetSignal,
    onWave: () => onWave?.(npc),
  });

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const dt = Math.min(delta, 0.1);
    const s = ai.current;
    const dxP = playerRef.current.x - s.x;
    const dzP = playerRef.current.z - s.z;
    const distP = Math.hypot(dxP, dzP);
    distanceRef.current = distP;
    let walkBob = 0;

    if (talking || distP < senseRadius) {
      s.mode = 'talk';
      const facePlayer = Math.atan2(dxP, dzP);
      s.yaw = lerpAngle(s.yaw, facePlayer, 1 - Math.exp(-dt * (stationary ? 3.4 : 8)));
    } else {
      if (s.mode === 'talk') {
        s.mode = 'idle';
        s.timer = 1.6 + Math.random() * 2.0;
        s.lookYaw = s.yaw;
      }
      if (stationary) {
        // 定點守望：只在原位置微微環視，徹底避免無關節模型滑行。
        s.timer -= dt;
        s.yaw = lerpAngle(s.yaw, s.lookYaw, 1 - Math.exp(-dt * 1.6));
        if (s.timer <= 0) {
          s.lookYaw = npc.rotation + (Math.random() - 0.5) * 0.5;
          s.timer = 4.0 + Math.random() * 4.0;
        }
      } else if (s.mode === 'idle') {
        s.timer -= dt;
        s.yaw = lerpAngle(s.yaw, s.lookYaw, 1 - Math.exp(-dt * 3));
        if (s.timer <= 0) {
          const roamRadius = npc.id === 'reina' ? 3.2 : 4.8;
          let picked = false;
          for (let attempt = 0; attempt < 6; attempt++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 1.4 + Math.random() * (roamRadius - 1.4);
            const cx = npc.position[0] + Math.cos(angle) * dist;
            const cz = npc.position[1] + Math.sin(angle) * dist;
            if (!isLoveBlocked(cx, cz) && Math.abs(getLoveGroundHeight(cx, cz) + groundOffset - homeY) < 0.8) {
              s.targetX = cx;
              s.targetZ = cz;
              s.mode = 'walk';
              s.timer = 4.5;
              picked = true;
              break;
            }
          }
          if (!picked) {
            s.lookYaw = s.yaw + (Math.random() - 0.5) * 1.8;
            s.timer = 2.0 + Math.random() * 2.2;
          }
        }
      } else if (s.mode === 'walk') {
        s.timer -= dt;
        const dx = s.targetX - s.x;
        const dz = s.targetZ - s.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.25 || s.timer <= 0) {
          s.mode = 'idle';
          s.timer = 2.5 + Math.random() * 3.5;
          s.lookYaw = s.yaw + (Math.random() - 0.5) * 1.5;
        } else {
          const speed = 1.15;
          const next = resolveLoveWalk(s.x, s.z, s.x + (dx / dist) * speed * dt, s.z + (dz / dist) * speed * dt);
          if (Math.hypot(next.x - s.x, next.z - s.z) < 0.002 || Math.abs(getLoveGroundHeight(next.x, next.z) + groundOffset - homeY) > 0.8) {
            s.mode = 'idle';
            s.timer = 2.0 + Math.random() * 2.5;
            s.lookYaw = s.yaw + (Math.random() - 0.5) * 2.0;
          } else {
            s.x = next.x;
            s.z = next.z;
            const walkYaw = Math.atan2(dx, dz);
            s.yaw = lerpAngle(s.yaw, walkYaw, 1 - Math.exp(-dt * 7));
            walkBob = Math.abs(Math.sin(clock.elapsedTime * 7.5)) * 0.03;
          }
        }
      }
    }

    movingRef.current = s.mode === 'walk';
    const y = getLoveGroundHeight(s.x, s.z) + groundOffset;
    group.current.position.set(s.x, y + walkBob, s.z);
    group.current.rotation.y = s.yaw;
    npcPositionsRef.current[npc.id] = { x: s.x, z: s.z };

    if (labelRef.current) {
      const opacity = distP > 18 ? 0 : distP > 12 ? (18 - distP) / 6 : 1;
      labelRef.current.style.opacity = opacity.toFixed(2);
      labelRef.current.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none';
    }
  });

  const heartGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.32);
    shape.bezierCurveTo(0, 0.5, 0.34, 0.58, 0.34, 0.3);
    shape.bezierCurveTo(0.34, 0.06, 0.05, -0.12, 0, -0.32);
    shape.bezierCurveTo(-0.05, -0.12, -0.34, 0.06, -0.34, 0.3);
    shape.bezierCurveTo(-0.34, 0.58, 0, 0.5, 0, 0.32);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false });
  }, []);

  return <group
    ref={group}
    position={[npc.position[0], groundY, npc.position[1]]}
    rotation={[0, npc.rotation, 0]}
    onClick={(event) => {
      event.stopPropagation();
      const s = ai.current;
      s.yaw = Math.atan2(playerRef.current.x - s.x, playerRef.current.z - s.z);
      if (group.current) group.current.rotation.y = s.yaw;
      onSelect(npc);
    }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = ''; }}
  >
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.52, 0.72, 24]} />
      <meshBasicMaterial color={night ? '#ffd79a' : '#ffd6e0'} transparent opacity={0.55} depthWrite={false} toneMapped={false} />
    </mesh>
    {/* 輕量腳底陰影貼片：取代高面數 FBX 角色的即時動態投射陰影。 */}
    <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <circleGeometry args={[0.66, 20]} />
      <meshBasicMaterial color="#241a18" transparent opacity={0.26} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.9, 0]} visible={false}>
      <capsuleGeometry args={[0.42, 1.1, 4, 8]} />
      <meshBasicMaterial transparent opacity={0} />
    </mesh>

    {model
      ? <primitive object={model} />
      : <PlaceholderMarker npc={npc} failed={failed} night={night} />}

    {/* 專屬柔和正面補光燈，確保鳥居下或夜間臉部與服裝粉嫩明亮不背光 */}
    <pointLight
      position={[0, 1.45, 1.45]}
      color={night ? '#ffe4d6' : '#fff4eb'}
      intensity={npc.id === 'shion' ? (night ? 2.4 : 2.0) : (night ? 3.2 : 2.8)}
      distance={5.5}
      decay={2}
    />

    <FloatingHearts geometry={heartGeometry} palette={npc.palette} night={night} />

    <NpcBubbleDialogue
      npcId={npc.id}
      mode={night ? 'night' : 'day'}
      accent={npc.palette.accent}
      night={night}
      distanceRef={distanceRef}
      playerProfile={playerProfile}
    />

    <Html position={[0, 2.65, 0]} center distanceFactor={11} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
      <button
        ref={labelRef}
        type="button"
        className={`love-npc-pill ${night ? 'is-night' : ''}`}
        style={{ ['--npc-primary' as string]: npc.palette.primary, ['--npc-accent' as string]: npc.palette.accent }}
        onClick={(event) => { event.stopPropagation(); onSelect(npc); }}
      >
        <span className="love-npc-pill-heart" aria-hidden="true">
          ♥<b>Lv.{affectionLevel}</b>
        </span>
        <span className="love-npc-pill-name">{locale === 'en' ? npc.nameEn : npc.name}</span>
        <span className="love-npc-pill-sub">{locale === 'en' ? npc.name : npc.nameEn}</span>
      </button>
    </Html>
  </group>;
}
