'use client';

/**
 * 御台場海濱公園沙盒的木牌與立面招牌文字貼圖。
 *
 * 所有牌面文字都來自 `data/world/odaibaParkLayout`（日文設計字樣固定顯示，
 * 中文／英文隨語系切換），`.tsx` 不寫死任何中文常值。文字平面一律位在底板外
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
import { odaibaParkGuideSignPose, odaibaParkPierSignPose } from '@/features/world/engine/odaibaParkHarbourParts';
import { odaibaParkFortSignPose } from '@/features/world/engine/odaibaParkFortParts';
import { odaibaParkDigitalBoardPose, odaibaParkFacadePose } from '@/features/world/engine/odaibaParkSouthParts';
import { odaibaParkSignPose } from '@/features/world/engine/odaibaParkWestParts';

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
export function OdaibaParkWestSign({ english }: { english: boolean }) {
  const pose = useMemo(() => odaibaParkSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.park;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.32, color: JA_INK, y: 0.35 },
    { text: english ? label.en : label.zh, size: 0.17, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.68 },
  ], [english, label]);
  return <ParkBoard position={pose.position} rotation={pose.rotation} width={pose.width} height={pose.height} lines={lines} />;
}

/** 分區②船著場入口的雙柱導覽木牌。 */
export function OdaibaParkPierSign({ english }: { english: boolean }) {
  const pose = useMemo(() => odaibaParkPierSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.pier;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.3, color: JA_INK, y: 0.35 },
    { text: english ? label.en : label.zh, size: 0.15, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.69 },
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
function facadeLabel(label: BoardSize, english: boolean): BoardLine[] {
  return [
    { text: label.ja, size: 0.36, color: '#3B2820', y: 0.36 },
    { text: english ? label.en : label.zh, size: 0.17, color: '#5A3D28', font: SANS_STACK, weight: 600, y: 0.7 },
  ];
}

/** 候船室門牌：貼在正面玻璃上方。 */
export function OdaibaParkWaitingRoomSign({ english }: { english: boolean }) {
  const room = ODAIBA_PARK_WAITING_ROOM;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.waitingRoom, english), [english]);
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
export function OdaibaParkOfficeSign({ english }: { english: boolean }) {
  const office = ODAIBA_PARK_OFFICE;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.office, english), [english]);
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
export function OdaibaParkBoardShedSign({ english }: { english: boolean }) {
  const shed = ODAIBA_PARK_BOARD_SHED;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.boardShed, english), [english]);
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
export function OdaibaParkMarineHouseSign({ english }: { english: boolean }) {
  const house = ODAIBA_PARK_MARINE_HOUSE;
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.marineHouse, english), [english]);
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
export function OdaibaParkMallSign({ english, id }: { english: boolean; id: 'aquaCity' | 'decks' }) {
  const pose = useMemo(() => odaibaParkFacadePose(id), [id]);
  const label = id === 'aquaCity' ? ODAIBA_PARK_SIGNS.aquaCity : ODAIBA_PARK_SIGNS.decks;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.3, color: '#F4FBFF', y: 0.36 },
    { text: english ? label.en : label.zh, size: 0.2, color: '#9FE4FF', font: SANS_STACK, weight: 700, y: 0.7 },
  ], [english, label]);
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
 * 分區④：公園主入口廣場的大型電子看板。
 *
 * 螢幕正面與背面各貼一張「お台場海浜公園｜ようこそお台場へ」歡迎畫面，
 * 兩面都外推 ≥0.02（`SIGN_FACE_GAP`）不會 Z-Fighting；亮色底＋深藍字，
 * 從廣場或海濱大道任何一側看過去都不會再是純黑死屏。
 */
export function OdaibaParkDigitalBoard({ english }: { english: boolean }) {
  const front = useMemo(() => odaibaParkDigitalBoardPose(1), []);
  const back = useMemo(() => odaibaParkDigitalBoardPose(-1), []);
  const welcome = ODAIBA_PARK_SIGNS.digitalWelcome;
  const label = ODAIBA_PARK_SIGNS.digitalBoard;
  const lines = useMemo<BoardLine[]>(() => [
    { text: welcome.ja, size: 0.3, color: '#0F3B52', y: 0.34 },
    { text: english ? welcome.en : welcome.zh, size: 0.17, color: '#1E6A85', font: SANS_STACK, weight: 700, y: 0.62 },
    { text: english ? label.en : label.zh, size: 0.12, color: '#2E7FA8', font: SANS_STACK, weight: 600, y: 0.84 },
  ], [english, welcome, label]);
  return <>
    <ParkBoard
      position={front.position}
      rotation={front.rotation}
      width={front.width}
      height={front.height}
      background="#EAF6FB"
      border="#2E7FA8"
      lines={lines}
    />
    <ParkBoard
      position={back.position}
      rotation={back.rotation}
      width={back.width}
      height={back.height}
      background="#EAF6FB"
      border="#2E7FA8"
      lines={lines}
    />
  </>;
}

/** 分區⑤台場公園入口（跨海陸橋橋頭）的史跡導覽牌。 */
export function OdaibaParkFortSign({ english }: { english: boolean }) {
  const pose = useMemo(() => odaibaParkFortSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.fort;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.24, color: JA_INK, y: 0.34 },
    { text: english ? label.en : label.zh, size: 0.13, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.68 },
  ], [english, label]);
  return <ParkBoard position={pose.position} rotation={pose.rotation} width={pose.width} height={pose.height} lines={lines} />;
}
