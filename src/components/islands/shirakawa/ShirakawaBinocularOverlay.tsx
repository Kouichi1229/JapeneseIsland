'use client';

/**
 * 望遠鏡賞景的畫面浮層：雙筒圓形暗角、操作提示與右上角「✕ 結束眺望」。
 *
 * 拖曳／滑動以像素為單位回報給父層，換算成環視角度的是純計算
 * `binocularPanFromDrag`；方向鍵由這裡的鍵盤監聽每幀推進，
 * 因此滑鼠、觸控與鍵盤三種操作都走同一條路。
 */
import { useEffect, useRef } from 'react';
import type { ShirakawaViewCopy } from '../../../data/shirakawa/uiView';
import {
  SHIRAKAWA_BINOCULAR_VIEW,
  binocularPanFromDrag,
  binocularPanFromKeys,
} from '../../../features/shirakawa/engine/shirakawaBinocularView';
import { GameIcon } from '../../ui/GameIcons';

export default function ShirakawaBinocularOverlay({
  copy,
  pan,
  onPan,
  onExit,
}: {
  copy: ShirakawaViewCopy;
  /** 目前環視角度（弧度），只拿來顯示方位刻度。 */
  pan: number;
  /** 回報一次環視位移（弧度）。 */
  onPan: (next: number) => void;
  onExit: () => void;
}) {
  const lastX = useRef<number | null>(null);
  const panRef = useRef(pan);
  panRef.current = pan;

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
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const down = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onExit();
        return;
      }
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'a' || key === 'd') {
        event.preventDefault();
        keys.add(key);
      }
    };
    const up = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      keys.delete(key);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [onExit, onPan]);

  const start = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    lastX.current = event.clientX;
  };

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    if (lastX.current === null) return;
    const deltaX = lastX.current - event.clientX;
    lastX.current = event.clientX;
    if (Math.abs(deltaX) < 0.01) return;
    const next = binocularPanFromDrag(panRef.current, deltaX);
    panRef.current = next;
    onPan(next);
  };

  const end = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    lastX.current = null;
  };

  // 方位刻度：把 ±panLimit 映射到 0～100%，玩家看得出自己在山谷的哪一側。
  const bearing = Math.round((pan / SHIRAKAWA_BINOCULAR_VIEW.panLimit) * 50 + 50);

  return <div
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
    <button type="button" className="shirakawa-binocular-exit" onClick={onExit}>
      {copy.binocularExit}
    </button>
  </div>;
}
