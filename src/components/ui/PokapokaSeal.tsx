'use client';

import React, { useEffect, useRef } from 'react';

interface PokapokaSealProps {
  /** 上圈日文/標題文字，例如：太陽島ポカポカ */
  topText?: string;
  /** 中間主文字，例如：制覇記念 或 原創認證 */
  centerText?: string;
  /** 下圈日期或副標，例如：2026.12.30 */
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

    // 支援高畫質螢幕
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;

    // 讓印章微微傾斜 -4 度，像真人手蓋上去一樣自然
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((-4 * Math.PI) / 180);
    ctx.translate(-cx, -cy);

    ctx.strokeStyle = color;
    ctx.fillStyle = color;

    // 1. 畫日本車站紀念章經典「雙層外圓框」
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

    // 2. 畫中間的橫線框（車站紀念章招牌特色）
    const boxHalfH = size * 0.13;
    const chordX = Math.sqrt(innerR * innerR - boxHalfH * boxHalfH);
    ctx.lineWidth = Math.max(1.5, size * 0.012);
    ctx.beginPath();
    ctx.moveTo(cx - chordX, cy - boxHalfH);
    ctx.lineTo(cx + chordX, cy - boxHalfH);
    ctx.moveTo(cx - chordX, cy + boxHalfH);
    ctx.lineTo(cx + chordX, cy + boxHalfH);
    ctx.stroke();

    // 3. 畫中間大字（例如：原創認證、制覇記念）
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontFamily = '"Noto Serif TC", "Hiragino Mincho ProN", serif';
    ctx.font = `bold ${size * 0.16}px ${fontFamily}`;
    ctx.fillText(centerText, cx, cy + 1);

    // 4. 畫上半部弧形文字（太陽島ポカポカ）
    const textRadiusTop = size * 0.30;
    ctx.font = `bold ${size * 0.085}px ${fontFamily}`;
    const topChars = topText.split('');
    const topAngleStep = 0.24; // 字距角度
    const startTopAngle = -Math.PI / 2 - ((topChars.length - 1) * topAngleStep) / 2;

    topChars.forEach((char, i) => {
      const angle = startTopAngle + i * topAngleStep;
      ctx.save();
      ctx.translate(cx + Math.cos(angle) * textRadiusTop, cy + Math.sin(angle) * textRadiusTop);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    });

    // 5. 畫下半部小字（日期與英文標誌）
    ctx.font = `bold ${size * 0.065}px monospace`;
    ctx.fillText(bottomText, cx, cy + size * 0.26);

    // 6. 加上太陽小光芒裝飾（呼應太陽島主題）
    ctx.beginPath();
    ctx.arc(cx, cy - size * 0.20, size * 0.02, 0, Math.PI * 2);
    ctx.fill();

    // 7. 模擬真實印泥的細微斑駁顆粒（防直接去背盜用）
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < size * 1.5; i++) {
      const rx = Math.random() * size;
      const ry = Math.random() * size;
      const rr = Math.random() * 1.0;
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
    >
      <canvas ref={canvasRef} style={{ width: size, height: size }} />
    </div>
  );
}
