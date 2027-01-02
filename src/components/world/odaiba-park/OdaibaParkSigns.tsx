'use client';

/**
 * 御台場海濱公園沙盒的木牌與立面招牌文字貼圖。
 *
 * 所有牌面文字都來自 `data/world/odaibaParkLayout`（日文設計字樣固定顯示，
 * 中文／英文隨語系切換），`.tsx` 不寫死任何中文常值。貼圖在卸載時 dispose，
 * 不會留在 GPU 記憶體裡。
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  ODAIBA_PARK_BOARD_SHED,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_OFFICE,
  ODAIBA_PARK_SIGNS,
  ODAIBA_PARK_SURFACE,
  ODAIBA_PARK_WAITING_ROOM,
} from '@/data/world/odaibaParkLayout';
import { odaibaParkBeachSignPose } from '@/features/world/engine/odaibaParkBeachParts';
import { odaibaParkGuideSignPose } from '@/features/world/engine/odaibaParkHarbourParts';
import { odaibaParkSignPose } from '@/features/world/engine/odaibaParkWestParts';

const MINCHO_STACK = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", "Songti TC", serif';
const SANS_STACK = '"Helvetica Neue", "Hiragino Sans", "Noto Sans JP", "Noto Sans TC", sans-serif';

type BoardLine = { text: string; size: number; color: string; font?: string; weight?: number; y: number };

function drawBoard({ width, height, background, border, lines }: {
  width: number;
  height: number;
  background: string;
  border: string;
  lines: BoardLine[];
}): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  const pad = Math.round(Math.min(width, height) * 0.06);
  ctx.strokeStyle = border;
  ctx.lineWidth = Math.max(6, pad * 0.5);
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const line of lines) {
    ctx.fillStyle = line.color;
    // 依字數自動縮字，左右各留 14% 安全內邊距，文字不會貼邊或被牌框裁切。
    const fit = Math.min(1, (width * 0.72) / Math.max(1, line.text.length * height * line.size * 0.62));
    const size = Math.round(height * line.size * fit);
    ctx.font = `${line.weight ?? 700} ${size}px ${line.font ?? MINCHO_STACK}`;
    ctx.fillText(line.text, width / 2, height * line.y);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** 一片會跟著語系換字的牌面（木牌、門牌、史跡解說牌共用）。 */
export function ParkBoard({
  position,
  rotation,
  width,
  height,
  background = '#5E4326',
  border = '#F3E7D2',
  lines,
}: {
  position: readonly [number, number, number];
  rotation: readonly [number, number, number];
  width: number;
  height: number;
  background?: string;
  border?: string;
  lines: BoardLine[];
}) {
  const texture = useMemo(
    () => drawBoard({ width: 768, height: 256, background, border, lines }),
    [background, border, lines],
  );
  useEffect(() => () => texture?.dispose(), [texture]);
  return <mesh position={position as [number, number, number]} rotation={rotation as [number, number, number]}>
    <planeGeometry args={[width, height]} />
    <meshStandardMaterial map={texture ?? undefined} color={texture ? '#ffffff' : background} roughness={0.88} />
  </mesh>;
}

const JA_INK = '#FFF3DC';
const SUB_INK = '#FFE3B0';

/** 分區①入口導覽木牌「お台場海浜公園」。 */
export function OdaibaParkWestSign({ english }: { english: boolean }) {
  const pose = useMemo(() => odaibaParkSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.park;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.32, color: JA_INK, y: 0.35 },
    { text: english ? label.en : label.zh, size: 0.17, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.68 },
  ], [english, label]);
  return <ParkBoard position={pose.position} rotation={pose.rotation} width={pose.width} height={pose.height} lines={lines} />;
}

/** 分區②管理事務所門前的雙柱導覽木牌。 */
export function OdaibaParkGuideSign({ english }: { english: boolean }) {
  const pose = useMemo(() => odaibaParkGuideSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.office;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.34, color: JA_INK, y: 0.35 },
    { text: english ? label.en : label.zh, size: 0.15, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.7 },
  ], [english, label]);
  return <ParkBoard position={pose.position} rotation={pose.rotation} width={pose.width} height={pose.height} lines={lines} />;
}

