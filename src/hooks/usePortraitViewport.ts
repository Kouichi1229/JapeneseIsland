'use client';

import { useEffect, useState } from 'react';

/** 直向（Portrait）偵測：用來把 3D 島嶼鏡頭拉遠，讓整座島完整入鏡。 */
export function usePortraitViewport() {
  const [portrait, setPortrait] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(orientation: portrait)');
    const update = () => setPortrait(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return portrait;
}
