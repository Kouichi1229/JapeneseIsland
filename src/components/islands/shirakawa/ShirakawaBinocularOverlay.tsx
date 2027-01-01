'use client';

/**
 * 望遠鏡賞景的畫面浮層：雙筒圓形暗角、操作提示、右下角倍率按鈕與右上角「✕ 結束眺望」。
 *
 * 單指拖曳／滑動同時回報水平環視與垂直俯仰，滾輪與雙指捏合回報倍率，
 * 換算全部交給純計算 `shirakawaBinocularView`；方向鍵（← → ↑ ↓／WASD）每幀推進，
 * 因此滑鼠、觸控與鍵盤三種操作都走同一條路。
 * 按鈕一律不進入拖曳、也不搶走指標捕獲，點「✕ 結束眺望」與按 ESC 都能立刻退出。
 */
import { useEffect, useRef } from 'react';
import type { ShirakawaViewCopy } from '../../../data/shirakawa/uiView';
import {
  SHIRAKAWA_BINOCULAR_VIEW,
  binocularPanFromDrag,
  binocularPanFromKeys,
  binocularPitchFromDrag,
  binocularPitchFromKeys,
  binocularPinchZoom,
  binocularZoomFromWheel,
  binocularZoomStep,
} from '../../../features/shirakawa/engine/shirakawaBinocularView';
import { GameIcon } from '../../ui/GameIcons';

const VIEW_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's']);

function keyOf(event: KeyboardEvent): string {
  return event.key.length === 1 ? event.key.toLowerCase() : event.key;
}

