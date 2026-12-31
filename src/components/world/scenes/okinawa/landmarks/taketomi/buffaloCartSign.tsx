'use client';

/**
 * 竹富島「水牛車 のりば」乘車處看板升級版。
 *
 * 兩根漂流木圓柱插在琉球石灰岩堆上，頂端是沖繩赤瓦小斜屋頂與麻繩結；
 * 正面是淺原木拼板（水牛剪影、置中字樣、木雕小箭頭），背面只有自然木紋
 * 與橫向補強木條，正反面使用兩張獨立的 CanvasTexture，不再雙面透字。
 * 印字正面在本地 −Z：整座看板組裝時再轉 180°，讓文字朝向沙灘走道的玩家，
 * 牌面也往正面外移，掛在兩根木柱前方而不是嵌在柱子中間。
 */

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  TAKETOMI_BUFFALO_SIGN,
  TAKETOMI_BUFFALO_SIGN_FACING_OFFSET,
} from '../../../../../../data/okinawa/buffaloSign';

const PALETTE = TAKETOMI_BUFFALO_SIGN.palette;

const ROCKS: readonly { x: number; z: number; scale: number; tone: number }[] = [
  { x: -0.4, z: 0.04, scale: 1.1, tone: 1 },
  { x: -0.34, z: -0.12, scale: 0.85, tone: 0 },
  { x: -0.26, z: 0.14, scale: 0.9, tone: 0.5 },
  { x: 0.24, z: 0.12, scale: 0.95, tone: 0.5 },
  { x: 0.34, z: -0.06, scale: 1.08, tone: 1 },
  { x: 0.41, z: 0.08, scale: 0.8, tone: 0 },
  { x: 0.02, z: 0.16, scale: 0.72, tone: 0.5 },
  { x: -0.03, z: -0.15, scale: 0.78, tone: 0.5 },
  { x: 0.16, z: -0.14, scale: 0.68, tone: 0 },
  { x: -0.2, z: 0.02, scale: 0.62, tone: 1 },
];

