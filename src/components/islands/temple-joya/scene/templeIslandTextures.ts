"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { TEMPLE_PALETTE as P } from "@/data/culture/templeIsland";

const TEMPLE_LANTERN_REPEAT = 4;

const BRUSH_FONT = '"Noto Serif JP", "Yu Mincho", "Hiragino Mincho ProN", "Songti TC", serif';

function disposeOnUnmount(texture: THREE.Texture | null) {
  useEffect(() => () => texture?.dispose(), [texture]);
}

/**
 * 巨型朱紅和紙燈籠的貼圖：毛筆直書「風雷門」，上下各壓兩道墨環。
 * 文字逐字直排並自動縮進安全內距，貼到圓柱側面後從正面可清楚讀出。
 */
export function useTempleLanternTexture(text: string) {
  const texture = useMemo(() => {
    if (typeof document === "undefined") return null;
    // 貼圖沿圓柱重複 4 次：四面都讀得到燈籠名，字也不會被圓周拉扁。
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 384;
    const context = canvas.getContext("2d");
    if (context) {
      const paper = context.createLinearGradient(0, 0, canvas.width, 0);
      paper.addColorStop(0, "#A6261A");
      paper.addColorStop(0.5, P.lanternPaper);
      paper.addColorStop(1, "#A6261A");
      context.fillStyle = paper;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = P.lanternInk;
      context.fillRect(0, 0, canvas.width, 26);
      context.fillRect(0, canvas.height - 26, canvas.width, 26);
      context.fillRect(0, 32, canvas.width, 5);
      context.fillRect(0, canvas.height - 37, canvas.width, 5);
      context.fillStyle = "#F7EAD2";
      context.font = `700 76px ${BRUSH_FONT}`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      const glyphs = Array.from(text);
      const step = Math.min(96, (canvas.height - 110) / Math.max(glyphs.length, 1));
      const startY = canvas.height / 2 - ((glyphs.length - 1) * step) / 2;
      glyphs.forEach((glyph, index) => {
        context.fillText(glyph, canvas.width / 2, startY + index * step);
      });
    }
    const next = new THREE.CanvasTexture(canvas);
    next.colorSpace = THREE.SRGBColorSpace;
    next.anisotropy = 4;
    next.wrapS = THREE.RepeatWrapping;
    next.repeat.set(TEMPLE_LANTERN_REPEAT, 1);
    return next;
  }, [text]);
  disposeOnUnmount(texture);
  return texture;
}

/**
 * 木牌牌面貼圖：和風明朝體橫書，深木底＋金色細框。
 * 貼圖長寬比跟著牌面實際寬高走，字不會被拉扁。
 */
export function useTempleSignTexture(text: string, width: number) {
  const texture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const height = 128;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(192, Math.round((height * width) / 0.54));
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (context) {
      context.fillStyle = P.roofBeam;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = P.bannerGold;
      context.lineWidth = 5;
      context.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
      const glyphs = Math.max(Array.from(text).length, 1);
      const fontSize = Math.min(78, Math.floor((canvas.width - 46) / glyphs));
      context.fillStyle = "#F6E7C6";
      context.font = `700 ${fontSize}px ${BRUSH_FONT}`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(text, canvas.width / 2, canvas.height / 2 + 2, canvas.width - 40);
    }
    const next = new THREE.CanvasTexture(canvas);
    next.colorSpace = THREE.SRGBColorSpace;
    next.anisotropy = 4;
    return next;
  }, [text, width]);
  disposeOnUnmount(texture);
  return texture;
}
