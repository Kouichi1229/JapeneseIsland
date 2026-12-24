import { useEffect, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SENSE_RADIUS = 3.5;
const WAVE_COOLDOWN = 15;
const WAVE_DURATION = 2.2;
const BOW_DURATION = 1.6;
/** 巫女點頭鞠躬的俯仰角：約 15°。 */
const BOW_ANGLE = THREE.MathUtils.degToRad(15);
const CROUCH_INTERVAL = 13;
const CROUCH_DURATION = 1.8;
const SPECIAL_DURATION = 1.4;

type BaseTransform = {
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: THREE.Vector3;
};

/**
 * 全六位 GLB 角色專用 Q 版公仔律動：
 * 自然呼吸起伏、微風輕晃、靠近揮手或日系巫女點頭鞠躬、歡喜彈跳打招呼、
 * 走路小碎步彈跳與左右重心搖擺、閒置賞花微蹲。
 * `greeting: 'bow'` 會把靠近招呼換成 15° 前傾鞠躬搭配輕微彈跳。
 */
export function useChibiAnimation({
  model, distanceRef, talkingRef, movingRef, senseRadius = SENSE_RADIUS, greeting = 'wave', greetSignal = 0, specialSignal = 0, performing = false, onWave,
}: {
  model: THREE.Group | null;
  distanceRef: MutableRefObject<number>;
  talkingRef: MutableRefObject<boolean>;
  movingRef: MutableRefObject<boolean>;
  senseRadius?: number;
  greeting?: 'wave' | 'bow';
  greetSignal?: number;
  specialSignal?: number;
  /** 星光 Live 演唱中：持續的跟拍彈跳與左右搖擺，取代一般待機微動。 */
  performing?: boolean;
  onWave?: () => void;
}) {
  const base = useRef<BaseTransform | null>(null);
  const waveStart = useRef(-1);
  const bowStart = useRef(-1);
  const waveCooldown = useRef(0);
  const wasNear = useRef(false);
  const idleTime = useRef(0);
  const crouchStart = useRef(-1);
  const nextCrouch = useRef(CROUCH_INTERVAL);
  const seenGreetSignal = useRef(greetSignal);
  const pendingGreet = useRef(false);
  const seenSpecialSignal = useRef(specialSignal);
  const specialStart = useRef(-1);
  const walkBlend = useRef(0);
  const onWaveRef = useRef(onWave);
  onWaveRef.current = onWave;
  const greetingRef = useRef(greeting);
  greetingRef.current = greeting;
  const performingRef = useRef(performing);
  performingRef.current = performing;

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
    bowStart.current = -1;
    waveCooldown.current = 0;
    wasNear.current = false;
    idleTime.current = 0;
    crouchStart.current = -1;
    nextCrouch.current = CROUCH_INTERVAL;
    specialStart.current = -1;
    walkBlend.current = 0;
  }, [model]);

  useEffect(() => {
    if (greetSignal <= 0 || greetSignal === seenGreetSignal.current) return;
    seenGreetSignal.current = greetSignal;
    pendingGreet.current = true;
  }, [greetSignal]);

  useEffect(() => {
    if (specialSignal <= 0 || specialSignal === seenSpecialSignal.current) return;
    seenSpecialSignal.current = specialSignal;
    // -2 代表「待播放」，在下一幀取得時鐘時間後才開始，避免 effect 內直接碰時鐘。
    specialStart.current = -2;
  }, [specialSignal]);

  useFrame(({ clock }, delta) => {
    const transform = base.current;
    if (!model || !transform) return;
    const dt = Math.min(delta, 0.1);
    const time = clock.elapsedTime;
    const near = distanceRef.current < senseRadius;
    const talking = talkingRef.current;
    const moving = movingRef.current;
    const startGreeting = () => {
      if (greetingRef.current === 'bow') bowStart.current = time;
      else waveStart.current = time;
      onWaveRef.current?.();
    };

    waveCooldown.current = Math.max(0, waveCooldown.current - dt);
    if ((near && !wasNear.current) || pendingGreet.current) {
      pendingGreet.current = false;
      if (waveCooldown.current <= 0) {
        startGreeting();
        waveCooldown.current = WAVE_COOLDOWN;
      }
    }
    wasNear.current = near;

    if (talking || near || moving) idleTime.current = 0;
    else idleTime.current += dt;
    if (idleTime.current > nextCrouch.current && crouchStart.current < 0) {
      crouchStart.current = time;
      nextCrouch.current = idleTime.current + CROUCH_INTERVAL;
    }

    // 走路時用平滑權重淡入小碎步，停下時自然回到站姿。
    walkBlend.current = THREE.MathUtils.lerp(walkBlend.current, moving ? 1 : 0, 1 - Math.exp(-dt * 9));
    const walk = walkBlend.current;

    let positionX = transform.position.x;
    let positionY = transform.position.y + Math.sin(time * 2.1) * 0.012;
    let rotationX = transform.rotation.x;
    // 微風輕晃：固定守望時也保持很淺的側向擺動。
    let rotationZ = transform.rotation.z + Math.sin(time * 0.9) * 0.012;
    let scaleX = transform.scale.x;
    let scaleY = transform.scale.y + Math.sin(time * 2.1) * 0.012 * transform.scale.y;

    if (walk > 0.001) {
      // 可愛小碎步：左右重心搖擺＋微幅彈跳，頻率比移動速度稍快。
      positionX += Math.sin(time * 8.5) * 0.035 * walk;
      rotationZ += Math.sin(time * 8.5) * 0.07 * walk;
      positionY += Math.abs(Math.sin(time * 8.5)) * 0.035 * walk;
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

    const bowElapsed = bowStart.current >= 0 ? time - bowStart.current : BOW_DURATION;
    if (bowElapsed < BOW_DURATION) {
      const progress = bowElapsed / BOW_DURATION;
      const bow = Math.sin(progress * Math.PI);
      rotationX += bow * BOW_ANGLE;
      positionY += Math.abs(Math.sin(progress * Math.PI * 2)) * 0.035;
      scaleY *= 1 - bow * 0.02;
    } else if (bowStart.current >= 0) {
      bowStart.current = -1;
    }

    // 好感度彩蛋／送禮成功時的歡喜彈跳。
    if (specialStart.current === -2) specialStart.current = time;
    const specialElapsed = specialStart.current >= 0 ? time - specialStart.current : SPECIAL_DURATION;
    if (specialElapsed < SPECIAL_DURATION) {
      const progress = specialElapsed / SPECIAL_DURATION;
      const hop = Math.abs(Math.sin(progress * Math.PI * 3));
      positionY += hop * 0.2;
      rotationZ += Math.sin(progress * Math.PI * 6) * 0.09;
      scaleY *= 1 + Math.sin(progress * Math.PI) * 0.06;
      scaleX *= 1 - Math.sin(progress * Math.PI) * 0.03;
    } else if (specialStart.current >= 0) {
      specialStart.current = -1;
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

    // 星光 Live 演唱律動：四拍子跟拍彈跳、身體左右搖擺、略微仰頭對著麥克風。
    if (performingRef.current) {
      const beat = Math.sin(time * 4.4);
      const sway = Math.sin(time * 2.2);
      positionY += Math.abs(beat) * 0.045;
      rotationZ += sway * 0.06;
      rotationX -= 0.07 + beat * 0.03;
      scaleY *= 1 + beat * 0.014;
      scaleX *= 1 - beat * 0.008;
    }

    model.position.set(positionX, positionY, transform.position.z);
    model.rotation.set(rotationX, transform.rotation.y, rotationZ);
    model.scale.set(scaleX, scaleY, transform.scale.z);
  });
}