/** 分區③沙灘上的「遊泳・釣り禁止」木牌。 */
export function OdaibaParkBeachSign({ english }: { english: boolean }) {
  const pose = useMemo(() => odaibaParkBeachSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.beach;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.3, color: JA_INK, y: 0.36 },
    { text: english ? label.en : label.zh, size: 0.14, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.7 },
  ], [english, label]);
  return <ParkBoard
    position={pose.position}
    rotation={pose.rotation}
    width={pose.width}
    height={pose.height}
    background="#7A3226"
    border="#F3E7D2"
    lines={lines}
  />;
}

/** 建築正面的門牌（候船室、事務所、艇庫、Marine House）。 */
function facadeLabel(label: { ja: string; zh: string; en: string }, english: boolean): BoardLine[] {
  return [
    { text: label.ja, size: 0.36, color: '#3B2820', y: 0.36 },
    { text: english ? label.en : label.zh, size: 0.17, color: '#5A3D28', font: SANS_STACK, weight: 600, y: 0.7 },
  ];
}

/** 候船室門牌：貼在正面玻璃上方。 */
export function OdaibaParkWaitingRoomSign({ english }: { english: boolean }) {
  const room = ODAIBA_PARK_WAITING_ROOM;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.waitingRoom, english), [english]);
  return <ParkBoard
    position={[room.x, ODAIBA_PARK_SURFACE.ground + room.wallHeight - 0.45, room.z - room.depth / 2 - 0.07]}
    rotation={[0, Math.PI, 0]}
    width={1.5}
    height={0.5}
    background="#FAF5EB"
    border="#3C6E8F"
    lines={lines}
  />;
}

/** 事務所門牌：掛在 1F 入口旁。 */
export function OdaibaParkOfficeSign({ english }: { english: boolean }) {
  const office = ODAIBA_PARK_OFFICE;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.office, english), [english]);
  return <ParkBoard
    position={[office.x + 0.85, ODAIBA_PARK_SURFACE.ground + 1.75, office.z - office.depth / 2 - 0.07]}
    rotation={[0, Math.PI, 0]}
    width={1.5}
    height={0.46}
    background="#FAF5EB"
    border="#7A7D80"
    lines={lines}
  />;
}

/** 艇庫門牌。 */
export function OdaibaParkBoardShedSign({ english }: { english: boolean }) {
  const shed = ODAIBA_PARK_BOARD_SHED;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.boardShed, english), [english]);
  return <ParkBoard
    position={[shed.x, ODAIBA_PARK_SURFACE.ground + shed.wallHeight - 0.32, shed.z - shed.depth / 2 - 0.08]}
    rotation={[0, Math.PI, 0]}
    width={1.4}
    height={0.44}
    background="#F0E6D2"
    border="#6F5232"
    lines={lines}
  />;
}

/** Marine House 門牌。 */
export function OdaibaParkMarineHouseSign({ english }: { english: boolean }) {
  const house = ODAIBA_PARK_MARINE_HOUSE;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.marineHouse, english), [english]);
  return <ParkBoard
    position={[house.x, ODAIBA_PARK_SURFACE.ground + house.wallHeight - 0.4, house.z - house.depth / 2 - 0.08]}
    rotation={[0, Math.PI, 0]}
    width={1.7}
    height={0.48}
    background="#FAF5EB"
    border="#3C6E8F"
    lines={lines}
  />;
}

/** 台場公園入口（跨海陸橋落點）的史跡導覽牌。 */
export function OdaibaParkFortSign({ english }: { english: boolean }) {
  const label = ODAIBA_PARK_SIGNS.fort;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.26, color: JA_INK, y: 0.34 },
    { text: english ? label.en : label.zh, size: 0.14, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.68 },
  ], [english, label]);
  return <ParkBoard
    position={[25.5, ODAIBA_PARK_SURFACE.terrace + 1.25, -7.95]}
    rotation={[0, Math.PI, 0]}
    width={1.6}
    height={0.5}
    lines={lines}
  />;
}