function makeTexture(draw: (context: CanvasRenderingContext2D, width: number, height: number) => void) {
  if (typeof document === 'undefined') return null;
  const { width, height } = TAKETOMI_BUFFALO_SIGN.canvas;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return null;
  draw(context, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function drawGrain(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  dark: string,
  light: string,
  horizontal: boolean,
) {
  context.save();
  context.globalAlpha = 0.35;
  for (let index = 0; index < 22; index += 1) {
    const offset = (index / 22) * (horizontal ? height : width) + (index % 3) * 3;
    context.strokeStyle = index % 2 ? dark : light;
    context.lineWidth = index % 4 === 0 ? 2.4 : 1.1;
    context.beginPath();
    if (horizontal) {
      context.moveTo(0, offset);
      context.bezierCurveTo(width * 0.3, offset - 5, width * 0.65, offset + 5, width, offset - 2);
    } else {
      context.moveTo(offset, 0);
      context.bezierCurveTo(offset - 5, height * 0.3, offset + 5, height * 0.65, offset - 2, height);
    }
    context.stroke();
  }
  context.restore();
}

/** 正面：淺原木拼板、深木內框、水牛剪影、置中字樣與木雕箭頭。 */
function createFrontTexture() {
  return makeTexture((context, width, height) => {
    const { paddingX, titleBaseY } = TAKETOMI_BUFFALO_SIGN.canvas;
    context.fillStyle = PALETTE.frontPlank;
    context.fillRect(0, 0, width, height);
    context.fillStyle = '#cbb18f';
    for (let y = 64; y < height; y += 64) context.fillRect(0, y, width, 3);
    context.fillStyle = '#efdcc0';
    for (let y = 67; y < height; y += 64) context.fillRect(0, y, width, 2);
    drawGrain(context, width, height, '#c3a582', '#f2dfc4', true);

    context.strokeStyle = PALETTE.carve;
    context.lineWidth = 10;
    context.strokeRect(14, 14, width - 28, height - 28);
    context.strokeStyle = '#8a6b4a';
    context.lineWidth = 2;
    context.strokeRect(26, 26, width - 52, height - 52);

    let fontSize = TAKETOMI_BUFFALO_SIGN.canvas.titleFontSize;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    do {
      context.font = `bold ${fontSize}px "Noto Sans JP", sans-serif`;
      fontSize -= 2;
    } while (context.measureText('水牛車 のりば').width > width - paddingX * 2 && fontSize > 26);
    context.fillStyle = 'rgba(92,61,36,.24)';
    context.fillText('水牛車 のりば', width / 2 + 2, titleBaseY + 3);
    context.fillStyle = PALETTE.carve;
    context.fillText('水牛車 のりば', width / 2, titleBaseY);

    // 手繪風水牛剪影
    context.save();
    context.translate(84, 158);
    context.scale(1.35, 1.35);
    context.fillStyle = '#6b4a35';
    context.beginPath();
    context.ellipse(38, 28, 27, 15, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.ellipse(66, 19, 11, 9, -0.2, 0, Math.PI * 2);
    context.fill();
    context.fillRect(24, 38, 5, 14);
    context.fillRect(38, 40, 5, 13);
    context.fillRect(52, 38, 5, 14);
    context.strokeStyle = '#6b4a35';
    context.lineWidth = 2.4;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(72, 13);
    context.quadraticCurveTo(78, 6, 82, 11);
    context.moveTo(64, 11);
    context.quadraticCurveTo(56, 3, 52, 9);
    context.moveTo(12, 24);
    context.quadraticCurveTo(4, 34, 10, 42);
    context.stroke();
    context.restore();

    // 木雕小箭頭：指向後方水牛車
    context.strokeStyle = '#7a5638';
    context.lineWidth = 9;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(456, 182);
    context.lineTo(366, 182);
    context.moveTo(390, 160);
    context.lineTo(366, 182);
    context.lineTo(390, 204);
    context.stroke();
    context.strokeStyle = PALETTE.carve;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(456, 182);
    context.lineTo(366, 182);
    context.moveTo(390, 160);
    context.lineTo(366, 182);
    context.lineTo(390, 204);
    context.stroke();
  });
}

/** 背面：只有自然木紋與橫向補強木條，完全沒有任何文字。 */
function createBackTexture() {
  return makeTexture((context, width, height) => {
    context.fillStyle = PALETTE.backPlank;
    context.fillRect(0, 0, width, height);
    drawGrain(context, width, height, '#5b3f29', '#7e5c40', true);
    for (const y of [78, 168]) {
      context.fillStyle = '#5b3f29';
      context.fillRect(24, y, width - 48, 18);
      context.fillStyle = '#4a3322';
      for (let x = 48; x < width - 40; x += 74) {
        context.beginPath();
        context.arc(x, y + 9, 3, 0, Math.PI * 2);
        context.fill();
      }
    }
  });
}

function createDriftwoodTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.fillStyle = PALETTE.driftwood;
  context.fillRect(0, 0, 128, 512);
  drawGrain(context, 128, 512, '#63452c', '#8d6745', false);
  for (const [x, y, rx, ry] of [[34, 144, 5, 11], [92, 322, 4, 8], [58, 430, 3, 6]] as const) {
    context.strokeStyle = '#5a3e28';
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** 乘車處看板：世界座標與佔地沿用原本的兩根立柱位置。 */
export function BuffaloCartSign({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
}: {
  position?: [number, number, number];
  rotation?: number;
  scale?: number;
}) {
  const textures = useMemo(
    () => ({ front: createFrontTexture(), back: createBackTexture(), driftwood: createDriftwoodTexture() }),
    [],
  );

  useEffect(() => () => {
    textures.front?.dispose();
    textures.back?.dispose();
    textures.driftwood?.dispose();
  }, [textures]);

  const { post, board, beam, roof } = TAKETOMI_BUFFALO_SIGN;

  return <group
    position={position}
    rotation={[0, rotation + TAKETOMI_BUFFALO_SIGN_FACING_OFFSET, 0]}
    scale={scale}
  >
    {/* 琉球石灰岩小石塊固定基座 */}
    {ROCKS.map((rock, index) => <mesh
      key={`sign-rock-${index}`}
      position={[rock.x, 0.035 + rock.scale * 0.02, rock.z]}
      scale={[rock.scale, rock.scale * 0.62, rock.scale]}
      rotation={[index * 0.4, index * 0.7, index * 0.25]}
      castShadow
      receiveShadow
    >
      <dodecahedronGeometry args={[0.085, 0]} />
      <meshStandardMaterial
        color={rock.tone > 0.6 ? '#cec8bc' : rock.tone > 0.2 ? PALETTE.limestone : '#bdb6a8'}
        roughness={0.97}
      />
    </mesh>)}

    {/* 漂流木雙柱 */}
    {[-1, 1].map((side) => <group key={`sign-post-${side}`} position={[side * (post.spacing / 2), post.centerY, 0]} rotation={[0, 0, side * 0.02]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[post.radiusTop, post.radiusBottom, post.height, 10]} />
        <meshStandardMaterial map={textures.driftwood ?? undefined} color={textures.driftwood ? '#ffffff' : PALETTE.driftwood} roughness={0.94} />
      </mesh>
      {/* 與橫樑交接處的粗麻繩結 */}
      <mesh position={[0, post.height / 2 - 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.068, 0.018, 6, 14]} />
        <meshStandardMaterial color={PALETTE.rope} roughness={1} />
      </mesh>
      <mesh position={[side * 0.055, post.height / 2 - 0.02, 0.03]} rotation={[0.3, 0, side * 0.5]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.12, 5]} />
        <meshStandardMaterial color={PALETTE.rope} roughness={1} />
      </mesh>
    </group>)}

    {/* 橫樑 */}
    <mesh position={[0, beam.y, -0.03]} castShadow>
      <boxGeometry args={[beam.width, beam.height, beam.depth]} />
      <meshStandardMaterial color="#6E4E34" roughness={0.92} />
    </mesh>

    {/* 正面獨立的淺原木拼板；背面是另一張純木紋材質 */}
    <mesh position={[0, board.centerY, board.z]} castShadow receiveShadow>
      <boxGeometry args={[board.width, board.height, board.depth]} />
      <meshStandardMaterial attach="material-0" color={PALETTE.frame} roughness={0.9} />
      <meshStandardMaterial attach="material-1" color={PALETTE.frame} roughness={0.9} />
      <meshStandardMaterial attach="material-2" color={PALETTE.frame} roughness={0.9} />
      <meshStandardMaterial attach="material-3" color={PALETTE.frame} roughness={0.9} />
      <meshStandardMaterial attach="material-4" map={textures.back ?? undefined} color={textures.back ? '#ffffff' : PALETTE.backPlank} roughness={0.94} />
      <meshStandardMaterial attach="material-5" map={textures.front ?? undefined} color={textures.front ? '#ffffff' : PALETTE.frontPlank} roughness={0.82} />
    </mesh>

    {/* 深木外框 */}
    {[-1, 1].map((side) => <mesh key={`sign-frame-side-${side}`} position={[side * (board.width / 2 + 0.012), board.centerY, board.z - board.depth / 2 - 0.012]} castShadow>
      <boxGeometry args={[0.036, board.height + 0.072, 0.052]} />
      <meshStandardMaterial color={PALETTE.frame} roughness={0.88} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`sign-frame-rail-${side}`} position={[0, board.centerY + side * (board.height / 2 + 0.012), board.z - board.depth / 2 - 0.012]} castShadow>
      <boxGeometry args={[board.width + 0.072, 0.036, 0.052]} />
      <meshStandardMaterial color={PALETTE.frame} roughness={0.88} />
    </mesh>)}

    {/* 背面橫向補強木條 */}
    {[-0.13, 0.13].map((offset) => <mesh key={`sign-back-brace-${offset}`} position={[0, board.centerY + offset, board.z + board.depth / 2 + 0.014]} castShadow>
      <boxGeometry args={[board.width - 0.06, 0.075, 0.03]} />
      <meshStandardMaterial color={PALETTE.backPlank} roughness={0.95} />
    </mesh>)}

    {/* 沖繩赤瓦小斜屋頂 */}
    {[-1, 1].map((side) => <mesh key={`sign-roof-panel-${side}`} position={[0, roof.centerY, side * roof.zOffset]} rotation={[side * roof.tilt, 0, 0]} castShadow receiveShadow>
      <boxGeometry args={[roof.width, 0.045, roof.depth]} />
      <meshStandardMaterial color={PALETTE.roofTile} roughness={0.82} />
    </mesh>)}
    <mesh position={[0, roof.ridgeY, 0]} castShadow>
      <boxGeometry args={[roof.width + 0.04, 0.055, 0.085]} />
      <meshStandardMaterial color={PALETTE.roofRidge} roughness={0.85} />
    </mesh>
    <mesh position={[0, roof.centerY - 0.075, 0.3]} castShadow>
      <boxGeometry args={[roof.width, 0.035, 0.035]} />
      <meshStandardMaterial color={PALETTE.roofRidge} roughness={0.85} />
    </mesh>
  </group>;
}
