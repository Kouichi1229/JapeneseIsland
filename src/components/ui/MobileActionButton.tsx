'use client';

import { GameIcon } from './GameIcons';

/**
 * 右下角智慧情境大互動鈕：只在角色靠近可互動目標時出現，
 * 尺寸與位置皆以右手拇指熱區為準，並避開 iPhone 底部 Home 橫條。
 */
export default function MobileActionButton({
  label,
  onClick,
  className = '',
}: {
  label: string | null;
  onClick: () => void;
  className?: string;
}) {
  if (!label) return null;
  return <button
    type="button"
    className={`mobile-context-action ${className}`.trim()}
    aria-label={label}
    onClick={(event) => {
      event.stopPropagation();
      onClick();
    }}
  >
    <span className="mobile-context-action-label">{label}</span>
    <span className="mobile-context-action-arrow" aria-hidden="true"><GameIcon name="arrowRight" size={18} /></span>
  </button>;
}
