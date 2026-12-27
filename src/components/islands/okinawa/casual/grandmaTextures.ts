'use client';

/**
 * 慢步老奶奶的兩張動態 Canvas 貼圖：
 * 1. 透明背景的臉部貼圖（彎月慈祥眯眼、魚尾紋、法令紋與腮紅）。
 * 2. 手機螢幕的柔和淺藍綠微光（不畫任何精靈球或商標圖案）。
 *
 * 貼圖在元件卸載時由呼叫端 dispose；這裡只負責繪製。
 */
import * as THREE from 'three';

function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context unavailable');
  return { canvas, context };
}

function finish(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function drawSmilingEye(ctx: CanvasRenderingContext2D, x: number, y: number, flip: number) {
  ctx.strokeStyle = '#3f2c22';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 6);
  ctx.quadraticCurveTo(x, y - 12, x + 22, y + 6);
  ctx.stroke();
  // 眼角魚尾紋：往外側放射三條細線。
  ctx.strokeStyle = 'rgba(122, 86, 66, 0.72)';
  ctx.lineWidth = 2.2;
  for (let index = 0; index < 3; index += 1) {
    const spread = (index - 1) * 7;
    ctx.beginPath();
    ctx.moveTo(x + 24 * flip, y + 4 + spread);
    ctx.lineTo(x + 38 * flip, y - 2 + spread * 1.6);
    ctx.stroke();
  }
}

export function createGrandmaFaceTexture(): THREE.CanvasTexture {
  const { canvas, context: ctx } = createCanvas(256, 256);
  const left = 78;
  const right = 178;
  const eyeY = 104;

  // 柔和腮紅
  for (const x of [56, 200]) {
    const blush = ctx.createRadialGradient(x, 162, 4, x, 162, 34);
    blush.addColorStop(0, 'rgba(233, 150, 140, 0.55)');
    blush.addColorStop(1, 'rgba(233, 150, 140, 0)');
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(x, 162, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  // 慈祥的彎月眯眼
  drawSmilingEye(ctx, left, eyeY, -1);
  drawSmilingEye(ctx, right, eyeY, 1);

  // 灰白眉毛
  ctx.strokeStyle = 'rgba(180, 184, 190, 0.95)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const x of [left, right]) {
    ctx.beginPath();
    ctx.moveTo(x - 20, eyeY - 30);
    ctx.quadraticCurveTo(x, eyeY - 40, x + 20, eyeY - 30);
    ctx.stroke();
  }

  // 鼻樑與鼻頭
  ctx.strokeStyle = 'rgba(189, 132, 108, 0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(126, 128);
  ctx.quadraticCurveTo(120, 150, 130, 154);
  ctx.stroke();

  // 微笑的嘴與法令紋
  ctx.strokeStyle = '#8c4a3c';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(96, 184);
  ctx.quadraticCurveTo(128, 206, 160, 184);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(150, 100, 82, 0.65)';
  ctx.lineWidth = 3;
  for (const [fromX, toX] of [[106, 92], [150, 164]]) {
    ctx.beginPath();
    ctx.moveTo(fromX, 150);
    ctx.quadraticCurveTo(fromX + (toX - fromX) * 0.4, 176, toX, 196);
    ctx.stroke();
  }

  // 額頭與眼下的細紋
  ctx.strokeStyle = 'rgba(150, 112, 92, 0.45)';
  ctx.lineWidth = 2;
  for (const y of [52, 62]) {
    ctx.beginPath();
    ctx.moveTo(96, y);
    ctx.quadraticCurveTo(128, y - 6, 160, y);
    ctx.stroke();
  }

  return finish(canvas);
}

export function createPhoneScreenTexture(): THREE.CanvasTexture {
  const { canvas, context: ctx } = createCanvas(128, 192);
  const panel = ctx.createLinearGradient(0, 0, 0, 192);
  panel.addColorStop(0, '#e3fbf7');
  panel.addColorStop(0.55, '#b8efe9');
  panel.addColorStop(1, '#8fdcd7');
  ctx.fillStyle = panel;
  ctx.fillRect(0, 0, 128, 192);

  // 螢幕中央的柔光，只暗示「螢幕亮著」，不畫任何球體或標誌。
  const glow = ctx.createRadialGradient(64, 92, 6, 64, 92, 78);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(64, 92, 78, 0, Math.PI * 2);
  ctx.fill();

  // 淡淡的介面分區與通知點，看起來像普通的通訊 App。
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.fillRect(18, 26, 92, 26);
  ctx.fillRect(18, 62, 70, 10);
  ctx.fillRect(18, 80, 84, 10);
  ctx.fillStyle = 'rgba(120, 205, 198, 0.9)';
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.arc(28 + index * 22, 154, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(canvas);
}
