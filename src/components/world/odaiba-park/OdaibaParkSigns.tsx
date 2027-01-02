'use client';

/**
 * 御台場海濱公園沙盒的木牌與立面招牌文字貼圖。
 *
 * 所有牌面文字都來自 `data/world/odaibaParkLayout`：3D 牌面一律「日文 ＋ 英文」
 * 兩行（**零中文**），`.tsx` 不寫死任何中文常值。文字平面一律位在底板外
 * ≥0.02（`SIGN_FACE_GAP`）處，任何角度轉動鏡頭都不會 Z-Fighting 閃爍；
 * 貼圖在卸載時 dispose，不會留在 GPU 記憶體裡。
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_BOARD_SHED,
  ODAIBA_PARK_DECKS,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_OFFICE,
  ODAIBA_PARK_SIGNS,
  ODAIBA_PARK_SURFACE,
  ODAIBA_PARK_WAITING_ROOM,
} from '@/data/world/odaibaParkLayout';
import { SIGN_FACE_GAP } from '@/features/world/engine/odaibaParkKit';
import { odaibaParkBeachSignPose } from '@/features/world/engine/odaibaParkBeachParts';
import { odaibaParkPierSignPose } from '@/features/world/engine/odaibaParkHarbourParts';
import { odaibaParkGantryPlaquePose } from '@/features/world/engine/odaibaParkPierStructures';
import { odaibaParkFortSignPose } from '@/features/world/engine/odaibaParkFortParts';
import { odaibaParkFacadePose } from '@/features/world/engine/odaibaParkSouthParts';
import { odaibaParkMallDoorFrame } from '@/features/world/engine/odaibaParkMallDoor';
import { odaibaParkFujiTvSignPose } from '@/features/world/engine/odaibaParkFujiTv';
import { odaibaParkRelicBoardPose } from '@/features/world/engine/odaibaParkFortRelicParts';
import { odaibaParkRelicSignText, type RelicId } from '@/features/world/engine/odaibaParkFortSigns';
import { odaibaParkSignPose } from '@/features/world/engine/odaibaParkWestParts';
import OdaibaParkLedMarquee from './OdaibaParkLedMarquee';

const MINCHO_STACK = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", "Songti TC", serif';
const SANS_STACK = '"Helvetica Neue", "Hiragino Sans", "Noto Sans JP", "Noto Sans TC", sans-serif';

type BoardLine = { text: string; size: number; color: string; font?: string; weight?: number; y: number };
type BoardSize = { ja: string; zh: string; en: string };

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

/** 一片會跟著語系換字的牌面（木牌、門牌、史跡解說牌、電子看板共用）。 */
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
export function OdaibaParkWestSign() {
  const pose = useMemo(() => odaibaParkSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.park;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.32, color: JA_INK, y: 0.35 },
    { text: label.en, size: 0.17, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.68 },
  ], [label]);
  return <ParkBoard position={pose.position} rotation={pose.rotation} width={pose.width} height={pose.height} lines={lines} />;
}

/** 分區②船著場入口的雙柱導覽木牌。 */
export function OdaibaParkPierSign() {
  const pose = useMemo(() => odaibaParkPierSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.pier;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.3, color: JA_INK, y: 0.35 },
    { text: label.en, size: 0.15, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.69 },
  ], [label]);
  return <ParkBoard position={pose.position} rotation={pose.rotation} width={pose.width} height={pose.height} lines={lines} />;
}

/** 分區③沙灘上的「遊泳・釣り禁止」木牌。 */
export function OdaibaParkBeachSign() {
  const pose = useMemo(() => odaibaParkBeachSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.beach;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.3, color: JA_INK, y: 0.36 },
    { text: label.en, size: 0.14, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.7 },
  ], [label]);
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

/** 建築正面的門牌：底板（真的貼在牆面上）＋文字平面（底板外再 0.02）。 */
function FacadeBoard({
  position,
  yaw,
  width,
  height,
  background,
  border,
  lines,
}: {
  position: readonly [number, number, number];
  yaw: number;
  width: number;
  height: number;
  background: string;
  border: string;
  lines: BoardLine[];
}) {
  const depth = 0.03;
  return <group position={position as [number, number, number]} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0, depth / 2 - 0.004]}>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color={background} roughness={0.9} />
    </mesh>
    <ParkBoard
      position={[0, 0, depth - 0.004 + SIGN_FACE_GAP]}
      rotation={[0, 0, 0]}
      width={width * 0.94}
      height={height * 0.9}
      background={background}
      border={border}
      lines={lines}
    />
  </group>;
}

