'use client';

/**
 * 展望台雙筒望遠鏡賞景的開關與環視角度。
 *
 * 點望遠鏡本體、走進感應圈或按 HUD 按鈕都呼叫 `openBinoculars`；
 * 每次進場都回到正對山谷的角度，環視一律夾在 `SHIRAKAWA_BINOCULAR_VIEW.panLimit` 內。
 */
import { useCallback, useState } from 'react';
import { clampBinocularPan } from '../engine/shirakawaBinocularView';

export function useShirakawaBinocular() {
  const [open, setOpen] = useState(false);
  const [pan, setPan] = useState(0);

  const openBinoculars = useCallback(() => {
    setPan(0);
    setOpen(true);
  }, []);
  const closeBinoculars = useCallback(() => setOpen(false), []);
  const panBinoculars = useCallback((next: number) => setPan(clampBinocularPan(next)), []);

  return {
    binocularOpen: open,
    binocularPan: pan,
    openBinoculars,
    closeBinoculars,
    panBinoculars,
  };
}
