import { useEffect, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const WAVE_RADIUS = 3.5;
const WAVE_COOLDOWN = 15;
const WAVE_DURATION = 2.2;
const CROUCH_INTERVAL = 13;
const CROUCH_DURATION = 1.8;

type BaseTransform = {
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: THREE.Vector3;
};

/**
 * 尚無 FBX 動作檔的角色（kotoha 的 GLB）專用 Q 版公仔律動：
 * 呼吸起伏、走路小碎步微搖、靠近揮手可愛跳躍點頭、閒置賞花微蹲。
 */
export function useChibiAnimation({
  model, distanceRef, talkingRef, movingRef, onWave,
}: {
  model: THREE.Group | null;
  distanceRef: MutableRefObject<number>;
  talkingRef: MutableRefObject<boolean>;
  movingRef: MutableRefObject<boolean>;
  onWave?: () => void;
}) {
  const base = useRef<BaseTransform | null>(null);
  const waveStart = useRef(-1);
  const waveCooldown = useRef(0);
  const wasNear = useRef(false);
  const idleTime = useRef(0);
  const crouchStart = useRef(-1);
  const nextCrouch = useRef(CROUCH_INTERVAL);
  const onWaveRef = useRef(onWave);
  onWaveRef.current = onWave;

  useEffect(() => {
    if (!model) {
      base.current = null;
      return;
    }
    base.current = {
      position: model.position.clone(),
      rotation: model.rotation.clone(),
      scale: model.scale.clone(),
    };
    waveStart.current = -1;
    waveCooldown.current = 0;
    wasNear.current = false;
    idleTime.current = 0;
    crouchStart.current = -1;
    nextCrouch.current = CROUCH_INTERVAL;
  }, [model]);

  useFrame(({ clock }, delta) => {
    const transform = base.current;
    if (!model || !transform) return;
    const dt = Math.min(delta, 0.1);
    const time = clock.elapsedTime;
    const near = distanceRef.current < WAVE_RADIUS;
    const talking = talkingRef.current;
    const moving = movingRef.current;

    waveCooldown.current = Math.max(0, waveCooldown.current - dt);
    if (near && !wasNear.current && waveCooldown.current <= 0) {
      waveStart.current = time;
      waveCooldown.current = WAVE_COOLDOWN;
      onWaveRef.current?.();
    }
    wasNear.current = near;

    if (talking || near || moving) idleTime.current = 0;
    else idleTime.current += dt;
    if (idleTime.current > nextCrouch.current && crouchStart.current < 0) {
      crouchStart.current = time;
      nextCrouch.current = idleTime.current + CROUCH_INTERVAL;
    }

    let positionY = transform.position.y + Math.sin(time * 2.1) * 0.012;
    let rotationX = transform.rotation.x;
    let rotationZ = transform.rotation.z;
    let scaleX = transform.scale.x;
    let scaleY = transform.scale.y + Math.sin(time * 2.1) * 0.012 * transform.scale.y;

    if (moving) {
      rotationZ += Math.sin(time * 10) * 0.045;
      positionY += Math.abs(Math.sin(time * 10)) * 0.025;
    }

    const waveElapsed = waveStart.current >= 0 ? time - waveStart.current : WAVE_DURATION;
    if (waveElapsed < WAVE_DURATION) {
      const progress = waveElapsed / WAVE_DURATION;
      const hop = Math.abs(Math.sin(progress * Math.PI * 3)) * 0.12;
      positionY += hop;
      rotationX += Math.sin(progress * Math.PI * 6) * 0.09;
      rotationZ += Math.sin(progress * Math.PI * 4) * 0.06;
      scaleY *= 1 + Math.sin(progress * Math.PI) * 0.04;
    } else if (waveStart.current >= 0) {
      waveStart.current = -1;
    }

    const crouchElapsed = crouchStart.current >= 0 ? time - crouchStart.current : CROUCH_DURATION;
    if (crouchElapsed < CROUCH_DURATION) {
      const dip = Math.sin((crouchElapsed / CROUCH_DURATION) * Math.PI);
      scaleY *= 1 - dip * 0.08;
      scaleX *= 1 + dip * 0.04;
      positionY -= dip * 0.06;
    } else if (crouchStart.current >= 0) {
      crouchStart.current = -1;
    }

    if (talking) rotationX += Math.sin(time * 3.2) * 0.05;

    model.position.set(transform.position.x, positionY, transform.position.z);
    model.rotation.set(rotationX, transform.rotation.y, rotationZ);
    model.scale.set(scaleX, scaleY, transform.scale.z);
  });
}