/** 建築正面的門牌文字（候船室、事務所、艇庫、Marine House、商場共用）。 */
function facadeLabel(label: BoardSize): BoardLine[] {
  return [
    { text: label.ja, size: 0.36, color: '#3B2820', y: 0.36 },
    { text: label.en, size: 0.17, color: '#5A3D28', font: SANS_STACK, weight: 600, y: 0.7 },
  ];
}

/** 候船室門牌：貼在正面玻璃上方。 */
export function OdaibaParkWaitingRoomSign() {
  const room = ODAIBA_PARK_WAITING_ROOM;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.waitingRoom), []);
  return <FacadeBoard
    position={[room.x, ODAIBA_PARK_SURFACE.ground + room.wallHeight - 0.45, room.z - room.depth / 2]}
    yaw={Math.PI}
    width={1.6}
    height={0.54}
    background="#FAF5EB"
    border="#3C6E8F"
    lines={lines}
  />;
}

/** 事務所門牌：掛在 1F 入口旁。 */
export function OdaibaParkOfficeSign() {
  const office = ODAIBA_PARK_OFFICE;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.office), []);
  return <FacadeBoard
    position={[office.x + 0.85, ODAIBA_PARK_SURFACE.ground + 1.75, office.z - office.depth / 2]}
    yaw={Math.PI}
    width={1.6}
    height={0.5}
    background="#FAF5EB"
    border="#7A7D80"
    lines={lines}
  />;
}

/** 艇庫門牌。 */
export function OdaibaParkBoardShedSign() {
  const shed = ODAIBA_PARK_BOARD_SHED;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.boardShed), []);
  return <FacadeBoard
    position={[shed.x, ODAIBA_PARK_SURFACE.ground + shed.wallHeight - 0.32, shed.z - shed.depth / 2]}
    yaw={Math.PI}
    width={1.5}
    height={0.48}
    background="#F0E6D2"
    border="#6F5232"
    lines={lines}
  />;
}

/** Marine House 門牌。 */
export function OdaibaParkMarineHouseSign() {
  const house = ODAIBA_PARK_MARINE_HOUSE;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.marineHouse), []);
  return <FacadeBoard
    position={[house.x, ODAIBA_PARK_SURFACE.ground + house.wallHeight - 0.4, house.z - house.depth / 2]}
    yaw={Math.PI}
    width={1.8}
    height={0.52}
    background="#FAF5EB"
    border="#3C6E8F"
    lines={lines}
  />;
}

/** 分區④：AQUA CITY ODAIBA 與 DECKS Tokyo Beach 的立面門牌（英文商場名固定顯示）。 */
export function OdaibaParkMallSign({ id }: { id: 'aquaCity' | 'decks' }) {
  const pose = useMemo(() => odaibaParkFacadePose(id), [id]);
  const label = id === 'aquaCity' ? ODAIBA_PARK_SIGNS.aquaCity : ODAIBA_PARK_SIGNS.decks;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.3, color: '#F4FBFF', y: 0.36 },
    { text: label.en, size: 0.2, color: '#9FE4FF', font: SANS_STACK, weight: 700, y: 0.7 },
  ], [label]);
  const spec = id === 'aquaCity' ? ODAIBA_PARK_AQUA_CITY : ODAIBA_PARK_DECKS;
  return <FacadeBoard
    position={pose.position}
    yaw={Math.PI}
    width={pose.width}
    height={pose.height}
    background={id === 'aquaCity' ? '#1F3F55' : '#3A2A1C'}
    border="#7FE3FF"
    lines={lines}
  />;
}

/**
 * 分區④：公園主入口廣場的大型電子看板「お台場デジタル掲示板」。
 *
 * 正面與背面各貼一片動態 LED 跑馬燈螢幕（`OdaibaParkLedMarquee`）：
 * 文字以 `CanvasTexture` 的 UV 偏移平穩橫向滾動，LED 點陣暖黃／青藍發光，
 * 上下留 15% 安全內距、字級佔螢幕高度 65%～75%，不會切字，也不會與底板 Z-Fighting 閃爍。
 */
export function OdaibaParkDigitalBoard() {
  return <OdaibaParkLedMarquee />;
}

/**
 * 分區④：AQUA CITY 二樓連通口的玻璃自動門燈箱（門楣上方，日英雙語）。
 */
