'use client';

/**
 * 相容層：單一名額的 WebGL 鎖已上移到 `components/world/shared/`，
 * 這裡保留原路徑 re-export，RPG 的四個 Canvas 不需要改 import。
 */
export { useSoloWebGLCanvas } from '../world/shared/useSoloWebGLCanvas';
