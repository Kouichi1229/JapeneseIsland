'use client';

import { useEffect, useState } from 'react';

const MOBILE_QUERY = '(max-width: 767px), (pointer: coarse), (orientation: landscape) and (max-height: 540px)';

/** 手機／觸控裝置偵測：螢幕寬度 < 768px、主要指標為觸控，或手機橫向短螢幕（與 HUD 斷點一致）。 */
export function useMobileViewport() {
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return mobile;
}
