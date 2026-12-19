'use client';

import { useEffect, useState } from 'react';

/** 分頁切到背景或手機鎖屏時回傳 true，供 Canvas 的 frameloop 凍結 3D 運算。 */
export function usePageHidden() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  return hidden;
}
