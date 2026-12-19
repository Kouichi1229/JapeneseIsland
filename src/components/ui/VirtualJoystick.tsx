'use client';

import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

export type JoystickVector = { x: number; y: number };

const DEAD_ZONE = 0.14;

function clampToBase(dx: number, dy: number, radius: number) {
  const distance = Math.hypot(dx, dy);
  if (distance <= radius || distance === 0) return { dx, dy, distance };
  const ratio = radius / distance;
  return { dx: dx * ratio, dy: dy * ratio, distance: radius };
}

/**
 * 手機雙拇指操控的左下角類比搖桿。
 * 回傳值 x／y 皆為 -1～1（y 向下為正），外圈死區會重新映射成 0～1 的推力，
 * 讓角色能以任意角度平滑移動，而不是只有八方向。
 */
export default function VirtualJoystick({
  onChange,
  onActive,
  className = '',
  label = '虛擬搖桿：拖曳移動角色',
}: {
  onChange: (vector: JoystickVector) => void;
  onActive?: (active: boolean) => void;
  className?: string;
  label?: string;
}) {
  const baseRef = useRef<HTMLDivElement>(null);
  const pointerId = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const updateFromPointer = useCallback((clientX: number, clientY: number) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const radius = Math.max(18, rect.width / 2 - 12);
    const { dx, dy, distance } = clampToBase(
      clientX - (rect.left + rect.width / 2),
      clientY - (rect.top + rect.height / 2),
      radius,
    );
    setKnob({ x: dx, y: dy });
    const magnitude = distance / radius;
    if (magnitude <= DEAD_ZONE) {
      onChange({ x: 0, y: 0 });
      onActive?.(false);
      return;
    }
    const thrust = (magnitude - DEAD_ZONE) / (1 - DEAD_ZONE);
    onChange({ x: (dx / distance) * thrust, y: (dy / distance) * thrust });
    onActive?.(true);
  }, [onActive, onChange]);

  const release = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== event.pointerId) return;
    pointerId.current = null;
    setKnob({ x: 0, y: 0 });
    onChange({ x: 0, y: 0 });
    onActive?.(false);
  }, [onActive, onChange]);

  return <div
    ref={baseRef}
    className={`virtual-joystick ${className}`.trim()}
    role="application"
    aria-label={label}
    onPointerDown={(event) => {
      event.preventDefault();
      event.stopPropagation();
      pointerId.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      updateFromPointer(event.clientX, event.clientY);
    }}
    onPointerMove={(event) => {
      if (pointerId.current !== event.pointerId) return;
      event.preventDefault();
      event.stopPropagation();
      updateFromPointer(event.clientX, event.clientY);
    }}
    onPointerUp={release}
    onPointerCancel={release}
    onLostPointerCapture={release}
    onContextMenu={(event) => event.preventDefault()}
  >
    <span className="virtual-joystick-ring" aria-hidden="true" />
    <span
      className="virtual-joystick-knob"
      style={{ transform: `translate3d(${knob.x}px, ${knob.y}px, 0)` }}
      aria-hidden="true"
    />
  </div>;
}
