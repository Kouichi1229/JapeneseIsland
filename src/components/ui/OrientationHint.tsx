'use client';

import { useState } from 'react';

export default function OrientationHint({ className = '' }: { className?: string }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return <div className={`orientation-hint ${className}`.trim()} role="status">
    <span>📱 橫放手機操作視野更寬闊喔！</span>
    <button type="button" onClick={() => setDismissed(true)} aria-label="關閉橫屏提示">×</button>
  </div>;
}
