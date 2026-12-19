'use client';

import { useEffect, useState } from 'react';

const LANDSCAPE_QUERY = '(orientation: landscape) and (max-height: 540px)';

/** 手機橫向掌上遊戲機模式：橫向且可用高度 ≤ 540px。 */
export function useLandscapeViewport() {
  const [landscape, setLandscape] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(LANDSCAPE_QUERY);
    const update = () => setLandscape(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return landscape;
}
