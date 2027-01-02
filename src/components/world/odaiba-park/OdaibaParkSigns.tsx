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
import { ODAIBA_PARK_SIGNS } from '@/data/world/odaibaParkLayout';
import { SIGN_FACE_GAP, type DoubleSidedFacePose } from '@/features/world/engine/odaibaParkKit';
import {
  FACADE_SIGN_LINE_SIZES,
  odaibaParkFacadeSignPose,
  type FacadeSignPose,
} from '@/features/world/engine/odaibaParkFacadeSigns';
import { odaibaParkBeachSignPose } from '@/features/world/engine/odaibaParkBeachParts';
import { odaibaParkPierSignPose } from '@/features/world/engine/odaibaParkHarbourParts';
import { odaibaParkGantryPlaquePose } from '@/features/world/engine/odaibaParkPierStructures';
import { odaibaParkFortSignPose } from '@/features/world/engine/odaibaParkFortParts';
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

/**
 * 雙柱木牌的正反兩面文字：同一個 `lines` 貼兩片（正面＋背面）。
 *
 * `pose` 來自 `features/world/engine/odaibaPark*` 的 `*SignPose()`，兩面都已
 * 相對木板底板外推 ≥0.02m，玩家從步道任何一側走近都讀得到日英雙語文字。
 */
function DoubleSidedParkBoard({
  pose,
  lines,
  background,
  border,
}: {
  pose: DoubleSidedFacePose;
  lines: BoardLine[];
  background?: string;
  border?: string;
}) {
  return <>
    <ParkBoard
      position={pose.position as unknown as [number, number, number]}
      rotation={pose.rotation as unknown as [number, number, number]}
      width={pose.width}
      height={pose.height}
      background={background}
      border={border}
      lines={lines}
    />
    <ParkBoard
      position={pose.back.position as unknown as [number, number, number]}
      rotation={pose.back.rotation as unknown as [number, number, number]}
      width={pose.back.width}
      height={pose.back.height}
      background={background}
      border={border}
      lines={lines}
    />
  </>;
}

/** 分區①入口導覽木牌「お台場海浜公園」。 */
export function OdaibaParkWestSign() {
  const pose = useMemo(() => odaibaParkSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.park;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.32, color: JA_INK, y: 0.35 },
    { text: label.en, size: 0.17, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.68 },
  ], [label]);
  return <DoubleSidedParkBoard pose={pose} lines={lines} />;
}

/** 分區②船著場入口的雙柱導覽木牌。 */
export function OdaibaParkPierSign() {
  const pose = useMemo(() => odaibaParkPierSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.pier;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.3, color: JA_INK, y: 0.35 },
    { text: label.en, size: 0.15, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.69 },
  ], [label]);
  return <DoubleSidedParkBoard pose={pose} lines={lines} />;
}

/** 分區③沙灘上的「遊泳・釣り禁止」木牌。 */
export function OdaibaParkBeachSign() {
  const pose = useMemo(() => odaibaParkBeachSignPose(), []);
  const label = ODAIBA_PARK_SIGNS.beach;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: 0.3, color: JA_INK, y: 0.36 },
    { text: label.en, size: 0.14, color: SUB_INK, font: SANS_STACK, weight: 600, y: 0.7 },
  ], [label]);
  return <DoubleSidedParkBoard pose={pose} lines={lines} background="#7A3226" border="#F3E7D2" />;
}

/**
 * 建築正面的匾額：底板（真的貼在安裝面上）＋文字平面（底板外再 ≥0.02）。
 *
 * 位置、牌面尺寸與厚度一律來自 `odaibaParkFacadeSigns`——候船室與艇庫掛在山牆、
 * 事務所掛在 2F 陽台木柱正中央、AQUA CITY 掛在門楣雨庇正上方、DECKS 外推到木格柵之前，
 * 每一面牌的正前方都保證沒有木柱、雨庇或木格柵穿過文字。
 */