export default function ShirakawaBinocularOverlay({
  copy,
  pan,
  pitch,
  zoom,
  onPan,
  onPitch,
  onZoom,
  onExit,
}: {
  copy: ShirakawaViewCopy;
  /** 目前環視角度（弧度），只拿來顯示方位刻度。 */
  pan: number;
  /** 目前俯仰角度（弧度），正值抬頭。 */
  pitch: number;
  /** 目前倍率（1.0x ～ 2.5x）。 */
  zoom: number;
  /** 回報一次環視位移（弧度）。 */
  onPan: (next: number) => void;
  /** 回報一次俯仰位移（弧度）。 */
  onPitch: (next: number) => void;
  /** 回報一次倍率變化。 */
  onZoom: (next: number) => void;
  onExit: () => void;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragFrom = useRef<{ x: number; y: number } | null>(null);
  const pinchFrom = useRef<{ distance: number; zoom: number } | null>(null);
  const panRef = useRef(pan);
  const pitchRef = useRef(pitch);
  const zoomRef = useRef(zoom);
  panRef.current = pan;
  pitchRef.current = pitch;
  zoomRef.current = zoom;

  useEffect(() => {
    const keys = new Set<string>();
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      const left = keys.has('ArrowLeft') || keys.has('a');
      const right = keys.has('ArrowRight') || keys.has('d');
      if (left !== right) {
        const next = binocularPanFromKeys(panRef.current, right ? 1 : -1, delta);
        panRef.current = next;
        onPan(next);
      }
      const up = keys.has('ArrowUp') || keys.has('w');
      const down = keys.has('ArrowDown') || keys.has('s');
      if (up !== down) {
        const next = binocularPitchFromKeys(pitchRef.current, up ? 1 : -1, delta);
        pitchRef.current = next;
        onPitch(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const down = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onExit();
        return;
      }
      const key = keyOf(event);
      if (!VIEW_KEYS.has(key)) return;
      event.preventDefault();
      keys.add(key);
    };
    const up = (event: KeyboardEvent) => keys.delete(keyOf(event));
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [onExit, onPan, onPitch]);

  // 滾輪用原生非 passive 監聽，縮放時不會連帶捲動整個頁面。
  useEffect(() => {
    const node = layer.current;
    if (!node) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const next = binocularZoomFromWheel(zoomRef.current, event.deltaY);
      zoomRef.current = next;
      onZoom(next);
    };
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  }, [onZoom]);

  const spread = () => {
    const [first, second] = [...pointers.current.values()];
    return Math.hypot(first.x - second.x, first.y - second.y);
  };

  const start = (event: React.PointerEvent<HTMLDivElement>) => {
    // 按鈕等控制項不進入拖曳，也不搶走指標捕獲，✕ 與 ＋／－ 才點得到。
    if (event.target !== event.currentTarget) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 1) {
      dragFrom.current = { x: event.clientX, y: event.clientY };
      pinchFrom.current = null;
    } else if (pointers.current.size === 2) {
      dragFrom.current = null;
      pinchFrom.current = { distance: spread(), zoom: zoomRef.current };
    }
  };

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const tracked = pointers.current.get(event.pointerId);
    if (!tracked) return;
    tracked.x = event.clientX;
    tracked.y = event.clientY;
    if (pointers.current.size >= 2) {
      const pinch = pinchFrom.current;
      if (!pinch) return;
      const next = binocularPinchZoom(pinch.zoom, pinch.distance, spread());
      zoomRef.current = next;
      onZoom(next);
      return;
    }
    const from = dragFrom.current;
    if (!from) return;
    const deltaX = from.x - event.clientX;
    const deltaY = from.y - event.clientY;
    dragFrom.current = { x: event.clientX, y: event.clientY };
    if (Math.abs(deltaX) >= 0.01) {
      const next = binocularPanFromDrag(panRef.current, deltaX);
      panRef.current = next;
      onPan(next);
    }
    if (Math.abs(deltaY) >= 0.01) {
      const next = binocularPitchFromDrag(pitchRef.current, deltaY);
      pitchRef.current = next;
      onPitch(next);
    }
  };

  const end = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    pointers.current.delete(event.pointerId);
    pinchFrom.current = null;
    if (pointers.current.size === 0) {
      dragFrom.current = null;
      return;
    }
    // 放開一指：剩下的手指重新當拖曳起點，畫面不會突然跳一下。
    const [rest] = [...pointers.current.values()];
    dragFrom.current = { x: rest.x, y: rest.y };
  };

  const stepZoom = (direction: number) => {
    const next = binocularZoomStep(zoomRef.current, direction);
    zoomRef.current = next;
    onZoom(next);
  };

  // 方位刻度：把 ±panLimit 映射到 0～100%，玩家看得出自己在山谷的哪一側。
  const bearing = Math.round((pan / SHIRAKAWA_BINOCULAR_VIEW.panLimit) * 50 + 50);
  const { min: minZoom, max: maxZoom } = SHIRAKAWA_BINOCULAR_VIEW.zoom;

  return <div
    ref={layer}
    className="shirakawa-binocular-layer"
    role="dialog"
    aria-modal="true"
    aria-label={copy.binocularTitle}
    onPointerDown={start}
    onPointerMove={move}
    onPointerUp={end}
    onPointerCancel={end}
  >
    <div className="shirakawa-binocular-mask" aria-hidden="true" />
    <div className="shirakawa-binocular-lens is-left" aria-hidden="true" />
    <div className="shirakawa-binocular-lens is-right" aria-hidden="true" />
    <div className="shirakawa-binocular-hud">
      <p className="shirakawa-binocular-title">
        <GameIcon name="sparkle" size={13} /> {copy.binocularTitle}
      </p>
      <p className="shirakawa-binocular-hint">{copy.binocularHint}</p>
      <div className="shirakawa-binocular-compass" aria-hidden="true">
        <span className="shirakawa-binocular-compass-tick" style={{ left: `${Math.min(100, Math.max(0, bearing))}%` }} />
      </div>
      <p className="shirakawa-binocular-drag-hint">{copy.binocularDragHint}</p>
    </div>
    <div
      className="shirakawa-binocular-zoom"
      role="group"
      aria-label={copy.binocularZoomGroup}
      onPointerDown={(event) => event.stopPropagation()}
      onPointerUp={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className="shirakawa-binocular-zoom-button"
        aria-label={copy.binocularZoomIn}
        disabled={zoom >= maxZoom - 1e-6}
        onClick={() => stepZoom(1)}
      >＋</button>
      <span className="shirakawa-binocular-zoom-value">{zoom.toFixed(1)}x</span>
      <button
        type="button"
        className="shirakawa-binocular-zoom-button"
        aria-label={copy.binocularZoomOut}
        disabled={zoom <= minZoom + 1e-6}
        onClick={() => stepZoom(-1)}
      >－</button>
    </div>
    <button
      type="button"
      className="shirakawa-binocular-exit"
      onPointerDown={(event) => event.stopPropagation()}
      onPointerUp={(event) => event.stopPropagation()}
      onClick={onExit}
    >
      {copy.binocularExit}
    </button>
  </div>;
}
