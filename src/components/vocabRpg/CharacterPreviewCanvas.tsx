'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from '../world/CharacterModel';
import { createBattleWeapon } from './art/battle/WeaponProps3D';
import { guardWebGLContext, SceneResourceCleanup } from '../../utils/threeResources';
import { applyCanvasPixelRatio, setLowDetailMode } from '../../utils/canvasQuality';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { usePageHidden } from '../../hooks/usePageVisibility';
import { useSoloWebGLCanvas } from './webglLifecycle';
import { previewYawAt } from './previewPose';
import type { CharacterAppearance } from '../../types';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

const BACKGROUND: Record<VocabRpgTheme, string> = {
  'milk-tea': '#FEF6E4',
  'night-sea': '#0B1220',
};

/** 角色模型尚未載入時，右手掌心的約略位置（與戰鬥場景一致）。 */
const REST_HAND = new THREE.Vector3(-0.58, 0.88, 0.16);

function PreviewCameraRig() {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.position.set(0, 1.02, 3.15);
    camera.lookAt(0, 0.82, 0);
    camera.fov = 32;
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function disposeGroup(group: THREE.Group) {
  group.traverse((object) => {
    const mesh = object as THREE.Mesh;
    mesh.geometry?.dispose();
    const material = mesh.material;
    const list = Array.isArray(material) ? material : material ? [material] : [];
    list.forEach((entry) => entry.dispose());
  });
}

/** 紙娃娃立繪：正面偏微側朝向鏡頭，輕微左右擺動，右手即時握持目前的主手奧義法器。 */
function PreviewActor({
  appearance,
  weaponId,
  theme,
  sway,
}: {
  appearance: CharacterAppearance;
  weaponId: string;
  theme: VocabRpgTheme;
  sway: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const handAnchor = useRef<THREE.Group>(null);
  const handPoint = useRef<THREE.Vector3 | null>(null);
  const weapon = useMemo(() => createBattleWeapon(weaponId, theme), [weaponId, theme]);
  useEffect(() => () => disposeGroup(weapon.group), [weapon]);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (group.current) group.current.rotation.y = previewYawAt(time, sway);
    weapon.update(time, 0);

    const mount = handAnchor.current;
    if (!mount) return;
    const hand = handPoint.current ?? REST_HAND;
    mount.position.set(hand.x, hand.y, hand.z + 0.02);
    mount.rotation.z = 0.38;
  });

  return (
    <group ref={group} position={[0, -0.02, 0]}>
      <Suspense fallback={null}>
        <CharacterModel appearance={appearance} battleStance rightHandRef={handPoint} />
      </Suspense>
      <group ref={handAnchor} name="previewRightHand" position={[-0.58, 0.88, 0.18]} rotation={[0, 0, 0.38]}>
        <primitive object={weapon.group} />
      </group>
    </group>
  );
}

export interface CharacterPreviewCanvasProps {
  appearance: CharacterAppearance;
  weaponId: string;
  theme: VocabRpgTheme;
  /** 是否輕微左右擺動；關閉時定格在正面偏微側角度。 */
  sway?: boolean;
}

/** 角色裝備頁中央的 3D 全身立繪（正面偏微側朝向鏡頭）。 */
export default function CharacterPreviewCanvas({
  appearance,
  weaponId,
  theme,
  sway = true,
}: CharacterPreviewCanvasProps) {
  const isNight = theme === 'night-sea';
  const active = useSoloWebGLCanvas();
  const hidden = usePageHidden();
  const mobile = useMobileViewport();
  useMemo(() => setLowDetailMode(mobile), [mobile]);
  if (!active) return <div className="vrpg-canvas-placeholder" aria-hidden="true" />;
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={hidden ? 'never' : 'always'}
      camera={{ position: [0, 1.02, 3.15], fov: 32 }}
      gl={{ antialias: !mobile, powerPreference: 'low-power', alpha: true }}
      onCreated={(state) => {
        guardWebGLContext(state);
        applyCanvasPixelRatio(state.gl);
      }}
    >
      <color attach="background" args={[BACKGROUND[theme]]} />
      <hemisphereLight args={['#FFF7E6', isNight ? '#1E3A8A' : '#FBCFE8', isNight ? 0.5 : 0.85]} />
      <ambientLight intensity={isNight ? 0.45 : 0.62} color="#FFF3E0" />
      <directionalLight position={[2.4, 3.6, 3.2]} intensity={isNight ? 0.8 : 1.15} color="#FFF6DF" />
      <pointLight position={[-1.6, 1.6, 1.4]} intensity={isNight ? 1.1 : 0.5} color="#FDBA74" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <circleGeometry args={[0.52, mobile ? 20 : 36]} />
        <meshBasicMaterial color={isNight ? '#1E293B' : '#D9C3A5'} transparent opacity={0.45} />
      </mesh>
      <PreviewCameraRig />
      <PreviewActor appearance={appearance} weaponId={weaponId} theme={theme} sway={sway} />
      <SceneResourceCleanup />
    </Canvas>
  );
}
