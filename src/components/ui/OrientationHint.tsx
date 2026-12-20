'use client';

import { useState } from 'react';
import { GameIcon } from './GameIcons';

export default function OrientationHint({ className = '' }: { className?: string }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return <div className={`orientation-hint ${className}`.trim()} role="status">
    <span className="inline-flex items-center gap-1.5"><GameIcon name="phone" size={14} />橫放手機操作視野更寬闊喔！</span>
    <button type="button" onClick={() => setDismissed(true)} aria-label="關閉橫屏提示">×</button>
  </div>;
}
