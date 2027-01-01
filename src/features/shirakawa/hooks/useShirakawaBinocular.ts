'use client';

/**
 * 展望台雙筒望遠鏡賞景的開關、環視角度、俯仰角與倍率。
 *
 * 點望遠鏡本體、走進感應圈或按 HUD 按鈕都呼叫 `openBinoculars`；
 * 每次進場都回到正對山谷、預設俯角與 1.0x 倍率，
 * 環視與俯仰一律夾在 `SHIRAKAWA_BINOCULAR_VIEW` 的範圍內。
 */
import { useCallback, useState } from 'react';
import {
  SHIRAKAWA_BINOCULAR_VIEW,
  clampBinocularPan,
  clampBinocularPitch,
  clampBinocularZoom,
} from '../engine/shirakawaBinocularView';

export function useShirakawaBinocular() {
  const [open, setOpen] = useState(false);
  const [pan, setPan] = useState(0);
  const [pitch, setPitch] = useState<number>(SHIRAKAWA_BINOCULAR_VIEW.pitch);
  const [zoom, setZoom] = useState<number>(SHIRAKAWA_BINOCULAR_VIEW.zoom.min);

  const openBinoculars = useCallback(() => {
    setPan(0);
    setPitch(SHIRAKAWA_BINOCULAR_VIEW.pitch);
    setZoom(SHIRAKAWA_BINOCULAR_VIEW.zoom.min);
    setOpen(true);
  }, []);
  const closeBinoculars = useCallback(() => setOpen(false), []);
  const panBinoculars = useCallback((next: number) => setPan(clampBinocularPan(next)), []);
  const pitchBinoculars = useCallback((next: number) => setPitch(clampBinocularPitch(next)), []);
  const zoomBinoculars = useCallback((next: number) => setZoom(clampBinocularZoom(next)), []);

  return {
    binocularOpen: open,
    binocularPan: pan,
    binocularPitch: pitch,
    binocularZoom: zoom,
    openBinoculars,
    closeBinoculars,
    panBinoculars,
    pitchBinoculars,
    zoomBinoculars,
  };
}
