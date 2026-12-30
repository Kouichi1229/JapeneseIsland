'use client';

import React, { useEffect, useRef } from 'react';

interface PokapokaSealProps {
  /** 上圈日文/標題文字，例如：太陽島ポカポカ */
  topText?: string;
  /** 下方橫框主文字，例如：原創認證 或 制覇記念 */
  centerText?: string;
  /** 最底部日期或副標，例如：2026.12.13 */
  bottomText?: string;
  /** 印章大小 (px) */
  size?: number;
  /** 印泥顏色（預設為和風朱紅色） */
  color?: string;
}

export default function PokapokaSeal({
  topText = '太陽島ポカポカ',
  centerText = '原創企劃/個人開發',
  bottomText = 'EST. 2026.12.13',
  size = 140,
  color = '#c93a3a',
}: PokapokaSealProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;

    // 微微傾斜 -4 度，營造手蓋印章的自然感
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((-4 * Math.PI) / 180);
    ctx.translate(-cx, -cy);

    ctx.strokeStyle = color;
    ctx.fillStyle = color;

    // 1. 畫雙層外圓框
    const outerR = size * 0.45;
    const innerR = size * 0.41;

    ctx.lineWidth = Math.max(2.5, size * 0.024);
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = Math.max(1, size * 0.008);
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.stroke();

    // 2. 畫上半部弧形文字（太陽島ポカポカ）
    const fontFamily = '"Noto Serif TC", "Hiragino Mincho ProN", serif';
    const textRadiusTop = size * 0.305;
    ctx.font = `bold ${size * 0.082}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const topChars = topText.split('');
    const topAngleStep = 0.23;
    const startTopAngle = -Math.PI / 2 - ((topChars.length - 1) * topAngleStep) / 2;

    topChars.forEach((char, i) => {
      const angle = startTopAngle + i * topAngleStep;
      ctx.save();
      ctx.translate(cx + Math.cos(angle) * textRadiusTop, cy + Math.sin(angle) * textRadiusTop);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    });

    // 3. 畫正中央「海平面日出 SVG (icon-tabler-haze)」插畫
    ctx.save();
    const iconBoxSize = size * 0.32; // 圖示在印章中央佔的大小
    const scale = iconBoxSize / 24;   // 對應 SVG viewBox="0 0 24 24"
    ctx.translate(cx - iconBoxSize / 2, cy - iconBoxSize * 0.62);
    ctx.scale(scale, scale);

    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 太陽光芒與半圓 (對應原本 SVG 的 path)
    ctx.beginPath();
    ctx.moveTo(3, 12); ctx.lineTo(4, 12);       // 左光線
    ctx.moveTo(12, 3); ctx.lineTo(12, 4);       // 上光線
    ctx.moveTo(20, 12); ctx.lineTo(21, 12);     // 右光線
    ctx.moveTo(5.6, 5.6); ctx.lineTo(6.3, 6.3); // 左上光線
    ctx.moveTo(18.4, 5.6); ctx.lineTo(17.7, 6.3); // 右上光線
    ctx.stroke();

    // 半圓太陽
    ctx.beginPath();
    ctx.arc(12, 12, 4, Math.PI, 0, false);
    ctx.stroke();

    // 兩條海平面波紋線
    ctx.beginPath();
    ctx.moveTo(3, 16); ctx.lineTo(21, 16);
    ctx.moveTo(3, 20); ctx.lineTo(21, 20);
    ctx.stroke();
    ctx.restore();

    // 4. 畫中下方的橫線框與主文字（例如：原創企劃）
    const boxTop = cy + size * 0.11;
    const boxBottom = cy + size * 0.25;
    const chordTopX = Math.sqrt(innerR * innerR - (boxTop - cy) ** 2);
    const chordBottomX = Math.sqrt(innerR * innerR - (boxBottom - cy) ** 2);

    ctx.lineWidth = Math.max(1.2, size * 0.01);
    ctx.beginPath();
    ctx.moveTo(cx - chordTopX, boxTop);
    ctx.lineTo(cx + chordTopX, boxTop);
    ctx.moveTo(cx - chordBottomX, boxBottom);
    ctx.lineTo(cx + chordBottomX, boxBottom);
    ctx.stroke();

    ctx.font = `bold ${size * 0.105}px ${fontFamily}`;
    ctx.fillText(centerText, cx, (boxTop + boxBottom) / 2 + 0.5);

    // 5. 畫最底部日期小字
    ctx.font = `bold ${size * 0.055}px monospace`;
    ctx.fillText(bottomText, cx, cy + size * 0.325);

    // 6. 加上真實印泥斑駁質感（連同日出圖示一起做舊化融合）
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < size * 1.6; i++) {
      const rx = Math.random() * size;
      const ry = Math.random() * size;
      const rr = Math.random() * 0.95;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }, [topText, centerText, bottomText, size, color]);

  return (
    <div
      className="inline-block select-none pointer-events-none"
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`${topText} ${centerText}`}
    >
      <canvas ref={canvasRef} style={{ width: size, height: size }} />
    </div>
  );
}