export function OdaibaParkMallDoorSign() {
  const pose = useMemo(() => odaibaParkMallDoorFrame().sign, []);
  const label = ODAIBA_PARK_SIGNS.mallDoor;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.42, color: '#EAF8FF', y: 0.35 },
    { text: label.en, size: 0.24, color: '#8FD8FF', font: SANS_STACK, weight: 700, y: 0.72 },
  ], [label]);
  return <ParkBoard
    position={pose.position as [number, number, number]}
    rotation={[0, pose.yaw, 0]}
    width={pose.width}
    height={pose.height}
    background="#12303F"
    border="#7FE3FF"
    lines={lines}
  />;
}

/** 南側天際線：富士電視台本社大樓的門牌（台階廣場正面）。 */
export function OdaibaParkFujiTvSign() {
  const pose = useMemo(() => odaibaParkFujiTvSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.fujiTv;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.34, color: '#1F2A33', y: 0.34 },
    { text: label.en, size: 0.2, color: '#3C4C58', font: SANS_STACK, weight: 700, y: 0.7 },
  ], [label]);
  return <ParkBoard
    position={pose.position as [number, number, number]}
    rotation={pose.rotation as [number, number, number]}
    width={pose.width}
    height={pose.height}
    background="#FAF5EB"
    border="#C6D0D5"
    lines={lines}
  />;
}

/**
 * 分區⑤：四大史跡（砲台跡・火薬庫跡・陣屋跡・かまど跡）的日英雙語木質解說牌。
 *
 * 牌框**正反兩面**都貼上同一份日英雙語文字（各往牌框外推 `BOARD.faceGap`），
 * 遊客繞著碎石環形步道從任何一側走近都讀得到，不再是一面空白咖啡背板。
 */
export function OdaibaParkRelicSign({ id }: { id: RelicId }) {
  const pose = useMemo(() => odaibaParkRelicBoardPose(id), [id]);
  const label = useMemo(() => odaibaParkRelicSignText()[id], [id]);
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.34, color: JA_INK, y: 0.36 },
    { text: label.en, size: 0.18, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.7 },
  ], [label]);
  return <>
    <ParkBoard position={pose.front.position} rotation={pose.front.rotation} width={pose.width} height={pose.height} lines={lines} />
    <ParkBoard position={pose.back.position} rotation={pose.back.rotation} width={pose.width} height={pose.height} lines={lines} />
  </>;
}

/** 分區⑤台場公園入口（跨海陸橋橋頭）的史跡導覽牌。 */
export function OdaibaParkFortSign() {
  const pose = useMemo(() => odaibaParkFortSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.fort;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.24, color: JA_INK, y: 0.34 },
    { text: label.en, size: 0.13, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.68 },
  ], [label]);
  return <ParkBoard position={pose.position} rotation={pose.rotation} width={pose.width} height={pose.height} lines={lines} />;
}

/**
 * 分區②：碼頭迎賓拱門的日英雙語匾額「水上バス乗り場 / WATER BUS PIER」。
 *
 * 匾額底板在 `odaibaParkPierStructures`（頂端緊貼橫樑下緣），這裡只貼正反兩面的
 * 文字平面；兩面各外推 `SIGN_FACE_GAP`，任何角度看都不會與底板 Z-Fighting 閃爍。
 */
export function OdaibaParkGantrySign() {
  const pose = useMemo(() => odaibaParkGantryPlaquePose(), []);
  const label = ODAIBA_PARK_SIGNS.pier;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.34, color: '#0E3A4A', y: 0.36 },
    { text: label.en, size: 0.16, color: '#1D5C74', font: SANS_STACK, weight: 700, y: 0.7 },
  ], [label]);
  const gap = pose.thickness / 2 + SIGN_FACE_GAP;
  return <>
    <ParkBoard
      position={[pose.position[0], pose.position[1], pose.position[2] + gap]}
      rotation={[0, 0, 0]}
      width={pose.width * 0.92}
      height={pose.height * 0.88}
      background="#FAF5EB"
      border="#3FA9CE"
      lines={lines}
    />
    <ParkBoard
      position={[pose.position[0], pose.position[1], pose.position[2] - gap]}
      rotation={[0, Math.PI, 0]}
      width={pose.width * 0.92}
      height={pose.height * 0.88}
      background="#FAF5EB"
      border="#3FA9CE"
      lines={lines}
    />
  </>;
}
