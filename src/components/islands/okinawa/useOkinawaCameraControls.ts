'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import type * as THREE from 'three';
import {
  clampOkinawaCameraDistance,
  clampOkinawaCameraPitch,
} from '../../../features/okinawa/engine/okinawaFollowCamera';

export interface OkinawaCameraControlState {
  yaw: MutableRefObject<number>;
  pitch: MutableRefObject<number>;
  distance: MutableRefObject<number>;
}

const DRAG_THRESHOLD_PX = 5;

/**
 * 跟隨相機的桌面／觸控操作：
 * 單指（或按住滑鼠）拖曳旋轉視角、雙指縮放、滾輪調距離；
 * 左鍵「沒有拖曳」的短點擊則交給點擊移動處理。
 */
export function useOkinawaCameraControls(
  gl: THREE.WebGLRenderer,
  state: OkinawaCameraControlState,
  onTap: (ndcX: number, ndcY: number) => void,
  enabled: boolean,
) {
  const tapRef = useRef(onTap);
  tapRef.current = onTap;

  useEffect(() => {
    const canvas = gl.domElement;
    const pointers = new Map<number, { x: number; y: number }>();
    let dragged = false;
    let dragTotal = 0;
    let spread = 0;
    const spreadOf = () => {
      const [a, b] = Array.from(pointers.values());
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };

    const onDown = (event: PointerEvent) => {
      if (!enabled) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 2) spread = spreadOf();
      if (pointers.size === 1) {
        dragged = false;
        dragTotal = 0;
      }
    };
    const onMove = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId);
      if (!enabled || !previous) return;
      const dx = event.clientX - previous.x;
      const dy = event.clientY - previous.y;
      dragTotal += Math.hypot(dx, dy);
      if (dragTotal > DRAG_THRESHOLD_PX) dragged = true;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 1) {
        state.yaw.current -= dx * 0.006;
        state.pitch.current = clampOkinawaCameraPitch(state.pitch.current + dy * 0.005);
        return;
      }
      const nextSpread = spreadOf();
      if (spread > 0 && nextSpread > 0) {
        state.distance.current = clampOkinawaCameraDistance(state.distance.current * (spread / nextSpread));
      }
      spread = nextSpread;
    };
    const onUp = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId);
      pointers.delete(event.pointerId);
      if (pointers.size < 2) spread = 0;
      if (!enabled || !previous || dragged) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const ndcX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      tapRef.current(ndcX, ndcY);
    };
    const onWheel = (event: WheelEvent) => {
      if (!enabled) return;
      event.preventDefault();
      state.distance.current = clampOkinawaCameraDistance(state.distance.current + event.deltaY * 0.01);
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [gl, enabled, state.yaw, state.pitch, state.distance]);
}