function FacadeBoard({
  pose,
  background,
  border,
  lines,
  glow = false,
}: {
  pose: FacadeSignPose;
  background: string;
  border: string;
  lines: BoardLine[];
  glow?: boolean;
}) {
  return <group position={pose.position as [number, number, number]} rotation={[0, pose.yaw, 0]}>
    <mesh position={[0, 0, pose.thickness / 2 - 0.004]}>
      <boxGeometry args={[pose.width, pose.height, pose.thickness]} />
      <meshStandardMaterial
        color={background}
        roughness={0.9}
        emissive={glow ? background : '#000000'}
        emissiveIntensity={glow ? 0.45 : 0}
      />
    </mesh>
    <ParkBoard
      position={[0, 0, pose.thickness - 0.004 + SIGN_FACE_GAP]}
      rotation={[0, 0, 0]}
      width={pose.width * 0.9}
      height={pose.height * 0.84}
      background={background}
      border={border}
      lines={lines}
    />
  </group>;
}

/** 建築正面的門牌文字（候船室、事務所、艇庫、Marine House、商場共用）。 */
function facadeLabel(label: BoardSize): BoardLine[] {
  return [
    { text: label.ja, size: FACADE_SIGN_LINE_SIZES.ja, color: '#3B2820', y: 0.36 },
    { text: label.en, size: FACADE_SIGN_LINE_SIZES.en, color: '#5A3D28', font: SANS_STACK, weight: 600, y: 0.7 },
  ];
}

/** 候船室門牌：掛在藍色雨庇正上方的山牆（雨庇與斜撐都在它下面）。 */
export function OdaibaParkWaitingRoomSign() {
  const pose = useMemo(() => odaibaParkFacadeSignPose('waitingRoom'), []);
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.waitingRoom), []);
  return <FacadeBoard pose={pose} background="#FAF5EB" border="#3C6E8F" lines={lines} />;
}

/** 事務所門牌：掛在 2F 陽台正中央外緣，剛好落在兩根落地木柱的正中間。 */
export function OdaibaParkOfficeSign() {
  const pose = useMemo(() => odaibaParkFacadeSignPose('office'), []);
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.office), []);
  return <FacadeBoard pose={pose} background="#FAF5EB" border="#7A7D80" lines={lines} />;
}

/** 艇庫門牌：掛在敞開式店門上方的山牆（不擋住店內陳列）。 */
export function OdaibaParkBoardShedSign() {
  const pose = useMemo(() => odaibaParkFacadeSignPose('boardShed'), []);
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.boardShed), []);
  return <FacadeBoard pose={pose} background="#F0E6D2" border="#6F5232" lines={lines} />;
}

/** Marine House 門牌：掛在木百葉裝飾帶上方的白牆。 */
export function OdaibaParkMarineHouseSign() {
  const pose = useMemo(() => odaibaParkFacadeSignPose('marineHouse'), []);
  const lines = useMemo(() => facadeLabel(ODAIBA_PARK_SIGNS.marineHouse), []);
  return <FacadeBoard pose={pose} background="#FAF5EB" border="#3C6E8F" lines={lines} />;
}

/**
 * 分區④：兩座商場的主招牌（發光匾額）。
 *
 * AQUA CITY 只有「一塊」：掛在二樓自動門門楣雨庇正上方；
 * DECKS 整塊外推到外牆木格柵最前方，木格柵在招牌區間上下分段讓開。
 */
export function OdaibaParkMallSign({ id }: { id: 'aquaCity' | 'decks' }) {
  const pose = useMemo(() => odaibaParkFacadeSignPose(id), [id]);
  const label = id === 'aquaCity' ? ODAIBA_PARK_SIGNS.aquaCity : ODAIBA_PARK_SIGNS.decks;
  const lines = useMemo<BoardLine[]>(() => [
    { text: label.ja, size: FACADE_SIGN_LINE_SIZES.ja, color: '#F4FBFF', y: 0.36 },
    { text: label.en, size: FACADE_SIGN_LINE_SIZES.en, color: '#9FE4FF', font: SANS_STACK, weight: 700, y: 0.7 },
  ], [label]);
  return <FacadeBoard
    pose={pose}
    background={id === 'aquaCity' ? '#1F3F55' : '#3A2A1C'}
    border="#7FE3FF"
    lines={lines}
    glow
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
  return <DoubleSidedParkBoard pose={pose} lines={lines} />;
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
