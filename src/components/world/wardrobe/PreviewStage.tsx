'use client';

/** 換裝台 3D 展示台：角色模型、拖曳旋轉與背景色票。 */
import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import type { CharacterAppearance } from '../../../types';
import type { OkinawaHandPropId } from '../../../data/okinawa';
import CharacterModel from '../CharacterModel';
import { usePageHidden } from '../../../hooks/usePageVisibility';
import { canvasDpr, canvasGl } from '../../../utils/canvasQuality';
import { SceneResourceCleanup, guardWebGLContext } from '../../../utils/threeResources';
import { useI18n } from '../../../i18n';
import { STAGE_THEMES, type StageThemeId } from './stageThemes';

function CameraLook() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.8, 0);
  }, [camera]);
  return null;
}

function Turntable({
  spin,
  children,
}: {
  spin: React.MutableRefObject<{ current: number; target: number }>;
  children: React.ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    // 完全交由玩家拖曳控制；不自動回正或自轉，阻尼拉高讓手機觸控更跟手。
    spin.current.current = THREE.MathUtils.damp(spin.current.current, spin.current.target, 14, delta);
    if (group.current) group.current.rotation.y = spin.current.current;
  });
  return <group ref={group}>{children}</group>;
}

export default function PreviewStage({
  appearance,
  celebrate,
  handProp,
  mobile,
  stageTheme,
  onStageThemeChange,
}: {
  appearance: CharacterAppearance;
  celebrate: number;
  handProp: OkinawaHandPropId | null;
  mobile: boolean;
  stageTheme: (typeof STAGE_THEMES)[number];
  onStageThemeChange: (id: StageThemeId) => void;
}) {
  const { t } = useI18n();
  const pageHidden = usePageHidden();
  const spin = useRef({ current: 0, target: 0 });
  const dragging = useRef(false);
  const lastX = useRef(0);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    lastX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const delta = event.clientX - lastX.current;
    lastX.current = event.clientX;
    // 觸控 rotateSpeed ≈ 1.6：手指滑動的位移直接反映在旋轉角度上。
    spin.current.target += delta * 0.0224;
  };
  const stop = (event: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return <div
    className="character-stage"
    role="img"
    aria-label={t('360 度角色換裝預覽台')}
    style={{ background: `radial-gradient(circle at 50% 22%, ${stageTheme.glow}, ${stageTheme.base} 70%, ${stageTheme.rim})` }}
    onPointerDown={onPointerDown}
    onPointerMove={onPointerMove}
    onPointerUp={stop}
    onPointerCancel={stop}
    onPointerLeave={stop}
  >
    <Canvas shadows="percentage" frameloop={pageHidden ? 'never' : 'always'} dpr={canvasDpr(mobile)} camera={{ position: [0, 1.15, 3.2], fov: 36 }} gl={canvasGl(mobile)} onCreated={guardWebGLContext}>
      <SceneResourceCleanup />
      <CameraLook />
      <color attach="background" args={[stageTheme.scene]} />
      <fog attach="fog" args={[stageTheme.fog, 3.6, 8]} />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={['#fff4e0', '#7f9479', 0.8]} />
      <directionalLight castShadow position={[2.4, 3.8, 2.6]} intensity={2.3} shadow-mapSize-width={512} shadow-mapSize-height={512} />
      <directionalLight position={[-2.6, 1.8, -2.2]} intensity={0.55} color="#ffd9b0" />
      <directionalLight position={[-1.2, 0.6, 2.4]} intensity={0.3} color="#e8f4ff" />
      <Turntable spin={spin}>
        <group position={[0, 0.02, 0]}>
          <CharacterModel appearance={appearance} celebrate={celebrate} handProp={handProp} />
        </group>
      </Turntable>
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.86, 0.9, 0.07, 28]} />
        <meshStandardMaterial color="#8fb87a" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.88, 0.98, 32]} />
        <meshStandardMaterial color="#6f9a5e" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => {
        const angle = (i / 7) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(angle) * 0.66, 0.02, Math.sin(angle) * 0.66]}>
          <coneGeometry args={[0.035, 0.11, 4]} />
          <meshStandardMaterial color={i % 2 ? '#7cae68' : '#a7cf86'} roughness={0.9} />
        </mesh>;
      })}
      <ContactShadows position={[0, 0.005, 0]} opacity={0.35} scale={2.4} blur={2.4} far={1.2} resolution={256} color="#33422c" />
    </Canvas>
    <div className="character-stage-swatches absolute left-2 top-1/2 z-[3] flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-full bg-white/70 px-1 py-2 shadow-[0_2px_8px_#3e363922] backdrop-blur-[3px]" role="group" aria-label={t('展示台背景色調')} onPointerDown={(event) => event.stopPropagation()}>
      {STAGE_THEMES.map((theme) => <button
        key={theme.id}
        type="button"
        title={t('{name}背景', { name: t(theme.label) })}
        aria-label={t('{name}背景', { name: t(theme.label) })}
        aria-pressed={stageTheme.id === theme.id}
        className={`character-stage-swatch h-4 w-4 shrink-0 rounded-full border-2 border-[#4a3525]/30 p-0 transition-transform hover:scale-110 sm:h-[18px] sm:w-[18px] ${stageTheme.id === theme.id ? 'ring-2 ring-[#b8844f] ring-offset-1 ring-offset-white' : ''}`}
        style={{ background: theme.base }}
        onClick={() => onStageThemeChange(theme.id)}
      />)}
    </div>
    <span className="character-stage-hint">{t('↔ 拖曳自由旋轉 360°，手機觸控更跟手')}</span>
  </div>;
}
