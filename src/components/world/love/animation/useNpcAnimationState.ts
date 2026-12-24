import { useEffect, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LoveNpcId } from '../../../../features/love/types';

const CROSS_FADE = 0.35;
const WAVE_RADIUS = 3.5;
const WAVE_COOLDOWN = 15;
const IDLE_ACTION_AFTER = 8;
const EVALUATE_INTERVAL = 0.2;
/** 玩家離 NPC 超過這個距離就凍結 mixer，省下高面數角色的骨骼計算。 */
const MAX_ANIMATION_DISTANCE = 22;

type OneShot = {
  action: THREE.AnimationAction;
  key: string;
};

export type NpcAnimationStateOptions = {
  npcId: LoveNpcId;
  mixer: THREE.AnimationMixer | null;
  actions: Map<string, THREE.AnimationAction>;
  loadAction: ((key: string) => Promise<THREE.AnimationAction | null>) | null;
  idleKeys: string[];
  dailyKeys: string[];
  waveKey: string;
  specialKeys: string[];
  distanceRef: MutableRefObject<number>;
  talkingRef: MutableRefObject<boolean>;
  specialSignal: number;
  /** 玩家進入這個半徑就揮手打招呼；預設 3.5。 */
  senseRadius?: number;
  /** 外部（例如初次見面）要求角色主動打招呼時遞增的訊號。 */
  greetSignal?: number;
  onWave?: () => void;
};

/**
 * 戀愛島 NPC 的生活感狀態機：
 * 基礎 Idle → 閒置 8 秒隨機日常動作 → 玩家靠近揮手（15 秒冷卻）→ 好感度彩蛋動作。
 * 所有動作共用同一個 AnimationMixer，切換一律 crossFadeTo(0.35)。
 */
export function useNpcAnimationState({
  npcId, mixer, actions, loadAction, idleKeys, dailyKeys, waveKey, specialKeys,
  distanceRef, talkingRef, specialSignal, senseRadius = WAVE_RADIUS, greetSignal = 0, onWave,
}: NpcAnimationStateOptions) {
  const currentKey = useRef<string | null>(null);
  const currentAction = useRef<THREE.AnimationAction | null>(null);
  const oneShot = useRef<OneShot | null>(null);
  const idleTimer = useRef(0);
  const waveCooldown = useRef(0);
  const wasNear = useRef(false);
  const evaluateTimer = useRef(0);
  const specialSeen = useRef(specialSignal);
  const greetSeen = useRef(greetSignal);
  const pendingGreet = useRef(false);
  const requestToken = useRef(0);
  const onWaveRef = useRef(onWave);
  onWaveRef.current = onWave;

  const play = (key: string, loop: THREE.AnimationAction['loop'], options: { oneShot?: boolean } = {}) => {
    const next = actions.get(key);
    if (!next) return false;
    if (currentKey.current === key && next.isRunning()) return true;
    next.reset();
    next.setLoop(loop, loop === THREE.LoopRepeat ? Infinity : 1);
    next.clampWhenFinished = loop === THREE.LoopOnce;
    next.setEffectiveTimeScale(1);
    next.setEffectiveWeight(1);
    next.enabled = true;
    next.play();
    const previous = currentAction.current;
    if (previous && previous !== next) previous.crossFadeTo(next, CROSS_FADE, false);
    else next.fadeIn(CROSS_FADE);
    currentAction.current = next;
    currentKey.current = key;
    if (options.oneShot) oneShot.current = { action: next, key };
    return true;
  };

  const playIdle = () => {
    oneShot.current = null;
    const key = idleKeys.find((candidate) => actions.has(candidate)) ?? idleKeys[0];
    if (key) play(key, THREE.LoopRepeat);
  };

  useEffect(() => {
    if (!mixer) return;
    const onFinished = (event: { action: THREE.AnimationAction }) => {
      if (oneShot.current?.action !== event.action) return;
      oneShot.current = null;
      playIdle();
    };
    mixer.addEventListener('finished', onFinished);
    return () => mixer.removeEventListener('finished', onFinished);
    // playIdle 使用 ref，不需要列入依賴。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mixer, actions, idleKeys.join('|')]);

  useEffect(() => {
    if (!mixer) return;
    currentKey.current = null;
    currentAction.current = null;
    oneShot.current = null;
    idleTimer.current = 0;
    waveCooldown.current = 0;
    wasNear.current = false;
    requestToken.current += 1;
    playIdle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mixer, npcId]);

  useEffect(() => {
    if (specialSignal <= 0 || specialSignal === specialSeen.current) return;
    specialSeen.current = specialSignal;
    const token = requestToken.current;
    const trySpecial = async () => {
      const loaded = specialKeys.find((key) => actions.has(key));
      if (loaded) {
        if (token === requestToken.current) play(loaded, THREE.LoopOnce, { oneShot: true });
        return;
      }
      const key = specialKeys[0];
      if (!key || !loadAction) return;
      const action = await loadAction(key);
      if (action && token === requestToken.current) play(key, THREE.LoopOnce, { oneShot: true });
    };
    void trySpecial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specialSignal, actions, specialKeys.join('|'), loadAction]);

  useEffect(() => {
    if (greetSignal <= 0 || greetSignal === greetSeen.current) return;
    greetSeen.current = greetSignal;
    pendingGreet.current = true;
  }, [greetSignal]);

  useFrame((_, delta) => {
    if (!mixer) return;
    // 超過 22 單位就跳過骨骼計算；玩家走回來時自動從目前姿勢接續。
    if (distanceRef.current > MAX_ANIMATION_DISTANCE) return;
    const dt = Math.min(delta, 0.1);
    mixer.update(dt);
    evaluateTimer.current += dt;
    if (evaluateTimer.current < EVALUATE_INTERVAL) return;
    evaluateTimer.current = 0;

    waveCooldown.current = Math.max(0, waveCooldown.current - EVALUATE_INTERVAL);
    const near = distanceRef.current < senseRadius;
    const talking = talkingRef.current;

    const greeted = pendingGreet.current;
    pendingGreet.current = false;
    if (((near && !wasNear.current) || greeted) && waveCooldown.current <= 0 && !oneShot.current) {
      const token = requestToken.current;
      const startWave = async () => {
        const action = actions.get(waveKey) ?? (loadAction ? await loadAction(waveKey) : null);
        if (!action || token !== requestToken.current) return;
        play(waveKey, THREE.LoopOnce, { oneShot: true });
        waveCooldown.current = WAVE_COOLDOWN;
        idleTimer.current = 0;
        onWaveRef.current?.();
      };
      void startWave();
    }
    wasNear.current = near;

    if (oneShot.current) return;
    if (talking || near) {
      idleTimer.current = 0;
      return;
    }
    idleTimer.current += EVALUATE_INTERVAL;
    if (idleTimer.current < IDLE_ACTION_AFTER) return;
    idleTimer.current = 0;
    const candidates = dailyKeys.filter((key) => actions.has(key) && key !== currentKey.current);
    if (!candidates.length) return;
    const key = candidates[Math.floor(Math.random() * candidates.length)];
    play(key, THREE.LoopOnce, { oneShot: true });
  });

  useEffect(() => () => {
    requestToken.current += 1;
  }, []);
}
